import {
	NOTIFICATION_TYPE_VALUES,
	NotificationType,
	type NotificationTypes,
} from "@thatskyapplication/utility";

export const PUSH_NOTIFICATION_COUNT_COOKIE = "push_notification_count" as const;

const PUSH_NOTIFICATION_GROUP_LABELS = [
	"general:light",
	"features:schedule.filter-activities",
	"features:schedule.filter-resets",
	"features:schedule.filter-events",
	"features:schedule.filter-updates",
] as const;

const NotificationTypeToGroupLabel = {
	[NotificationType.DailyReset]: "features:schedule.filter-resets",
	[NotificationType.EyeOfEden]: "features:schedule.filter-resets",
	[NotificationType.InternationalSpaceStation]: "features:schedule.filter-activities",
	[NotificationType.Dragon]: null,
	[NotificationType.PollutedGeyser]: "general:light",
	[NotificationType.Grandma]: "general:light",
	[NotificationType.Turtle]: "general:light",
	[NotificationType.RegularShardEruption]: "features:schedule.filter-activities",
	[NotificationType.StrongShardEruption]: "features:schedule.filter-activities",
	[NotificationType.AURORA]: "features:schedule.filter-activities",
	[NotificationType.Passage]: "features:schedule.filter-activities",
	[NotificationType.AviarysFireworkFestival]: "features:schedule.filter-activities",
	[NotificationType.TravellingSpirit]: "features:schedule.filter-resets",
	[NotificationType.DreamsSkater]: "general:light",
	[NotificationType.NestingWorkshop]: "features:schedule.filter-resets",
	[NotificationType.Maintenance]: "features:schedule.filter-updates",
	[NotificationType.Events]: "features:schedule.filter-events",
	[NotificationType.RadianceEvent]: "features:schedule.filter-events",
	[NotificationType.Seasons]: "features:schedule.filter-events",
	[NotificationType.DoubleHearts]: "features:schedule.filter-events",
	[NotificationType.DoubleSeasonalLight]: "features:schedule.filter-events",
	[NotificationType.DoubleTreasureCandles]: "features:schedule.filter-events",
	[NotificationType.ReturningSpirits]: "features:schedule.filter-resets",
} as const satisfies Readonly<
	Record<NotificationTypes, (typeof PUSH_NOTIFICATION_GROUP_LABELS)[number] | null>
>;

export const TIME_WINDOW_TIMES = Array.from({ length: 24 }, (_, hour) =>
	String(hour).padStart(2, "0"),
).flatMap((hour) => [`${hour}:00:00`, `${hour}:30:00`]);

export const PUSH_NOTIFICATION_TYPES = NOTIFICATION_TYPE_VALUES.filter(
	(type) => NotificationTypeToGroupLabel[type] !== null,
);

export const PUSH_NOTIFICATION_GROUPS = PUSH_NOTIFICATION_GROUP_LABELS.map((label) => ({
	label,
	types: PUSH_NOTIFICATION_TYPES.filter((type) => NotificationTypeToGroupLabel[type] === label),
}));

export function pushNotificationsObstacle() {
	if (!("serviceWorker" in navigator && "PushManager" in window && "Notification" in window)) {
		const { maxTouchPoints, userAgent } = navigator;

		return /iPhone|iPad/.test(userAgent) || (userAgent.includes("Macintosh") && maxTouchPoints > 1)
			? "install"
			: "unsupported";
	}

	return Notification.permission === "denied" ? "blocked" : null;
}

export interface PushNotification {
	type: NotificationTypes;
	offset: number;
	pausedUntil: number | null;
}

export interface TimeWindow {
	start: string;
	end: string;
}

export interface PushSettings {
	notifications: readonly PushNotification[];
	timeWindow: TimeWindow | null;
}
