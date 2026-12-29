import type { TFunction } from "i18next";
import {
	AURORA_START_DATE,
	auroraSchedule,
	AVIARYS_FIREWORK_FESTIVAL_START_DATE,
	aviarysFireworkFestivalSchedule,
	dragonSchedule,
	DREAMS_SKATER_START_DATE,
	dreamsSkaterSchedule,
	formatEmojiURL,
	GRANDMA_START_DATE,
	grandmaSchedule,
	internationalSpaceStationSchedule,
	meteorShowerSchedule,
	newYearFireworksSchedule,
	nextDailyReset,
	nextEyeOfEden,
	nextNestingWorkshop,
	nextPassage,
	nextScheduleOccurrences,
	NINE_COLOURED_DEER_START_DATE,
	nineColouredDeerSchedule,
	POLLUTED_GEYSER_START_DATE,
	pollutedGeyserSchedule,
	PROJECTOR_OF_MEMORIES_START_DATE,
	projectorOfMemoriesSchedule,
	ScheduleType,
	type ScheduleTypes,
	shardEruption,
	SHARD_ERUPTION_START_DATE,
	TIME_ZONE,
	TURTLE_START_DATE,
	turtleSchedule,
	VAULT_ELDERS_BLESSING_START_DATE,
	vaultEldersBlessingSchedule,
	ScheduleTypeToLocaleKey,
} from "@thatskyapplication/utility";
import type { CalendarDayOccurrence } from "~/utility/calendar.js";
import { MISCELLANEOUS_EMOJIS } from "~/utility/emojis.js";
import {
	dailyGuidesURL,
	LIGHT_SCHEDULES,
	NESTING_WORKSHOP_CATALOGUE_URL,
	SCHEDULE_TYPE_TO_WIKI_KEY,
} from "~/utility/schedule.js";
import { type ScheduleTime, scheduleTimeFormatter } from "~/utility/time.js";

const MAXIMUM_OCCURRENCES = 200 as const;
const CADENCE_THRESHOLD = 16 as const;
const WHOLE_DAY_HOURS = 23 as const;

interface SchedulePeriod {
	start: Temporal.ZonedDateTime;
	end: Temporal.ZonedDateTime;
}

const PERIOD_SCHEDULES = [
	{
		type: ScheduleType.InternationalSpaceStation,
		schedule: internationalSpaceStationSchedule,
		start: null,
	},
	{ type: ScheduleType.Dragon, schedule: dragonSchedule, start: null },
	{
		type: ScheduleType.PollutedGeyser,
		schedule: pollutedGeyserSchedule,
		start: POLLUTED_GEYSER_START_DATE,
	},
	{ type: ScheduleType.Grandma, schedule: grandmaSchedule, start: GRANDMA_START_DATE },
	{ type: ScheduleType.Turtle, schedule: turtleSchedule, start: TURTLE_START_DATE },
	{
		type: ScheduleType.DreamsSkater,
		schedule: dreamsSkaterSchedule,
		start: DREAMS_SKATER_START_DATE,
	},
	{ type: ScheduleType.AURORA, schedule: auroraSchedule, start: AURORA_START_DATE },
	{
		type: ScheduleType.AviarysFireworkFestival,
		schedule: aviarysFireworkFestivalSchedule,
		start: AVIARYS_FIREWORK_FESTIVAL_START_DATE,
	},
	{
		type: ScheduleType.NineColouredDeer,
		schedule: nineColouredDeerSchedule,
		start: NINE_COLOURED_DEER_START_DATE,
	},
	{
		type: ScheduleType.VaultEldersBlessing,
		schedule: vaultEldersBlessingSchedule,
		start: VAULT_ELDERS_BLESSING_START_DATE,
	},
	{
		type: ScheduleType.ProjectorOfMemories,
		schedule: projectorOfMemoriesSchedule,
		start: PROJECTOR_OF_MEMORIES_START_DATE,
	},
	{ type: ScheduleType.MeteorShower, schedule: meteorShowerSchedule, start: null },
	{ type: ScheduleType.NewYearFireworks, schedule: newYearFireworksSchedule, start: null },
] as const satisfies readonly {
	type: ScheduleTypes;
	schedule: (date: Temporal.ZonedDateTime) => SchedulePeriod | null;
	start: Temporal.ZonedDateTime | null;
}[];

const INSTANT_SCHEDULES = [
	{ type: ScheduleType.DailyReset, next: nextDailyReset },
	{ type: ScheduleType.EyeOfEden, next: nextEyeOfEden },
	{ type: ScheduleType.NestingWorkshop, next: nextNestingWorkshop },
	{ type: ScheduleType.Passage, next: nextPassage },
] as const satisfies readonly {
	type: ScheduleTypes;
	next: (date: Temporal.ZonedDateTime) => Temporal.ZonedDateTime | null;
}[];

function enumeratePeriods(
	schedule: (date: Temporal.ZonedDateTime) => SchedulePeriod | null,
	dayStart: Temporal.ZonedDateTime,
	dayEnd: Temporal.ZonedDateTime,
	scheduleStart: Temporal.ZonedDateTime | null,
): SchedulePeriod[] {
	const cursor =
		scheduleStart && Temporal.ZonedDateTime.compare(scheduleStart, dayStart) >= 0
			? scheduleStart
			: dayStart;

	if (Temporal.ZonedDateTime.compare(cursor, dayEnd) >= 0) {
		return [];
	}

	return nextScheduleOccurrences(schedule, cursor, MAXIMUM_OCCURRENCES, dayEnd).filter(
		({ start }) => !scheduleStart || Temporal.ZonedDateTime.compare(start, scheduleStart) >= 0,
	);
}

function enumerateInstants(
	next: (date: Temporal.ZonedDateTime) => Temporal.ZonedDateTime | null,
	dayStart: Temporal.ZonedDateTime,
	dayEnd: Temporal.ZonedDateTime,
): Temporal.ZonedDateTime[] {
	const instants: Temporal.ZonedDateTime[] = [];
	let cursor = dayStart.subtract({ nanoseconds: 1 });

	while (instants.length < MAXIMUM_OCCURRENCES) {
		const instant = next(cursor);

		if (!instant || Temporal.ZonedDateTime.compare(instant, dayEnd) >= 0) {
			break;
		}

		instants.push(instant);

		if (Temporal.ZonedDateTime.compare(instant, cursor) <= 0) {
			break;
		}

		cursor = instant;
	}

	return instants;
}

function cadenceOf(times: readonly ScheduleTime[], t: TFunction) {
	const [first, second] = times;
	if (times.length <= CADENCE_THRESHOLD || !first || !second) {
		return null;
	}

	// A clock change can make a single interval shorter than all the others.
	const interval = second.timestamp - first.timestamp;
	if (!times.every(({ timestamp }, index) => timestamp === first.timestamp + index * interval)) {
		return null;
	}

	return t("calendar.cadence", {
		ns: "features",
		count: Math.round(interval / 60_000),
	});
}

function occurrenceFrom(
	type: ScheduleTypes,
	times: readonly ScheduleTime[],
	t: TFunction,
	dailyGuidesMaximumDate: string,
): CalendarDayOccurrence {
	const wikiKey = SCHEDULE_TYPE_TO_WIKI_KEY[type];

	const refreshDate =
		type === ScheduleType.NestingWorkshop && times[0]
			? Temporal.Instant.fromEpochMilliseconds(times[0].timestamp)
					.toZonedDateTimeISO(TIME_ZONE)
					.toPlainDate()
					.toString()
			: undefined;

	return {
		key: `schedule-${type}`,
		label: t(ScheduleTypeToLocaleKey[type]),
		detail: null,
		iconURL: null,
		light: LIGHT_SCHEDULES.includes(type),
		infographicURL: null,
		acknowledgement: null,
		wikiURL: wikiKey ? t(wikiKey) : null,
		pageURL:
			refreshDate && refreshDate <= dailyGuidesMaximumDate
				? dailyGuidesURL(refreshDate, dailyGuidesMaximumDate)
				: null,
		catalogueURL: type === ScheduleType.NestingWorkshop ? NESTING_WORKSHOP_CATALOGUE_URL : null,
		times,
		cadence: cadenceOf(times, t),
		count: times.length,
	};
}

function shardEruptionOccurrences(
	dayStart: Temporal.ZonedDateTime,
	dayEnd: Temporal.ZonedDateTime,
	formatTime: ReturnType<typeof scheduleTimeFormatter>,
	t: TFunction,
	shardEruptionMaximumDate: string,
): CalendarDayOccurrence[] {
	const occurrences: CalendarDayOccurrence[] = [];
	const limit = dayEnd.withTimeZone(TIME_ZONE);
	let date = dayStart.withTimeZone(TIME_ZONE).startOfDay();

	if (Temporal.ZonedDateTime.compare(date, SHARD_ERUPTION_START_DATE) < 0) {
		date = SHARD_ERUPTION_START_DATE;
	}

	while (Temporal.ZonedDateTime.compare(date, limit) < 0) {
		const shard = shardEruption(date);

		const timestamps =
			shard?.timestamps.filter(
				({ start, end }) =>
					Temporal.ZonedDateTime.compare(start, dayEnd) < 0 &&
					Temporal.ZonedDateTime.compare(end, dayStart) > 0,
			) ?? [];

		if (shard && timestamps.length > 0) {
			const emoji = shard.strong
				? MISCELLANEOUS_EMOJIS.ShardStrong
				: MISCELLANEOUS_EMOJIS.ShardRegular;

			const plainDate = date.toPlainDate().toString();

			occurrences.push({
				key: `shard-eruption-${plainDate}`,
				label: t(ScheduleTypeToLocaleKey[ScheduleType.ShardEruption]),
				detail: t("shard-eruption.realm-area", {
					ns: "features",
					realm: shard.realm,
					area: shard.area,
				}),
				iconURL: formatEmojiURL(emoji.id),
				light: false,
				infographicURL: shard.infographic.url,
				acknowledgement: shard.infographic.acknowledgement,
				wikiURL: null,
				pageURL:
					plainDate <= shardEruptionMaximumDate ? `/shard-eruptions?date=${plainDate}` : null,
				catalogueURL: null,
				times: timestamps.map(formatTime),
				cadence: null,
				count: timestamps.length,
			});
		}

		date = date.add({ days: 1 });
	}

	return occurrences;
}

export function calendarDayOccurrences(
	dayStart: Temporal.ZonedDateTime,
	locale: string,
	timeFormat: Intl.DateTimeFormat,
	t: TFunction,
	shardEruptionMaximumDate: string,
	dailyGuidesMaximumDate: string,
): CalendarDayOccurrence[] {
	const dayEnd = dayStart.add({ days: 1 }).withTimeZone(dayStart.timeZoneId).startOfDay();
	const formatTime = scheduleTimeFormatter(timeFormat, t);
	const skyDayStart = dayStart.withTimeZone(TIME_ZONE);
	const skyDayEnd = dayEnd.withTimeZone(TIME_ZONE);
	const occurrences: CalendarDayOccurrence[] = [];

	for (const { type, schedule, start } of PERIOD_SCHEDULES) {
		const periods = enumeratePeriods(schedule, skyDayStart, skyDayEnd, start);

		if (periods.length === 0) {
			continue;
		}

		occurrences.push(
			occurrenceFrom(
				type,
				periods.map((period) =>
					period.end.since(period.start).total({ unit: "hours" }) >= WHOLE_DAY_HOURS
						? {
								timestamp: period.start.epochMilliseconds,
								label: t("calendar.all-day", { ns: "features" }),
							}
						: formatTime(period),
				),
				t,
				dailyGuidesMaximumDate,
			),
		);
	}

	for (const { type, next } of INSTANT_SCHEDULES) {
		const instants = enumerateInstants(next, skyDayStart, skyDayEnd);

		if (instants.length === 0) {
			continue;
		}

		occurrences.push(
			occurrenceFrom(
				type,
				instants.map((start) => formatTime({ start })),
				t,
				dailyGuidesMaximumDate,
			),
		);
	}

	occurrences.push(
		...shardEruptionOccurrences(dayStart, dayEnd, formatTime, t, shardEruptionMaximumDate),
	);
	return occurrences.sort((a, b) => a.count - b.count || a.label.localeCompare(b.label, locale));
}
