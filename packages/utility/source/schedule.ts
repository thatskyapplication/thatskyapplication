import { Cosmetic } from "./cosmetics.js";
import { isActive, skyDate, TIME_ZONE } from "./dates.js";
import DaysOfFortune2022 from "./events/2022/days-of-fortune.js";
import DaysOfFortune2023 from "./events/2023/days-of-fortune.js";
import DaysOfFortune2024 from "./events/2024/days-of-fortune.js";
import { skyNotEndedEvents } from "./events/index.js";
import { RETURNING_DATES, TRAVELLING_DATES } from "./kingdom/seasons/index.js";
import { SHARD_ERUPTION_START_DATE, shardEruption } from "./shard-eruption.js";
import { EventId } from "./utility/event.js";
import { SpiritId, type SpiritIds } from "./utility/spirits.js";

export const ScheduleType = {
	DailyReset: 0,
	EyeOfEden: 1,
	InternationalSpaceStation: 2,
	TravellingSpirit: 3,
	Dragon: 4,
	PollutedGeyser: 5,
	Grandma: 6,
	Turtle: 7,
	ShardEruption: 8,
	DreamsSkater: 9,
	AURORA: 10,
	Passage: 11,
	AviarysFireworkFestival: 12,
	NineColouredDeer: 13,
	NestingWorkshop: 14,
	VaultEldersBlessing: 15,
	ProjectorOfMemories: 16,
	MeteorShower: 17,
	Maintenance: 18,
	RadianceEvent: 19,
	Events: 20,
	Season: 21,
	ReturningSpirits: 22,
	Update: 23,
	NewYearFireworks: 24,
} as const satisfies Readonly<Record<string, number>>;

export const SCHEDULE_TYPE_VALUES = Object.values(ScheduleType);
export type ScheduleTypes = (typeof SCHEDULE_TYPE_VALUES)[number];

export const ScheduleTypeToLocaleKey = {
	[ScheduleType.DailyReset]: "general:occurrences.0",
	[ScheduleType.EyeOfEden]: "general:areas.Eye of Eden",
	[ScheduleType.InternationalSpaceStation]: "general:occurrences.2",
	[ScheduleType.TravellingSpirit]: "general:travelling-spirit",
	[ScheduleType.Dragon]: "general:occurrences.3",
	[ScheduleType.PollutedGeyser]: "general:occurrences.4",
	[ScheduleType.Grandma]: "general:occurrences.5",
	[ScheduleType.Turtle]: "general:occurrences.6",
	[ScheduleType.ShardEruption]: "general:shard-eruption",
	[ScheduleType.DreamsSkater]: "general:occurrences.13",
	[ScheduleType.AURORA]: `general:spirits.${SpiritId.AURORA}`,
	[ScheduleType.Passage]: "general:occurrences.10",
	[ScheduleType.AviarysFireworkFestival]: "general:event-names.aviarys-firework-festival",
	[ScheduleType.NineColouredDeer]: `features:schedule.type.${ScheduleType.NineColouredDeer}`,
	[ScheduleType.NestingWorkshop]: "general:occurrences.14",
	[ScheduleType.VaultEldersBlessing]: `features:schedule.type.${ScheduleType.VaultEldersBlessing}`,
	[ScheduleType.ProjectorOfMemories]: `general:cosmetic-names.${Cosmetic.ProjectorOfMemories}`,
	[ScheduleType.MeteorShower]: `features:schedule.type.${ScheduleType.MeteorShower}`,
	[ScheduleType.Maintenance]: "general:maintenance",
	[ScheduleType.RadianceEvent]: "general:event-names.radiance-event",
	[ScheduleType.Events]: "general:event",
	[ScheduleType.Season]: "general:season",
	[ScheduleType.ReturningSpirits]: "general:returning-spirits",
	[ScheduleType.Update]: `features:schedule.type.${ScheduleType.Update}`,
	[ScheduleType.NewYearFireworks]: `features:schedule.type.${ScheduleType.NewYearFireworks}`,
} as const satisfies Readonly<Record<ScheduleTypes, string>>;
const INTERNATIONAL_SPACE_STATION_DATES = [6, 14, 22, 30] as const;
const INTERNATIONAL_SPACE_STATION_PRIOR_DATES = [6, 13, 20, 27] as const;
const INTERNATIONAL_SPACE_STATION_START_DATE = Temporal.PlainDate.from("2019-09-22");
const INTERNATIONAL_SPACE_STATION_ROTATION_CHANGE_DATE = Temporal.PlainDate.from("2023-06-01");

/**
 * @remarks The dragon was continuously available during Days of Fortune in 2025 and 2026,
 * so neither event had timed visits.
 */
const DRAGON_PERIODS = [
	// A bug brought the dragon 12 hours early in 2021. TGC extended its stay by 12 hours.
	{ start: skyDate(2021, 2, 8), end: skyDate(2021, 2, 11), interval: 180, duration: 8 },
	{ start: skyDate(2021, 2, 11), end: skyDate(2021, 2, 13), interval: 30, duration: 8 },
	{ start: skyDate(2021, 2, 13), end: skyDate(2021, 2, 28), interval: 180, duration: 8 },
	{ start: skyDate(2021, 2, 28), end: skyDate(2021, 3, 2), interval: 30, duration: 8 },
	// The four-minute fireworks preceded the dragon in week two of 2022 and week one of 2023.
	{ start: DaysOfFortune2022.start, end: skyDate(2022, 1, 31), interval: 120, duration: 8 },
	{ start: skyDate(2022, 1, 31, 0, 4), end: DaysOfFortune2022.end, interval: 60, duration: 8 },
	{
		start: DaysOfFortune2023.start.add({ minutes: 4 }),
		end: skyDate(2023, 1, 27),
		interval: 60,
		duration: 8,
	},
	{ start: skyDate(2023, 1, 27), end: DaysOfFortune2023.end, interval: 120, duration: 8 },
	{ start: DaysOfFortune2024.start, end: DaysOfFortune2024.end, interval: 60, duration: 10 },
] as const;

/**
 * Introduced with Days of Nature at 00:00 PDT on 19 April 2021.
 *
 * @see {@link https://thatgamecompany.helpshift.com/hc/en/17-sky-children-of-the-light/faq/784-patch-notes---april-15-2021---0-13-3-165938}
 */
export const POLLUTED_GEYSER_START_DATE = skyDate(2021, 4, 19);
/**
 * Released on 18 November 2021, first observed at 12:33 PST.
 *
 * @remarks Time is observed from a user on Discord.
 *
 * @see {@link https://discord.com/channels/575762611111592007/575827782144098304/910991017518432297}
 * @see {@link https://thatgamecompany.helpshift.com/hc/en/17-sky-children-of-the-light/faq/857-patch-notes---november-18-2021---0-15-5-179535-ios-179644-android-179482-switch-1637266164}
 */
export const GRANDMA_START_DATE = skyDate(2021, 11, 18, 12, 33, 3);
/**
 * Introduced with Days of Nature on 18 April 2022.
 */
export const TURTLE_START_DATE = skyDate(2022, 4, 18);
/**
 * Introduced with Days of Feast at 00:00 on 19 December 2022.
 *
 * @see {@link https://thatgamecompany.helpshift.com/hc/en/17-sky-children-of-the-light/faq/968-patch-notes---november-28-2022---0-19-5-206971-android-huawei-ios-206872-switch}
 */
export const DREAMS_SKATER_START_DATE = skyDate(2022, 12, 19);
/**
 * The concert debuted at 20:30 PST on 8 December 2022. The observed concert window began 10
 * minutes later at 20:40 and lasted 48 minutes.
 *
 * @remarks After the season, the concert remained available on its schedule through the
 * Wings of AURORA.
 *
 * @see {@link https://thatgamecompany.helpshift.com/hc/en/17-sky-children-of-the-light/faq/968-patch-notes---november-28-2022---0-19-5-206971-android-huawei-ios-206872-switch}
 */
export const AURORA_START_DATE = skyDate(2022, 12, 8, 20, 30);
const AURORA_FIRST_CONCERT_START_DATE = AURORA_START_DATE.add({ minutes: 10 });
const AURORA_FIRST_CONCERT_END_DATE = AURORA_FIRST_CONCERT_START_DATE.add({ minutes: 48 });
/**
 * First observed report that 0.27.5 was available, at 20:12:02.562 UTC on 21 November 2024. The
 * concert was observed on its two-hour rotation from this update, before 0.27.6 documented it.
 *
 * @see {@link https://discord.com/channels/575762611111592007/575827924343848960/1309249991080017950}
 * @see {@link https://thatgamecompany.helpshift.com/hc/en/17-sky-children-of-the-light/faq/1365-hotfix---december-5-2024---0-27-6-305399-android-huawei-ios-304953-playstation-steam-switch}
 */
const AURORA_TWO_HOUR_ROTATION_START_DATE =
	Temporal.Instant.fromEpochMilliseconds(1_732_219_922_562).toZonedDateTimeISO(TIME_ZONE);
const PASSAGE_SCHEDULE_START_DATE = skyDate(2023, 5, 1);
/**
 * The finale ran every 4 hours from 00:00 on 12 December 2023, with the last show at 20:00 on
 * 17 December 2023. From 2024, it returns on the first day of each month on the same rotation.
 * It also runs every hour over New Year, from 02:00 on 31 December to 03:00 on 1 January.
 *
 * @remarks Entry opens at these times, and the show starts 10 minutes later.
 *
 * @see {@link https://thatgamecompany.helpshift.com/hc/en/17-sky-children-of-the-light/faq/1259-patch-notes---december-11-2023---0-23-5-238437-android-huawei-ios-switch-238018-playstation}
 */
export const AVIARYS_FIREWORK_FESTIVAL_START_DATE = skyDate(2023, 12, 12);
const AVIARYS_FIREWORK_FESTIVAL_FINALE_LAST_DATE = skyDate(2023, 12, 17);
const AVIARYS_FIREWORK_FESTIVAL_HOURS = [0, 4, 8, 12, 16, 20] as const;
const AVIARYS_FIREWORK_FESTIVAL_NEW_YEARS_EVE_HOURS = [
	2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23,
] as const;
const AVIARYS_FIREWORK_FESTIVAL_NEW_YEARS_DAY_HOURS = [0, 1, 2, 3, 4, 8, 12, 16, 20] as const;
const AVIARYS_FIREWORK_FESTIVAL_DELAY = { minutes: 10 } as const;
const AVIARYS_FIREWORK_FESTIVAL_DURATION = { minutes: 10 } as const;
/**
 * Introduced with the Season of Nesting on 15 April 2024, opening on Mondays. From 6 March 2026,
 * it swapped to Fridays.
 */
export const NESTING_WORKSHOP_START_DATE = skyDate(2024, 4, 15);
const NESTING_WORKSHOP_FRIDAY_CHANGE_DATE = skyDate(2026, 3, 6);
/**
 * Clamped to the season's last quest, which is when players could reach the deer, rather than to
 * the update that introduced it.
 *
 * @see {@link https://thatgamecompany.helpshift.com/hc/en/17-sky-children-of-the-light/faq/1264-patch-notes---january-11-2024---0-24-0-240551-ios-playstation-switch-241911-android-huawei}
 */
export const NINE_COLOURED_DEER_START_DATE = skyDate(2024, 3, 11);
/**
 * Available from 20:10 BST on 28 August 2025 (12:10 PDT).
 *
 * @remarks Time is observed from Discord.
 *
 * @see {@link https://thatgamecompany.helpshift.com/hc/en/17-sky-children-of-the-light/faq/1410-patch-notes---august-28-2025---0-30-5-342290-android-huawei-ios-341589-playstation-steam-341718-switch}
 * @see {@link https://discord.com/channels/575762611111592007/575768778789617674/1410710379494899832}
 */
export const VAULT_ELDERS_BLESSING_START_DATE = skyDate(2025, 8, 28, 12, 10);
/**
 * Available in the in-game shop from 06/09/2025.
 *
 * @see {@link https://thatgamecompany.helpshift.com/hc/en/17-sky-children-of-the-light/faq/1411-hotfix---september-5-2025---0-30-6-343782-android-huawei-ios-playstation-steam}
 */
export const PROJECTOR_OF_MEMORIES_START_DATE = skyDate(2025, 9, 6);
const NEW_YEAR_FIREWORKS_SHOW_MINUTES = 4 as const;

const NEW_YEAR_FIREWORKS = [
	// Announced with a start only. A TGC employee said it ran every hour for a whole day.
	// https://thatgamecompany.helpshift.com/hc/en/13-sky-beta/faq/591-patch-notes---december-5-2019---0-7-5-143839
	// https://discord.com/channels/575762611111592007/575827782144098304/661867085873283083
	{ start: skyDate(2019, 12, 31, 3), end: skyDate(2020, 1, 1, 3) },
	// Every end is exclusive: the 04:00 show announced for Howland Island did not run.
	// https://thatgamecompany.helpshift.com/hc/en/17-sky-children-of-the-light/faq/745-patch-notes---december-15-2020---0-12-0-159154
	// https://discord.com/channels/575762611111592007/585339436322259003/794537358150205480
	{ start: skyDate(2020, 12, 31, 3), end: skyDate(2021, 1, 1, 4) },
	// https://thatgamecompany.helpshift.com/hc/en/17-sky-children-of-the-light/faq/857-patch-notes---november-18-2021---0-15-5-179535-ios-179644-android-179482-switch-1637266164
	// https://discord.com/channels/575762611111592007/585339436322259003/926808368419581962
	{ start: skyDate(2021, 12, 31, 3), end: skyDate(2022, 1, 1, 4) },
	// https://thatgamecompany.helpshift.com/hc/en/17-sky-children-of-the-light/faq/968-patch-notes---november-28-2022---0-19-5-206971-android-huawei-ios-206872-switch
	{ start: skyDate(2022, 12, 31, 2), end: skyDate(2023, 1, 1, 4) },
	// https://thatgamecompany.helpshift.com/hc/en/17-sky-children-of-the-light/faq/1259-patch-notes---december-11-2023---0-23-5-238437-android-huawei-ios-switch-238018-playstation
	// https://thatgamecompany.helpshift.com/hc/en/17-sky-children-of-the-light/faq/1260-hotfix---december-15-2023---0-23-6-240400-android-huawei-ios-playstation
	{ start: skyDate(2023, 12, 31, 2), end: skyDate(2024, 1, 1, 4) },
	// https://thatgamecompany.helpshift.com/hc/en/17-sky-children-of-the-light/faq/1362-patch-notes---november-21-2024---0-27-5-302936-android-huawei-ios-playstation-304181-steam-303477-switch
	{ start: skyDate(2024, 12, 31, 2), end: skyDate(2025, 1, 1, 4) },
	// https://www.thatskygame.com/news/this-month-in-sky-december-2025-edition/
	{ start: skyDate(2025, 12, 31, 2), end: skyDate(2026, 1, 1, 4) },
	// The 04:00 show ran.
	// https://www.thatskygame.com/news/this-month-in-sky-december-2026-edition/
	{ start: skyDate(2026, 12, 31, 2), end: skyDate(2027, 1, 1, 5) },
] as const;

export const NEW_YEAR_FIREWORKS_PERIODS = NEW_YEAR_FIREWORKS.map(({ start, end }) => ({
	start,
	end: end.subtract({ hours: 1 }).add({ minutes: NEW_YEAR_FIREWORKS_SHOW_MINUTES }),
}));

export function internationalSpaceStationDates(
	date: Temporal.ZonedDateTime,
): readonly Temporal.ZonedDateTime[] {
	const startOfMonth = date.with({ day: 1 }).startOfDay();
	const rotation =
		Temporal.PlainDate.compare(
			startOfMonth.toPlainDate(),
			INTERNATIONAL_SPACE_STATION_ROTATION_CHANGE_DATE,
		) < 0
			? INTERNATIONAL_SPACE_STATION_PRIOR_DATES
			: INTERNATIONAL_SPACE_STATION_DATES;

	return rotation
		.filter((day) => day <= startOfMonth.daysInMonth)
		.map((day) => startOfMonth.with({ day }))
		.filter(
			(internationalSpaceStationDate) =>
				Temporal.PlainDate.compare(
					internationalSpaceStationDate.toPlainDate(),
					INTERNATIONAL_SPACE_STATION_START_DATE,
				) >= 0,
		);
}

export function isInternationalSpaceStationDate(date: Temporal.ZonedDateTime) {
	return internationalSpaceStationDates(date).some((internationalSpaceStationDate) =>
		internationalSpaceStationDate.toPlainDate().equals(date.toPlainDate()),
	);
}

function startOfHour(date: Temporal.ZonedDateTime) {
	return date.round({ smallestUnit: "hour", roundingMode: "trunc" });
}

function addWallClockMinutes(date: Temporal.ZonedDateTime, minutes: number) {
	const target = date.toPlainDateTime().add({ minutes });

	return Temporal.ZonedDateTime.from(`${target.toString()}${date.offset}[${date.timeZoneId}]`, {
		offset: "prefer",
	});
}

function wallClockMinutesWithin(date: Temporal.ZonedDateTime, minutes: number) {
	const target = date.startOfDay().toPlainDateTime().add({ minutes });

	return Temporal.ZonedDateTime.from(`${target.toString()}${date.offset}[${date.timeZoneId}]`, {
		offset: "prefer",
	});
}

function addWallClockMinutesSkippingGap(
	date: Temporal.ZonedDateTime,
	minutes: number,
	cadence: number,
) {
	const start = addWallClockMinutes(date, minutes);

	return start.toPlainDateTime().equals(date.toPlainDateTime().add({ minutes }))
		? start
		: addWallClockMinutes(date, minutes + cadence);
}

export function nextDailyReset(date: Temporal.ZonedDateTime) {
	return date.add({ days: 1 }).startOfDay();
}

export function dailyResetSchedule(date: Temporal.ZonedDateTime) {
	return { start: date.round({ smallestUnit: "day", roundingMode: "ceil" }) };
}

export function nextEyeOfEden(date: Temporal.ZonedDateTime) {
	return date.add({ days: 7 - (date.dayOfWeek % 7) }).startOfDay();
}

export function eyeOfEdenSchedule(date: Temporal.ZonedDateTime) {
	const dailyReset = dailyResetSchedule(date).start;
	return { start: dailyReset.add({ days: (7 - dailyReset.dayOfWeek) % 7 }) };
}

export function internationalSpaceStationSchedule(date: Temporal.ZonedDateTime) {
	if (Temporal.PlainDate.compare(date.toPlainDate(), INTERNATIONAL_SPACE_STATION_START_DATE) < 0) {
		return null;
	}

	const start = internationalSpaceStationDates(date).find(
		(internationalSpaceStationDate) => internationalSpaceStationDate.day >= date.day,
	);
	const nextMonth = date.add({ months: 1 }).with({ day: 1 });
	const nextStart = start ?? internationalSpaceStationDates(nextMonth)[0]!;
	const end = nextStart.add({ days: 1 });
	return { start: nextStart, end, active: isActive(nextStart, end, date) };
}

export function travellingSpiritSchedule(date: Temporal.ZonedDateTime) {
	const spirit = TRAVELLING_DATES.find(({ end }) => Temporal.ZonedDateTime.compare(date, end) < 0);

	return {
		start: spirit?.start ?? TRAVELLING_DATES.last()!.start.add({ weeks: 2 }),
		visit: spirit && Temporal.ZonedDateTime.compare(date, spirit.start) >= 0 ? spirit : null,
		spirit: spirit ?? null,
	};
}

export function returningSpiritsSchedule(date: Temporal.ZonedDateTime) {
	return RETURNING_DATES.filter(({ end }) => Temporal.ZonedDateTime.compare(date, end) < 0).map(
		({ end, spiritIds, start, type }) => ({
			active: isActive(start, end, date),
			end,
			spiritIds,
			start,
			type,
		}),
	);
}

export function dragonSchedule(date: Temporal.ZonedDateTime) {
	for (const { start: first, end: until, interval, duration } of DRAGON_PERIODS) {
		if (Temporal.ZonedDateTime.compare(date, until) >= 0) {
			continue;
		}

		const elapsed = Math.max(0, date.since(first, { largestUnit: "minutes" }).minutes);
		const remainder = elapsed % interval;
		const start = first.add({
			minutes: elapsed - remainder + (remainder < duration ? 0 : interval),
		});

		if (Temporal.ZonedDateTime.compare(start, until) < 0) {
			const end = start.add({ minutes: duration });
			return { start, end, active: isActive(start, end, date) };
		}
	}

	return null;
}

export function pollutedGeyserSchedule(date: Temporal.ZonedDateTime) {
	if (Temporal.ZonedDateTime.compare(date, POLLUTED_GEYSER_START_DATE) < 0) {
		return null;
	}

	const { hour, minute } = date;
	const start = addWallClockMinutesSkippingGap(
		startOfHour(date),
		hour % 2 === 0 ? (minute < 15 ? 5 : 125) : 65,
		120,
	);
	const end = start.add({ minutes: 10 });
	return { start, end, active: isActive(start, end, date) };
}

export function grandmaSchedule(date: Temporal.ZonedDateTime) {
	if (Temporal.ZonedDateTime.compare(date, GRANDMA_START_DATE) < 0) {
		return null;
	}

	const { hour, minute } = date;
	const start = addWallClockMinutesSkippingGap(
		startOfHour(date),
		hour % 2 === 0 ? (minute < 45 ? 35 : 155) : 95,
		120,
	);
	const end = start.add({ minutes: 10 });
	return { start, end, active: isActive(start, end, date) };
}

export function turtleSchedule(date: Temporal.ZonedDateTime) {
	if (Temporal.ZonedDateTime.compare(date, TURTLE_START_DATE) < 0) {
		return null;
	}

	const start = addWallClockMinutesSkippingGap(
		startOfHour(date),
		date.hour % 2 === 0 ? 50 : 110,
		120,
	);
	const end = start.add({ minutes: 10 });
	return { start, end, active: isActive(start, end, date) };
}

export function shardEruptionSchedule(date: Temporal.ZonedDateTime) {
	const skyDay = date.withTimeZone(TIME_ZONE).startOfDay();
	const previousShard =
		Temporal.ZonedDateTime.compare(skyDay, SHARD_ERUPTION_START_DATE) > 0
			? shardEruption(skyDay.subtract({ days: 1 }))
			: null;
	let nextShard = previousShard?.timestamps.find(
		({ end }) => Temporal.ZonedDateTime.compare(date, end) < 0,
	);

	for (let index = 0; !nextShard; index++) {
		const nextPossibleShard = shardEruption(skyDay.add({ days: index }));

		if (nextPossibleShard === null) {
			continue;
		}

		nextShard = nextPossibleShard.timestamps.find(
			({ end }) => Temporal.ZonedDateTime.compare(date, end) < 0,
		);
	}

	return {
		start: nextShard.start,
		end: nextShard.end,
		active: isActive(nextShard.start, nextShard.end, date),
	};
}

export function dreamsSkaterSchedule(date: Temporal.ZonedDateTime) {
	if (Temporal.ZonedDateTime.compare(date, DREAMS_SKATER_START_DATE) < 0) {
		return null;
	}

	const { dayOfWeek, hour, minute } = date;
	const isWeekend = dayOfWeek === 5 || dayOfWeek === 6 || dayOfWeek === 7;

	if (isWeekend) {
		let start = addWallClockMinutesSkippingGap(
			startOfHour(date),
			hour % 2 === 1 ? (minute < 15 ? 0 : 120) : 60,
			120,
		);

		// Sunday's last event would make the next event on Monday.
		// Move this to Friday.
		if (start.dayOfWeek === 1) {
			start = start.add({ days: 4 });
		}

		const end = start.add({ minutes: 15 });
		return { start, end, active: isActive(start, end, date) };
	}

	const start = startOfHour(date.add({ days: 5 - date.dayOfWeek }).with({ hour: 1 }));
	const end = start.add({ minutes: 15 });
	return { start, end, active: isActive(start, end, date) };
}

export function auroraSchedule(date: Temporal.ZonedDateTime) {
	if (Temporal.ZonedDateTime.compare(date, AURORA_START_DATE) < 0) {
		return null;
	}

	if (Temporal.ZonedDateTime.compare(date, AURORA_FIRST_CONCERT_END_DATE) < 0) {
		return {
			start: AURORA_FIRST_CONCERT_START_DATE,
			end: AURORA_FIRST_CONCERT_END_DATE,
			active: isActive(AURORA_FIRST_CONCERT_START_DATE, AURORA_FIRST_CONCERT_END_DATE, date),
		};
	}

	const intervalHours =
		Temporal.ZonedDateTime.compare(date, AURORA_TWO_HOUR_ROTATION_START_DATE) < 0 ? 4 : 2;
	const hourRemainder = date.hour % intervalHours;
	const start = addWallClockMinutesSkippingGap(
		startOfHour(date),
		hourRemainder === 0
			? date.minute < 58
				? 10
				: intervalHours * 60 + 10
			: (intervalHours - hourRemainder) * 60 + 10,
		intervalHours * 60,
	);

	const end = start.add({ minutes: 48 });
	return { start, end, active: isActive(start, end, date) };
}

export function nextPassage(date: Temporal.ZonedDateTime) {
	const start = date
		.add({ minutes: 15 - (date.minute % 15) })
		.round({ smallestUnit: "minute", roundingMode: "trunc" });

	return Temporal.ZonedDateTime.compare(start, PASSAGE_SCHEDULE_START_DATE) < 0 ? null : start;
}

export function passageSchedule(date: Temporal.ZonedDateTime) {
	const start = date
		.toInstant()
		.round({ smallestUnit: "minute", roundingIncrement: 15, roundingMode: "ceil" })
		.toZonedDateTimeISO(date.timeZoneId);

	return Temporal.ZonedDateTime.compare(start, PASSAGE_SCHEDULE_START_DATE) < 0 ? null : { start };
}

function aviarysFireworkFestivalHours(startOfDay: Temporal.ZonedDateTime): readonly number[] {
	const { month, day } = startOfDay;

	if (month === 12 && day === 31) {
		return AVIARYS_FIREWORK_FESTIVAL_NEW_YEARS_EVE_HOURS;
	}

	if (month === 1 && day === 1) {
		return AVIARYS_FIREWORK_FESTIVAL_NEW_YEARS_DAY_HOURS;
	}

	return day === 1 ||
		Temporal.ZonedDateTime.compare(startOfDay, AVIARYS_FIREWORK_FESTIVAL_FINALE_LAST_DATE) <= 0
		? AVIARYS_FIREWORK_FESTIVAL_HOURS
		: [];
}

export function aviarysFireworkFestivalSchedule(date: Temporal.ZonedDateTime) {
	if (Temporal.ZonedDateTime.compare(date, AVIARYS_FIREWORK_FESTIVAL_START_DATE) < 0) {
		return null;
	}

	const currentShowEnd = startOfHour(date)
		.add(AVIARYS_FIREWORK_FESTIVAL_DELAY)
		.add(AVIARYS_FIREWORK_FESTIVAL_DURATION);

	const earliestHour =
		Temporal.ZonedDateTime.compare(date, currentShowEnd) < 0 ? date.hour : date.hour + 1;

	let startOfDay = date.startOfDay();
	let hour = aviarysFireworkFestivalHours(startOfDay).find((hour) => hour >= earliestHour);

	if (hour === undefined) {
		const tomorrow = startOfDay.add({ days: 1 });

		startOfDay =
			aviarysFireworkFestivalHours(tomorrow).length > 0
				? tomorrow
				: startOfDay.month === 12
					? startOfDay.with({ day: 31 })
					: startOfDay.add({ months: 1 }).with({ day: 1 });

		hour = aviarysFireworkFestivalHours(startOfDay)[0]!;
	}

	const start = startOfDay.with({ hour }).add(AVIARYS_FIREWORK_FESTIVAL_DELAY);
	const end = start.add(AVIARYS_FIREWORK_FESTIVAL_DURATION);
	return { start, end, active: isActive(start, end, date) };
}

export function meteorShowerSchedule(date: Temporal.ZonedDateTime) {
	const events = skyNotEndedEvents(date).filter(
		(event) =>
			event.id === EventId.DaysOfLove2024 ||
			event.id === EventId.DaysOfLove2025 ||
			event.id === EventId.DaysOfLove2026,
	);

	if (events.size === 0) {
		return null;
	}

	const activeEvent = events.find(({ start }) => Temporal.ZonedDateTime.compare(date, start) >= 0);

	if (!activeEvent) {
		const soonest = events.reduce((a, b) =>
			Temporal.ZonedDateTime.compare(a.start, b.start) < 0 ? a : b,
		);

		const start = soonest.start
			.with({ minute: 5 })
			.round({ smallestUnit: "minute", roundingMode: "trunc" });

		const end = start.add({ minutes: 10 });
		return { start, end, active: false };
	}

	const { minute } = date;
	const start = addWallClockMinutes(startOfHour(date), minute < 15 ? 5 : minute < 45 ? 35 : 65);

	if (Temporal.ZonedDateTime.compare(start, activeEvent.end) >= 0) {
		return null;
	}

	const end = start.add({ minutes: 10 });
	return { start, end, active: isActive(start, end, date) };
}

export function newYearFireworksSchedule(date: Temporal.ZonedDateTime) {
	const period = NEW_YEAR_FIREWORKS_PERIODS.find(
		({ end }) => Temporal.ZonedDateTime.compare(date, end) < 0,
	);

	if (!period) {
		return null;
	}

	const currentShow = startOfHour(date);

	const start =
		Temporal.ZonedDateTime.compare(date, period.start) < 0
			? period.start
			: Temporal.ZonedDateTime.compare(
						date,
						currentShow.add({ minutes: NEW_YEAR_FIREWORKS_SHOW_MINUTES }),
				  ) < 0
				? currentShow
				: currentShow.add({ hours: 1 });

	const end = start.add({ minutes: NEW_YEAR_FIREWORKS_SHOW_MINUTES });
	return { start, end, active: isActive(start, end, date) };
}

export function nineColouredDeerSchedule(date: Temporal.ZonedDateTime) {
	if (Temporal.ZonedDateTime.compare(date, NINE_COLOURED_DEER_START_DATE) < 0) {
		return null;
	}

	const { minute } = date;
	const start = addWallClockMinutes(startOfHour(date), minute < 20 ? 0 : minute < 50 ? 30 : 60);
	const end = start.add({ minutes: 20 });
	return { start, end, active: isActive(start, end, date) };
}

export function nextNestingWorkshop(date: Temporal.ZonedDateTime) {
	const monday = date.add({ days: (1 - date.dayOfWeek + 7) % 7 || 7 }).startOfDay();

	const start =
		Temporal.ZonedDateTime.compare(monday, NESTING_WORKSHOP_FRIDAY_CHANGE_DATE) < 0
			? monday
			: date.add({ days: (5 - date.dayOfWeek + 7) % 7 || 7 }).startOfDay();

	return Temporal.ZonedDateTime.compare(start, NESTING_WORKSHOP_START_DATE) < 0 ? null : start;
}

export function currentNestingWorkshop(date: Temporal.ZonedDateTime) {
	const friday = date.subtract({ days: (date.dayOfWeek - 5 + 7) % 7 }).startOfDay();

	const start =
		Temporal.ZonedDateTime.compare(friday, NESTING_WORKSHOP_FRIDAY_CHANGE_DATE) < 0
			? date.subtract({ days: date.dayOfWeek - 1 }).startOfDay()
			: friday;

	return Temporal.ZonedDateTime.compare(start, NESTING_WORKSHOP_START_DATE) < 0 ? null : start;
}

export function nestingWorkshopSchedule(date: Temporal.ZonedDateTime) {
	const start = currentNestingWorkshop(date)?.equals(date) ? date : nextNestingWorkshop(date);
	return start && { start };
}

export function vaultEldersBlessingSchedule(date: Temporal.ZonedDateTime) {
	if (Temporal.ZonedDateTime.compare(date, VAULT_ELDERS_BLESSING_START_DATE) < 0) {
		return null;
	}

	const { minute } = date;

	const start = addWallClockMinutes(
		startOfHour(date),
		minute < 1 ? 0 : minute < 21 ? 20 : minute < 41 ? 40 : 60,
	);

	const end = start.add({ minutes: 1 });
	return { start, end, active: isActive(start, end, date) };
}

export function projectorOfMemoriesSchedule(date: Temporal.ZonedDateTime) {
	if (Temporal.ZonedDateTime.compare(date, PROJECTOR_OF_MEMORIES_START_DATE) < 0) {
		return null;
	}

	const { hour, minute } = date;
	const minutesSince = hour * 60 + minute;
	const remainder = minutesSince % 80;

	const minutes = remainder < 78 ? minutesSince - remainder : minutesSince - remainder + 80;
	const start = wallClockMinutesWithin(date, minutes);
	const end = start.add({ minutes: 78 });

	if (Temporal.ZonedDateTime.compare(end, date) <= 0) {
		const nextStart = wallClockMinutesWithin(date, minutes + 80);

		return {
			start: nextStart,
			end: nextStart.add({ minutes: 78 }),
			active: false,
		};
	}

	return { start, end, active: isActive(start, end, date) };
}

export interface ScheduleOccurrence {
	start: Temporal.ZonedDateTime;
	end?: Temporal.ZonedDateTime | null | undefined;
	active?: boolean | undefined;
	spiritId?: SpiritIds | null | undefined;
	spiritIds?: readonly SpiritIds[] | undefined;
}

export function occurrencesForDay<T extends ScheduleOccurrence>(
	resolve: (date: Temporal.ZonedDateTime) => T | null,
	date: Temporal.ZonedDateTime,
) {
	const startOfDay = date.startOfDay();
	const tomorrow = startOfDay.add({ days: 1 });
	const occurrences: T[] = [];
	const seen = new Set<string>();

	for (
		let hour = startOfDay;
		Temporal.ZonedDateTime.compare(hour, tomorrow) < 0;
		hour = hour.add({ hours: 1 })
	) {
		const nextHour = hour.add({ hours: 1 });
		let cursor = hour;

		while (Temporal.ZonedDateTime.compare(cursor, nextHour) < 0) {
			const occurrence = resolve(cursor);

			if (!occurrence) {
				break;
			}

			const { start, end } = occurrence;

			if (Temporal.ZonedDateTime.compare(start, tomorrow) >= 0) {
				break;
			}

			const key = start.epochNanoseconds.toString();

			if (Temporal.ZonedDateTime.compare(start, startOfDay) >= 0 && !seen.has(key)) {
				seen.add(key);
				occurrences.push(occurrence);
			}

			const candidate =
				end && Temporal.ZonedDateTime.compare(end, cursor) > 0 ? end : start.add({ minutes: 1 });

			cursor =
				Temporal.ZonedDateTime.compare(candidate, cursor) > 0
					? candidate
					: cursor.add({ minutes: 1 });
		}
	}

	return occurrences.sort((a, b) => Temporal.ZonedDateTime.compare(a.start, b.start));
}

/** Include windows in progress, but skip instantaneous events that have already fired. */
export function nextScheduleOccurrences<T extends ScheduleOccurrence>(
	resolve: (date: Temporal.ZonedDateTime) => T | null,
	now: Temporal.ZonedDateTime,
	limit: number,
	before?: Temporal.ZonedDateTime,
) {
	const occurrences: T[] = [];
	let cursor = now;

	while (occurrences.length < limit) {
		let next = resolve(cursor);
		if (next && !next.end && next.start.equals(cursor)) {
			next = resolve(cursor.add({ nanoseconds: 1 }));
		}
		if (!next) {
			break;
		}

		// A clock change can repeat or overlap shows. Check both sides of the change
		// instead of jumping straight from one show's end to the next.
		const candidates =
			next.start.hoursInDay === 24 ? [next] : occurrencesForDay(resolve, next.start);
		const previous = cursor;
		for (const candidate of candidates) {
			const { start, end } = candidate;
			if (before && Temporal.ZonedDateTime.compare(start, before) >= 0) {
				return occurrences;
			}

			const until = end ?? start;
			if (Temporal.ZonedDateTime.compare(until, previous) <= 0) {
				continue;
			}

			occurrences.push({ ...candidate, active: end != null && isActive(start, end, now) });
			cursor = until;
			if (occurrences.length === limit) {
				return occurrences;
			}
		}

		if (cursor === previous) {
			break;
		}
	}

	return occurrences;
}

export interface ScheduleDefinition {
	readonly type: ScheduleTypes;
	readonly resolve: (now: Temporal.ZonedDateTime) => ScheduleOccurrence | null;
}

export const SCHEDULES: readonly ScheduleDefinition[] = [
	{ type: ScheduleType.DailyReset, resolve: dailyResetSchedule },
	{ type: ScheduleType.EyeOfEden, resolve: eyeOfEdenSchedule },
	{ type: ScheduleType.InternationalSpaceStation, resolve: internationalSpaceStationSchedule },
	{
		type: ScheduleType.TravellingSpirit,
		resolve: (now) => {
			const { start, visit, spirit } = travellingSpiritSchedule(now);
			return { start, end: spirit?.end, active: visit !== null, spiritId: spirit?.spiritId };
		},
	},
	{ type: ScheduleType.Dragon, resolve: dragonSchedule },
	{ type: ScheduleType.PollutedGeyser, resolve: pollutedGeyserSchedule },
	{ type: ScheduleType.Grandma, resolve: grandmaSchedule },
	{ type: ScheduleType.Turtle, resolve: turtleSchedule },
	{ type: ScheduleType.ShardEruption, resolve: shardEruptionSchedule },
	{ type: ScheduleType.DreamsSkater, resolve: dreamsSkaterSchedule },
	{ type: ScheduleType.AURORA, resolve: auroraSchedule },
	{ type: ScheduleType.Passage, resolve: passageSchedule },
	{ type: ScheduleType.AviarysFireworkFestival, resolve: aviarysFireworkFestivalSchedule },
	{ type: ScheduleType.NineColouredDeer, resolve: nineColouredDeerSchedule },
	{ type: ScheduleType.MeteorShower, resolve: meteorShowerSchedule },
	{ type: ScheduleType.NewYearFireworks, resolve: newYearFireworksSchedule },
	{ type: ScheduleType.NestingWorkshop, resolve: nestingWorkshopSchedule },
	{ type: ScheduleType.VaultEldersBlessing, resolve: vaultEldersBlessingSchedule },
	{ type: ScheduleType.ProjectorOfMemories, resolve: projectorOfMemoriesSchedule },
];
