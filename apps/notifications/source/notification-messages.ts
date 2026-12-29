import { t } from "i18next";
import {
	type AreaName,
	type DyeTypes,
	type Emoji,
	epochSeconds,
	type EventIds,
	NotificationType,
	type NotificationTypes,
	type RealmName,
	type ReturningSpiritVisit,
	type SeasonIds,
	type SpiritIds,
} from "@thatskyapplication/utility";
import { DyeTypeToEmoji, MISCELLANEOUS_EMOJIS, seasonalCandleEmoji } from "./utility/emojis.js";

export interface NotificationMessageSurface {
	emoji: (emoji: Emoji) => string;
	link: (label: string, url: string) => string;
	timestamp: (date: Temporal.ZonedDateTime, style: "relative" | "time") => string;
}

interface NotificationsBaseData {
	timeUntilStart: number;
	start: Temporal.ZonedDateTime;
	end?: Temporal.ZonedDateTime | null | undefined;
}

interface NotificationsShardEruptionData extends NotificationsBaseData {
	type: typeof NotificationType.RegularShardEruption | typeof NotificationType.StrongShardEruption;
	end: Temporal.ZonedDateTime;
	realm: RealmName;
	area: AreaName;
	infographicURL: string;
}

interface NotificationsMaintenanceData extends NotificationsBaseData {
	type: typeof NotificationType.Maintenance;
	end: Temporal.ZonedDateTime;
}

interface NotificationsEventData extends NotificationsBaseData {
	type: typeof NotificationType.Events;
	eventId: EventIds;
	eventName: `event-names.${string}`;
}

interface NotificationsRadianceEventData extends NotificationsBaseData {
	type: typeof NotificationType.RadianceEvent;
	dyes: readonly DyeTypes[];
}

interface NotificationsSeasonData extends NotificationsBaseData {
	type: typeof NotificationType.DoubleSeasonalLight | typeof NotificationType.Seasons;
	seasonId: SeasonIds;
}

interface NotificationsReturningSpiritsData extends NotificationsBaseData {
	type: typeof NotificationType.ReturningSpirits;
	spiritIds: ReturningSpiritVisit["spiritIds"];
}

export interface NotificationsOccurrenceData extends NotificationsBaseData {
	type: Exclude<
		NotificationTypes,
		| NotificationsShardEruptionData["type"]
		| NotificationsMaintenanceData["type"]
		| NotificationsEventData["type"]
		| NotificationsRadianceEventData["type"]
		| NotificationsSeasonData["type"]
		| NotificationsReturningSpiritsData["type"]
	>;
	spiritId?: SpiritIds | null | undefined;
}

export type NotificationsData =
	| NotificationsShardEruptionData
	| NotificationsMaintenanceData
	| NotificationsEventData
	| NotificationsRadianceEventData
	| NotificationsSeasonData
	| NotificationsReturningSpiritsData
	| NotificationsOccurrenceData;

function spiritLink(spiritId: SpiritIds, locale: string, surface: NotificationMessageSurface) {
	return surface.link(
		t(`spirits.${spiritId}`, { lng: locale, ns: "general" }),
		t(`spirit-wiki.${spiritId}`, { lng: locale, ns: "general" }),
	);
}

function messageValues(
	notification: NotificationsData,
	locale: string,
	surface: NotificationMessageSurface,
) {
	const timestamp = surface.timestamp(notification.start, "relative");

	switch (notification.type) {
		case NotificationType.RegularShardEruption:
		case NotificationType.StrongShardEruption:
			return {
				location: surface.link(
					t("shard-eruption.realm-area", {
						lng: locale,
						ns: "features",
						realm: notification.realm,
						area: notification.area,
					}),
					notification.infographicURL,
				),
				timestampStart: timestamp,
				timestampEnd: surface.timestamp(notification.end, "relative"),
			};
		case NotificationType.Maintenance:
			return {
				timestampStart: surface.timestamp(notification.start, "time"),
				timestampStartRelative: timestamp,
				timestampEnd: surface.timestamp(notification.end, "time"),
				timestampEndRelative: surface.timestamp(notification.end, "relative"),
			};
		case NotificationType.Events:
			return {
				event: surface.link(
					t(notification.eventName, { lng: locale, ns: "general" }),
					t(`event-wiki.${notification.eventId}`, { lng: locale, ns: "general" }),
				),
				timestamp,
			};
		case NotificationType.RadianceEvent: {
			const dyes = notification.dyes.map((dye) => surface.emoji(DyeTypeToEmoji[dye]));
			return { dyesStart: dyes.join(""), dyesEnd: dyes.toReversed().join(""), timestamp };
		}
		case NotificationType.DoubleHearts:
			return { heart: surface.emoji(MISCELLANEOUS_EMOJIS.Heart), timestamp };
		case NotificationType.DoubleSeasonalLight:
			return {
				seasonalCandle: surface.emoji(seasonalCandleEmoji(notification.seasonId)),
				timestamp,
			};
		case NotificationType.Seasons:
			return {
				season: surface.link(
					t(`seasons.${notification.seasonId}`, { lng: locale, ns: "general" }),
					t(`season-wiki.${notification.seasonId}`, { lng: locale, ns: "general" }),
				),
				timestamp,
			};
		case NotificationType.ReturningSpirits:
			return {
				spirits: new Intl.ListFormat(locale, { style: "long", type: "conjunction" }).format(
					notification.spiritIds.map((spiritId) => spiritLink(spiritId, locale, surface)),
				),
				timestamp,
			};
		default:
			return {
				spirit:
					notification.spiritId == null
						? undefined
						: spiritLink(notification.spiritId, locale, surface),
				timestamp,
			};
	}
}

export function notificationMessage(
	notification: NotificationsData,
	locale: string,
	surface: NotificationMessageSurface,
) {
	const key = notification.timeUntilStart === 0 ? "now" : "future";

	return t(`notifications.messages.${notification.type}.message-${key}`, {
		lng: locale,
		ns: "features",
		...messageValues(notification, locale, surface),
	});
}

export function notificationKey(notification: NotificationsData) {
	switch (notification.type) {
		case NotificationType.Events:
			return notification.eventId;
		case NotificationType.ReturningSpirits:
			return epochSeconds(notification.start);
		default:
			return undefined;
	}
}
