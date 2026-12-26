import type { TFunction } from "i18next";
import {
	epochSeconds,
	maintenancePeriodsOn,
	type ScheduleOccurrence,
	TIME_ZONE,
} from "@thatskyapplication/utility";

export interface TimePreferences {
	locale: string;
	timeZone: string;
	hour12: boolean | undefined;
}

export type DateTimeLabels = Readonly<Record<number, string>>;

export interface ScheduleTime {
	timestamp: number;
	label: string;
}

// Only local times on either side of a backward clock change can occur twice.
function needsOffset(time: Temporal.ZonedDateTime, rangeEnd?: Temporal.ZonedDateTime) {
	const repeatedHours = time.hoursInDay - 24;
	if (repeatedHours <= 0) {
		return false;
	}

	const change = time.startOfDay().getTimeZoneTransition("next");
	if (!change) {
		return false;
	}

	const duration = repeatedHours * 3_600_000;
	const transition = change.epochMilliseconds;
	const timestamp = time.epochMilliseconds;
	if (timestamp < transition - duration || timestamp >= transition + duration) {
		return false;
	}

	// A range within one occurrence of the repeated hour needs only a trailing offset.
	return (
		!rangeEnd ||
		rangeEnd.epochMilliseconds >= (timestamp < transition ? transition : transition + duration)
	);
}

export function scheduleTimeFormatter(
	clock: Intl.DateTimeFormat,
	t: TFunction,
	dayFormat?: Intl.DateTimeFormat,
) {
	const { locale, timeZone } = clock.resolvedOptions();
	let offsetFormat: Intl.DateTimeFormat | undefined;

	function format(time: Temporal.ZonedDateTime, rangeEnd?: Temporal.ZonedDateTime) {
		const label = clock.format(time.epochMilliseconds);
		if (!needsOffset(time, rangeEnd)) {
			return label;
		}

		// Keep the short clock's padding and day period when adding a zone name.
		offsetFormat ??= new Intl.DateTimeFormat(locale, { timeZone, timeZoneName: "shortOffset" });
		const offset = offsetFormat
			.formatToParts(time.epochMilliseconds)
			.find(({ type }) => type === "timeZoneName");
		return offset ? `${label} ${offset.value}` : label;
	}

	return ({ start, end }: ScheduleOccurrence): ScheduleTime => {
		const timestamp = start.epochMilliseconds;
		const localStart = start.withTimeZone(timeZone);
		if (!end) {
			return { timestamp, label: format(localStart) };
		}

		const localEnd = end.withTimeZone(timeZone);
		const endLabel = format(localEnd);
		const crossesMidnight = dayFormat && !localStart.toPlainDate().equals(localEnd.toPlainDate());
		return {
			timestamp,
			label: t("time-range", {
				ns: "general",
				start: format(localStart, localEnd),
				end: crossesMidnight ? `${dayFormat.format(end.epochMilliseconds)} ${endLabel}` : endLabel,
			}),
		};
	};
}

export function formatClockTimes(timestamp: number, { locale, timeZone, hour12 }: TimePreferences) {
	return {
		localTime: new Intl.DateTimeFormat(locale, {
			hour: "2-digit",
			minute: "2-digit",
			timeZone,
			timeZoneName: "short",
			hour12,
		}).format(timestamp),
		skyTime: new Intl.DateTimeFormat(locale, {
			hour: "2-digit",
			minute: "2-digit",
			timeZone: TIME_ZONE,
			timeZoneName: "short",
			hour12,
		}).format(timestamp),
	};
}

export function maintenanceBannerLabels(
	date: Temporal.ZonedDateTime,
	{ locale, timeZone, hour12 }: TimePreferences,
) {
	const timeFormat = new Intl.DateTimeFormat(locale, { timeStyle: "short", timeZone, hour12 });

	return maintenancePeriodsOn(date).map(({ end, start }) => ({
		end: timeFormat.format(end.epochMilliseconds),
		key: start.epochMilliseconds,
		start: timeFormat.format(start.epochMilliseconds),
	}));
}

export function shardEruptionTimestampLabels(
	timestamps: readonly { end: Temporal.ZonedDateTime; start: Temporal.ZonedDateTime }[],
	{ locale, timeZone, hour12 }: TimePreferences,
) {
	const timeFormat = new Intl.DateTimeFormat(locale, {
		timeZone,
		hour: "2-digit",
		minute: "2-digit",
		second: "2-digit",
		hour12,
	});

	const weekdayFormat = new Intl.DateTimeFormat(locale, { timeZone, weekday: "short" });

	const label = (date: Temporal.ZonedDateTime) => ({
		format: timeFormat.format(date.epochMilliseconds),
		unix: epochSeconds(date),
	});

	return timestamps.map(({ end, start }) => ({
		end: label(end),
		start: label(start),
		weekday: start
			.withTimeZone(timeZone)
			.toPlainDate()
			.equals(start.withTimeZone(TIME_ZONE).toPlainDate())
			? null
			: weekdayFormat.format(start.epochMilliseconds),
	}));
}

export function dateTimeFormatter({ locale, timeZone, hour12 }: TimePreferences) {
	return new Intl.DateTimeFormat(locale, {
		day: "2-digit",
		month: "2-digit",
		year: "numeric",
		hour: "2-digit",
		minute: "2-digit",
		timeZone,
		hour12,
	});
}

export function dateTimeLabels(
	timestamps: Iterable<number>,
	preferences: TimePreferences,
): DateTimeLabels {
	const format = dateTimeFormatter(preferences);

	const labels: Record<number, string> = {};

	for (const timestamp of timestamps) {
		labels[timestamp] ??= format.format(timestamp);
	}

	return labels;
}
