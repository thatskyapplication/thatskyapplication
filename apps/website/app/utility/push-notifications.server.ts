import { DiscordAPIError } from "@discordjs/rest";
import { type NotificationTypes, nextDailyReset, TIME_ZONE } from "@thatskyapplication/utility";
import { pushNotificationsAccessCache } from "~/cache.server.js";
import { PRODUCTION, SUPPORT_SERVER_GUILD_ID, TEMPORARY_USER_ID } from "~/config.server.js";
import database from "~/database.server.js";
import discord from "~/discord.js";
import pino from "~/pino.js";
import type { PushSettings } from "~/utility/push-notifications.js";

const PUSH_NOTIFICATIONS_ROLE_ID = "1276563823121141760" as const;
const ACCESS_CACHE_TIME_TO_LIVE_MINUTES = 5 as const;
const ACCESS_TIMEOUT_MILLISECONDS = 1_000 as const;

interface PushSubscriptionOptions {
	endpoint: string;
	p256dh: string;
	auth: string;
}

interface ReplacePushSubscriptionOptions extends PushSubscriptionOptions {
	previousEndpoint: string;
}

interface SavePushSettingsOptions extends ReplacePushSubscriptionOptions, PushSettings {
	locale: string;
	timeZone: string;
}

export async function hasPushNotificationsAccess(userId: string | undefined) {
	if (!PRODUCTION) {
		return true;
	}

	if (!userId) {
		return false;
	}

	if (userId === TEMPORARY_USER_ID) {
		return true;
	}

	const cached = pushNotificationsAccessCache.get(userId);

	if (cached !== null) {
		return cached;
	}

	let access = false;

	try {
		const { roles } = await discord.guilds.getMember(SUPPORT_SERVER_GUILD_ID, userId, {
			signal: AbortSignal.timeout(ACCESS_TIMEOUT_MILLISECONDS),
		});

		access = roles.includes(PUSH_NOTIFICATIONS_ROLE_ID);
	} catch (error) {
		if (!(error instanceof DiscordAPIError && error.status === 404)) {
			pino.error(error, "Failed to check access to push notifications.");
			return false;
		}
	}

	pushNotificationsAccessCache.set(userId, access, ACCESS_CACHE_TIME_TO_LIVE_MINUTES);
	return access;
}

export async function fetchPushSettings(endpoint: string, timeZone: string): Promise<PushSettings> {
	const [notificationsPushTypesPackets, notificationsPushPacket] = await Promise.all([
		database
			.selectFrom("notifications_push_types")
			.select(["type", "offset", "muted_until"])
			.where("endpoint", "=", endpoint)
			.$narrowType<{ type: NotificationTypes }>()
			.execute(),
		// The hours follow a device to another time zone.
		database
			.updateTable("notifications_push")
			.set({ time_zone: timeZone })
			.where("endpoint", "=", endpoint)
			.where("time_zone", "is not", null)
			.returning(["window_start as start", "window_end as end"])
			.$narrowType<{ start: string; end: string }>()
			.executeTakeFirst(),
	]);

	const now = Date.now();

	return {
		notifications: notificationsPushTypesPackets.map(({ type, offset, muted_until }) => ({
			type,
			offset,
			pausedUntil:
				muted_until !== null && muted_until.getTime() > now ? muted_until.getTime() : null,
		})),
		timeWindow: notificationsPushPacket ?? null,
	};
}

export async function savePushSettings({
	previousEndpoint,
	endpoint,
	p256dh,
	auth,
	locale,
	notifications,
	timeWindow,
	timeZone,
}: SavePushSettingsOptions) {
	await database.transaction().execute(async (transaction) => {
		await transaction
			.deleteFrom("notifications_push")
			.where("endpoint", "=", previousEndpoint)
			.where("endpoint", "!=", endpoint)
			.execute();

		await transaction
			.insertInto("notifications_push")
			.values({
				endpoint,
				p256dh,
				auth,
				locale,
				window_start: timeWindow?.start ?? null,
				window_end: timeWindow?.end ?? null,
				time_zone: timeWindow && timeZone,
			})
			.onConflict((oc) =>
				oc.column("endpoint").doUpdateSet((eb) => ({
					p256dh: eb.ref("excluded.p256dh"),
					auth: eb.ref("excluded.auth"),
					locale: eb.ref("excluded.locale"),
					window_start: eb.ref("excluded.window_start"),
					window_end: eb.ref("excluded.window_end"),
					time_zone: eb.ref("excluded.time_zone"),
				})),
			)
			.execute();

		await transaction
			.deleteFrom("notifications_push_types")
			.where("endpoint", "=", endpoint)
			.execute();

		await transaction
			.insertInto("notifications_push_types")
			.values(
				notifications.map(({ type, offset, pausedUntil }) => ({
					endpoint,
					type,
					offset,
					muted_until: pausedUntil === null ? null : new Date(pausedUntil),
				})),
			)
			.execute();
	});
}

export async function pausePushNotification(
	endpoint: string,
	type: NotificationTypes,
	start: number,
) {
	// A reminder just before the daily reset is about the next day.
	const date = Temporal.Instant.fromEpochMilliseconds(
		Math.max(Date.now(), start),
	).toZonedDateTimeISO(TIME_ZONE);

	await database
		.updateTable("notifications_push_types")
		.set({ muted_until: new Date(nextDailyReset(date).epochMilliseconds) })
		.where("endpoint", "=", endpoint)
		.where("type", "=", type)
		.execute();
}

export async function replacePushSubscription({
	previousEndpoint,
	endpoint,
	p256dh,
	auth,
}: ReplacePushSubscriptionOptions) {
	await database
		.updateTable("notifications_push")
		.set({ endpoint, p256dh, auth })
		.where("endpoint", "=", previousEndpoint)
		.execute();
}

export async function deletePushSubscription(endpoint: string) {
	await database.deleteFrom("notifications_push").where("endpoint", "=", endpoint).execute();
}
