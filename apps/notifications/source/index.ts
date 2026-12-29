import process from "node:process";
import { API, Locale, MessageFlags, RESTJSONErrorCodes } from "@discordjs/core";
import { DiscordAPIError, REST } from "@discordjs/rest";
import { captureCheckIn } from "@sentry/node";
import { Cron } from "croner";
import { init } from "i18next";
import {
	DOUBLE_HEART_EVENTS,
	de,
	enGB,
	epochSeconds,
	es419,
	esES,
	formatEmoji,
	fr,
	it,
	ja,
	ko,
	MAINTENANCE_PERIODS,
	NotificationOffsetToMaximumValues,
	NotificationType,
	SCHEDULES,
	ScheduleType,
	type ScheduleTypes,
	type NotificationTypes,
	ptBR,
	RADIANCE_EVENTS,
	RETURNING_DATES,
	ru,
	shardEruption,
	skyCurrentSeason,
	skyNow,
	skyUpcomingEvents,
	skyUpcomingSeason,
	TIME_ZONE,
	TREASURE_CANDLES_DOUBLE_CONFIGURATIONS,
	th,
	vi,
	zhCN,
	zhTW,
} from "@thatskyapplication/utility";
import database from "./database.js";
import { sendEmailNotifications, stopEmailNotifications } from "./email.js";
import { NotificationError } from "./models/notification-error.js";
import {
	type NotificationMessageSurface,
	type NotificationsData,
	type NotificationsOccurrenceData,
	notificationKey,
	notificationMessage,
} from "./notification-messages.js";
import pino from "./pino.js";
import { sendPushNotifications, stopPushNotifications } from "./push.js";
import {
	CLOUDFLARE_ACCOUNT_ID,
	CLOUDFLARE_API_TOKEN,
	DISCORD_TOKEN,
	VAPID_PRIVATE_KEY,
	VAPID_PUBLIC_KEY,
} from "./utility/configuration.js";
import { notificationNonce } from "./utility/functions.js";

void init({
	fallbackLng: Locale.EnglishGB,
	interpolation: {
		escapeValue: false,
	},
	missingKeyHandler: (lngs, namespace, key) =>
		pino.error(
			`Locale ${lngs.join(", ")} had a missing translation in namespace ${namespace} for "${key}".`,
		),
	ns: ["general", "commands", "features"],
	resources: {
		[Locale.German]: de,
		[Locale.EnglishGB]: enGB,
		[Locale.SpanishLATAM]: es419,
		[Locale.SpanishES]: esES,
		[Locale.French]: fr,
		[Locale.Italian]: it,
		[Locale.Japanese]: ja,
		[Locale.Korean]: ko,
		[Locale.PortugueseBR]: ptBR,
		[Locale.Russian]: ru,
		[Locale.Thai]: th,
		[Locale.Vietnamese]: vi,
		[Locale.ChineseCN]: zhCN,
		[Locale.ChineseTW]: zhTW,
	},
	returnEmptyString: false,
	saveMissing: true,
});

const client = new API(new REST({ version: "10" }).setToken(DISCORD_TOKEN));

const shardDataInitial = skyNow();
let shardDataDate = shardDataInitial.toPlainDate();
let shardData = shardEruption(shardDataInitial);

const NOTIFICATION_SHARD_ERUPTION_TYPES = [
	NotificationType.RegularShardEruption,
	NotificationType.StrongShardEruption,
] as const satisfies readonly NotificationTypes[];

const NOTIFICATION_SHARD_ERUPTION_MAXIMUM_OFFSET = Math.max(
	...NOTIFICATION_SHARD_ERUPTION_TYPES.map(
		(notificationType) => NotificationOffsetToMaximumValues[notificationType],
	),
);
const NOTIFICATION_EVENTS_MAXIMUM_OFFSET =
	NotificationOffsetToMaximumValues[NotificationType.Events];
const NOTIFICATION_RADIANCE_EVENT_MAXIMUM_OFFSET =
	NotificationOffsetToMaximumValues[NotificationType.RadianceEvent];
const NOTIFICATION_DOUBLE_HEARTS_MAXIMUM_OFFSET =
	NotificationOffsetToMaximumValues[NotificationType.DoubleHearts];
const NOTIFICATION_DOUBLE_SEASONAL_LIGHT_MAXIMUM_OFFSET =
	NotificationOffsetToMaximumValues[NotificationType.DoubleSeasonalLight];
const NOTIFICATION_DOUBLE_TREASURE_CANDLES_MAXIMUM_OFFSET =
	NotificationOffsetToMaximumValues[NotificationType.DoubleTreasureCandles];
const NOTIFICATION_SEASONS_MAXIMUM_OFFSET =
	NotificationOffsetToMaximumValues[NotificationType.Seasons];
const NOTIFICATION_RETURNING_SPIRITS_MAXIMUM_OFFSET =
	NotificationOffsetToMaximumValues[NotificationType.ReturningSpirits];
const MAINTENANCE_PERIODS_NEWEST_FIRST = MAINTENANCE_PERIODS.toReversed();
const DOUBLE_HEART_EVENTS_NEWEST_FIRST = DOUBLE_HEART_EVENTS.toReversed();

const TREASURE_CANDLES_DOUBLE_CONFIGURATIONS_NEWEST_FIRST =
	TREASURE_CANDLES_DOUBLE_CONFIGURATIONS.toReversed();

const RADIANCE_EVENTS_NEWEST_FIRST = RADIANCE_EVENTS.toReversed();

const DISCORD_SURFACE: NotificationMessageSurface = {
	emoji: formatEmoji,
	link: (label, url) => `[${label}](${url})`,
	timestamp: (date, style) => `<t:${epochSeconds(date)}:${style === "relative" ? "R" : "t"}>`,
};

const ScheduleTypeToNotificationType: Readonly<
	Partial<Record<ScheduleTypes, NotificationsOccurrenceData["type"]>>
> = {
	[ScheduleType.DailyReset]: NotificationType.DailyReset,
	[ScheduleType.EyeOfEden]: NotificationType.EyeOfEden,
	[ScheduleType.InternationalSpaceStation]: NotificationType.InternationalSpaceStation,
	[ScheduleType.TravellingSpirit]: NotificationType.TravellingSpirit,
	[ScheduleType.Dragon]: NotificationType.Dragon,
	[ScheduleType.PollutedGeyser]: NotificationType.PollutedGeyser,
	[ScheduleType.Grandma]: NotificationType.Grandma,
	[ScheduleType.Turtle]: NotificationType.Turtle,
	[ScheduleType.DreamsSkater]: NotificationType.DreamsSkater,
	[ScheduleType.AURORA]: NotificationType.AURORA,
	[ScheduleType.Passage]: NotificationType.Passage,
	[ScheduleType.AviarysFireworkFestival]: NotificationType.AviarysFireworkFestival,
	[ScheduleType.NestingWorkshop]: NotificationType.NestingWorkshop,
};

const cron = new Cron("* * * * *", { timezone: TIME_ZONE }, async () => {
	const now = skyNow();
	const checkInId = captureCheckIn({ monitorSlug: "notifications", status: "in_progress" });
	const date = now.round({ smallestUnit: "minute", roundingMode: "trunc" });
	const notifications: NotificationsData[] = [];

	const currentDate = date.toPlainDate();

	if (!currentDate.equals(shardDataDate)) {
		shardDataDate = currentDate;
		shardData = shardEruption(date);
	}

	for (const maintenancePeriod of MAINTENANCE_PERIODS_NEWEST_FIRST) {
		if (Temporal.ZonedDateTime.compare(maintenancePeriod.start, date) < 0) {
			break;
		}

		const timeUntilStart = Math.floor(maintenancePeriod.start.since(date).total("minutes"));

		if (timeUntilStart <= 15) {
			notifications.push({
				type: NotificationType.Maintenance,
				timeUntilStart,
				start: maintenancePeriod.start,
				end: maintenancePeriod.end,
			});
		}
	}

	for (const event of skyUpcomingEvents(date).values()) {
		const timeUntilStart = Math.floor(event.start.since(date).total("minutes"));

		if (timeUntilStart >= 0 && timeUntilStart <= NOTIFICATION_EVENTS_MAXIMUM_OFFSET) {
			notifications.push({
				type: NotificationType.Events,
				timeUntilStart,
				start: event.start,
				eventId: event.id,
				eventName: event.name,
			});
		}
	}

	for (const radianceEvent of RADIANCE_EVENTS_NEWEST_FIRST) {
		if (Temporal.ZonedDateTime.compare(radianceEvent.start, date) < 0) {
			break;
		}

		const timeUntilStart = Math.floor(radianceEvent.start.since(date).total("minutes"));

		if (timeUntilStart <= NOTIFICATION_RADIANCE_EVENT_MAXIMUM_OFFSET) {
			notifications.push({
				type: NotificationType.RadianceEvent,
				timeUntilStart,
				start: radianceEvent.start,
				dyes: radianceEvent.dyes,
			});
		}
	}

	for (const doubleHeartEvent of DOUBLE_HEART_EVENTS_NEWEST_FIRST) {
		if (Temporal.ZonedDateTime.compare(doubleHeartEvent.start, date) < 0) {
			break;
		}

		const timeUntilStart = Math.floor(doubleHeartEvent.start.since(date).total("minutes"));

		if (timeUntilStart <= NOTIFICATION_DOUBLE_HEARTS_MAXIMUM_OFFSET) {
			notifications.push({
				type: NotificationType.DoubleHearts,
				timeUntilStart,
				start: doubleHeartEvent.start,
			});
		}
	}

	for (const doubleTreasureCandleEvent of TREASURE_CANDLES_DOUBLE_CONFIGURATIONS_NEWEST_FIRST) {
		if (Temporal.ZonedDateTime.compare(doubleTreasureCandleEvent.start, date) < 0) {
			break;
		}

		const timeUntilStart = Math.floor(doubleTreasureCandleEvent.start.since(date).total("minutes"));

		if (timeUntilStart <= NOTIFICATION_DOUBLE_TREASURE_CANDLES_MAXIMUM_OFFSET) {
			notifications.push({
				type: NotificationType.DoubleTreasureCandles,
				timeUntilStart,
				start: doubleTreasureCandleEvent.start,
			});
		}
	}

	for (const season of [skyCurrentSeason(date), skyUpcomingSeason(date)]) {
		if (!season) {
			continue;
		}

		for (const doubleSeasonalLight of season.doubleSeasonalLight?.dates ?? []) {
			const timeUntilStart = Math.floor(doubleSeasonalLight.start.since(date).total("minutes"));

			if (
				timeUntilStart >= 0 &&
				timeUntilStart <= NOTIFICATION_DOUBLE_SEASONAL_LIGHT_MAXIMUM_OFFSET
			) {
				notifications.push({
					type: NotificationType.DoubleSeasonalLight,
					timeUntilStart,
					start: doubleSeasonalLight.start,
					seasonId: season.id,
				});
			}
		}

		const timeUntilStart = Math.floor(season.start.since(date).total("minutes"));

		if (timeUntilStart >= 0 && timeUntilStart <= NOTIFICATION_SEASONS_MAXIMUM_OFFSET) {
			notifications.push({
				type: NotificationType.Seasons,
				timeUntilStart,
				start: season.start,
				seasonId: season.id,
			});
		}
	}

	for (const { start, spiritIds } of RETURNING_DATES.values()) {
		const timeUntilStart = Math.floor(start.since(date).total("minutes"));

		if (timeUntilStart >= 0 && timeUntilStart <= NOTIFICATION_RETURNING_SPIRITS_MAXIMUM_OFFSET) {
			notifications.push({
				type: NotificationType.ReturningSpirits,
				timeUntilStart,
				start,
				spiritIds,
			});
		}
	}

	if (shardData) {
		// Find a start timestamp within the widest configured shard eruption notification window.
		const shardStart = shardData.timestamps.find(({ start }) => {
			const diffMinutes = Math.floor(start.since(date).total("minutes"));
			return diffMinutes >= 0 && diffMinutes <= NOTIFICATION_SHARD_ERUPTION_MAXIMUM_OFFSET;
		});

		if (shardStart) {
			const timeUntilStart = Math.floor(shardStart.start.since(date).total("minutes"));

			notifications.push({
				type: shardData.strong
					? NotificationType.StrongShardEruption
					: NotificationType.RegularShardEruption,
				timeUntilStart,
				start: shardStart.start,
				end: shardStart.end,
				realm: shardData.realm,
				area: shardData.area,
				infographicURL: shardData.infographic.url,
			});
		}
	}

	for (const { type, resolve } of SCHEDULES) {
		const notificationType = ScheduleTypeToNotificationType[type];

		if (notificationType === undefined) {
			continue;
		}

		const occurrence = resolve(date);

		// An estimated arrival can appear on the schedule before a visitor is confirmed.
		if (!occurrence || (type === ScheduleType.TravellingSpirit && occurrence.spiritId == null)) {
			continue;
		}

		const timeUntilStart = Math.floor(occurrence.start.since(date).total("minutes"));

		if (
			timeUntilStart >= 0 &&
			timeUntilStart <= NotificationOffsetToMaximumValues[notificationType]
		) {
			notifications.push({
				type: notificationType,
				timeUntilStart,
				start: occurrence.start,
				end: occurrence.end,
				spiritId: occurrence.spiritId,
			});
		}
	}

	if (VAPID_PUBLIC_KEY && VAPID_PRIVATE_KEY) {
		sendPushNotifications(notifications, {
			publicKey: VAPID_PUBLIC_KEY,
			privateKey: VAPID_PRIVATE_KEY,
		});
	}

	const updateErrors = [];

	for (const notification of notifications) {
		const { type, timeUntilStart } = notification;

		const notificationsSettled = await Promise.allSettled(
			(
				await database
					.selectFrom("notifications")
					.select(["guild_id", "type", "channel_id", "role_id", "locale"])
					.where("type", "=", type)
					.where("offset", "=", timeUntilStart)
					.where("sendable", "=", true)
					.where("channel_id", "is not", null)
					.where("role_id", "is not", null)
					.$narrowType<{ channel_id: string; role_id: string }>()
					.execute()
			).map(async (notificationPacket) => {
				try {
					return await client.channels.createMessage(notificationPacket.channel_id, {
						allowed_mentions: { roles: [notificationPacket.role_id] },
						content: `<@&${notificationPacket.role_id}> ${notificationMessage(notification, notificationPacket.locale, DISCORD_SURFACE)}`,
						enforce_nonce: true,
						flags: MessageFlags.SuppressEmbeds,
						nonce: notificationNonce(
							type,
							notificationPacket.channel_id,
							notificationKey(notification),
						),
					});
				} catch (error) {
					throw new NotificationError(notificationPacket, error);
				}
			}),
		);

		let errors = 0;
		const refinedErrors: NotificationError[] = [];

		for (const result of notificationsSettled) {
			if (result.status !== "rejected") {
				continue;
			}

			const reason = result.reason as NotificationError;

			if (
				reason.cause instanceof DiscordAPIError &&
				(reason.cause.code === RESTJSONErrorCodes.UnknownChannel ||
					reason.cause.code === RESTJSONErrorCodes.MissingAccess ||
					reason.cause.code === RESTJSONErrorCodes.MissingPermissions)
			) {
				updateErrors.push(
					database
						.updateTable("notifications")
						.set({ sendable: false })
						.where("guild_id", "=", reason.data.guild_id)
						.where("type", "=", reason.data.type)
						.execute(),
				);
			} else {
				refinedErrors.push(reason);
			}

			errors++;
		}

		const successful = notificationsSettled.length - errors;
		const message = `Notification ${notification.type} (${notification.timeUntilStart} mins until) delivered to ${successful === 1 ? `${successful} guild` : `${successful} guilds`}.`;

		if (refinedErrors.length > 0) {
			pino.error(
				new AggregateError(refinedErrors, "Error whilst sending notifications."),
				`${message} Errors: ${refinedErrors.length}`,
			);
		} else {
			pino.info(message);
		}
	}

	await Promise.all(updateErrors);

	captureCheckIn({
		monitorSlug: "notifications",
		status: "ok",
		checkInId,
		duration: skyNow().since(now).total("seconds"),
	});
});

const emailNotificationsCron =
	CLOUDFLARE_ACCOUNT_ID && CLOUDFLARE_API_TOKEN
		? new Cron("* * * * *", { protect: true, timezone: TIME_ZONE }, sendEmailNotifications)
		: null;

let shuttingDown = false;

async function shutdown(signal: NodeJS.Signals) {
	if (shuttingDown) {
		return;
	}

	shuttingDown = true;
	pino.info(`Received ${signal}. Shutting down.`);

	let exitCode = 0;

	try {
		cron.stop();
		emailNotificationsCron?.stop();
		await stopEmailNotifications();
		await stopPushNotifications();
		await database.destroy();
	} catch (error) {
		exitCode = 1;
		pino.error(error, "Error whilst shutting down.");
	} finally {
		process.exit(exitCode);
	}
}

process.once("SIGINT", () => {
	void shutdown("SIGINT");
});

process.once("SIGTERM", () => {
	void shutdown("SIGTERM");
});
