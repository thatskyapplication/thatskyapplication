import { type NotificationTypes, nextDailyReset, TIME_ZONE } from "@thatskyapplication/utility";
import database from "~/database.server.js";
import type { PushSettings } from "~/utility/push-notifications.js";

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
