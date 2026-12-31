import { deepEqual, equal, ok } from "node:assert/strict";
import { test } from "node:test";
import { isActive, skyDate } from "../source/dates.js";
import { RETURNING_DATES, TRAVELLING_DATES } from "../source/kingdom/seasons/index.js";
import {
	auroraSchedule,
	aviarysFireworkFestivalSchedule,
	currentNestingWorkshop,
	dailyResetSchedule,
	dragonSchedule,
	dreamsSkaterSchedule,
	eyeOfEdenSchedule,
	grandmaSchedule,
	internationalSpaceStationDates,
	internationalSpaceStationSchedule,
	isInternationalSpaceStationDate,
	meteorShowerSchedule,
	nestingWorkshopSchedule,
	NEW_YEAR_FIREWORKS_PERIODS,
	newYearFireworksSchedule,
	nextDailyReset,
	nextEyeOfEden,
	nextNestingWorkshop,
	nextPassage,
	nextScheduleOccurrences,
	nineColouredDeerSchedule,
	occurrencesForDay,
	passageSchedule,
	pollutedGeyserSchedule,
	projectorOfMemoriesSchedule,
	returningSpiritsSchedule,
	SCHEDULES as SCHEDULE_DEFINITIONS,
	ScheduleType,
	shardEruptionSchedule,
	travellingSpiritSchedule,
	turtleSchedule,
	vaultEldersBlessingSchedule,
} from "../source/schedule.js";
import type { ReturningSpiritVisit } from "../source/types/index.js";

const zoned = (isoWithOffset: string) => Temporal.ZonedDateTime.from(isoWithOffset);

function isSameReturningVisit(actual: ReturningSpiritVisit, expected: ReturningSpiritVisit) {
	return (
		Temporal.ZonedDateTime.compare(actual.start, expected.start) === 0 &&
		Temporal.ZonedDateTime.compare(actual.end, expected.end) === 0 &&
		actual.type === expected.type &&
		actual.spiritIds.join() === expected.spiritIds.join()
	);
}

test("A confirmed future travelling spirit never displaces the current visitor.", () => {
	const visits = [...TRAVELLING_DATES.values()];
	for (const [index, visit] of visits.entries()) {
		equal(travellingSpiritSchedule(visit.start).visit, visit);
		equal(travellingSpiritSchedule(visit.end.subtract({ nanoseconds: 1 })).visit, visit);
		equal(travellingSpiritSchedule(visit.end).spirit, visits[index + 1] ?? null);
	}
});

test("Upcoming travelling spirits are listed once each, followed by one estimated arrival.", () => {
	const schedule = SCHEDULE_DEFINITIONS.find(({ type }) => type === ScheduleType.TravellingSpirit);
	ok(schedule);
	const [first, second] = TRAVELLING_DATES.last(2);
	ok(first && second);
	const now = first.start.subtract({ minutes: 1 });
	const visits = nextScheduleOccurrences(schedule.resolve, now, 4);
	deepEqual(
		visits.map(({ start }) => start.toString()),
		[first.start, second.start, second.start.add({ weeks: 2 })].map((date) => date.toString()),
	);
	equal(visits[0]?.end, first.end);
	equal(visits[1]?.end, second.end);
	equal(visits[2]?.end, undefined);
	equal(visits[2]?.spiritId, undefined);
});

test("Returning spirits schedule returns every visit that has not ended.", () => {
	const firstVisit = RETURNING_DATES.first();
	ok(firstVisit);
	let latestEnd = firstVisit.end;

	for (const visit of RETURNING_DATES.values()) {
		for (const date of [
			visit.start.subtract({ nanoseconds: 1 }),
			visit.start,
			visit.end.subtract({ nanoseconds: 1 }),
			visit.end,
		]) {
			const schedule = returningSpiritsSchedule(date);

			const notEnded = RETURNING_DATES.filter(
				({ end }) => Temporal.ZonedDateTime.compare(date, end) < 0,
			);

			equal(schedule.length, notEnded.size);
			let index = 0;

			for (const expected of notEnded.values()) {
				const entry = schedule[index]!;
				ok(isSameReturningVisit(entry, expected));
				equal(entry.active, isActive(expected.start, expected.end, date));
				index++;
			}
		}

		if (Temporal.ZonedDateTime.compare(visit.end, latestEnd) > 0) {
			latestEnd = visit.end;
		}
	}

	deepEqual(returningSpiritsSchedule(latestEnd), []);
});

test("International Space Station dates follow the historical rotations.", async (t) => {
	const cases = [
		{
			label: "before the Secret Area's introduction",
			input: skyDate(2019, 8, 1),
			expected: [],
		},
		{
			label: "during the Secret Area's introduction month",
			input: skyDate(2019, 9, 1),
			expected: ["2019-09-27"],
		},
		{
			label: "during the original rotation",
			input: skyDate(2023, 5, 1),
			expected: ["2023-05-06", "2023-05-13", "2023-05-20", "2023-05-27"],
		},
		{
			label: "from June 2023 onwards",
			input: skyDate(2023, 6, 1),
			expected: ["2023-06-06", "2023-06-14", "2023-06-22", "2023-06-30"],
		},
		{
			label: "when the 30th is outside the month",
			input: skyDate(2024, 2, 1),
			expected: ["2024-02-06", "2024-02-14", "2024-02-22"],
		},
	] as const;

	for (const { label, input, expected } of cases) {
		await t.test(label, () => {
			deepEqual(
				internationalSpaceStationDates(input).map((date) => date.toPlainDate().toString()),
				expected,
			);
		});
	}
});

test("International Space Station dates are recognised across historical boundaries.", () => {
	equal(isInternationalSpaceStationDate(skyDate(2019, 9, 20)), false);
	equal(isInternationalSpaceStationDate(skyDate(2019, 9, 27)), true);
	equal(isInternationalSpaceStationDate(skyDate(2023, 5, 13)), true);
	equal(isInternationalSpaceStationDate(skyDate(2023, 5, 14)), false);
	equal(isInternationalSpaceStationDate(skyDate(2023, 6, 13)), false);
	equal(isInternationalSpaceStationDate(skyDate(2023, 6, 14)), true);
});

const SCHEDULES = [
	{
		name: "Polluted geyser",
		schedule: pollutedGeyserSchedule,
		cases: [
			{
				label: "available from Days of Nature 2021",
				input: skyDate(2021, 4, 19),
				start: "2021-04-19T00:05:00-07:00[America/Los_Angeles]",
				end: "2021-04-19T00:15:00-07:00[America/Los_Angeles]",
				active: false,
			},
			{
				label: "active on a normal day",
				input: skyDate(2025, 6, 15, 10, 8),
				start: "2025-06-15T10:05:00-07:00[America/Los_Angeles]",
				end: "2025-06-15T10:15:00-07:00[America/Los_Angeles]",
				active: true,
			},
			{
				label: "upcoming from an odd hour",
				input: skyDate(2025, 6, 15, 11, 30),
				start: "2025-06-15T12:05:00-07:00[America/Los_Angeles]",
				end: "2025-06-15T12:15:00-07:00[America/Los_Angeles]",
				active: false,
			},
			{
				label: "skips the spring forward gap",
				input: skyDate(2025, 3, 9, 1, 30),
				start: "2025-03-09T04:05:00-07:00[America/Los_Angeles]",
				end: "2025-03-09T04:15:00-07:00[America/Los_Angeles]",
				active: false,
			},
			{
				label: "keeps wall-clock time across the fall back",
				input: skyDate(2025, 11, 2, 0, 30),
				start: "2025-11-02T02:05:00-08:00[America/Los_Angeles]",
				end: "2025-11-02T02:15:00-08:00[America/Los_Angeles]",
				active: false,
			},
		],
	},
	{
		name: "Grandma",
		schedule: grandmaSchedule,
		cases: [
			{
				label: "available from its release",
				input: skyDate(2021, 11, 18, 12, 33, 3),
				start: "2021-11-18T12:35:00-08:00[America/Los_Angeles]",
				end: "2021-11-18T12:45:00-08:00[America/Los_Angeles]",
				active: false,
			},
			{
				label: "active on a normal day",
				input: skyDate(2025, 6, 15, 10, 40),
				start: "2025-06-15T10:35:00-07:00[America/Los_Angeles]",
				end: "2025-06-15T10:45:00-07:00[America/Los_Angeles]",
				active: true,
			},
			{
				label: "upcoming from an odd hour",
				input: skyDate(2025, 6, 15, 11, 30),
				start: "2025-06-15T12:35:00-07:00[America/Los_Angeles]",
				end: "2025-06-15T12:45:00-07:00[America/Los_Angeles]",
				active: false,
			},
			{
				label: "skips the spring forward gap",
				input: skyDate(2025, 3, 9, 1, 50),
				start: "2025-03-09T04:35:00-07:00[America/Los_Angeles]",
				end: "2025-03-09T04:45:00-07:00[America/Los_Angeles]",
				active: false,
			},
			{
				label: "keeps wall-clock time across the fall back",
				input: skyDate(2025, 11, 2, 0, 50),
				start: "2025-11-02T02:35:00-08:00[America/Los_Angeles]",
				end: "2025-11-02T02:45:00-08:00[America/Los_Angeles]",
				active: false,
			},
		],
	},
	{
		name: "Turtle",
		schedule: turtleSchedule,
		cases: [
			{
				label: "available from Days of Nature 2022",
				input: skyDate(2022, 4, 18),
				start: "2022-04-18T00:50:00-07:00[America/Los_Angeles]",
				end: "2022-04-18T01:00:00-07:00[America/Los_Angeles]",
				active: false,
			},
			{
				label: "active on a normal day",
				input: skyDate(2025, 6, 15, 10, 52),
				start: "2025-06-15T10:50:00-07:00[America/Los_Angeles]",
				end: "2025-06-15T11:00:00-07:00[America/Los_Angeles]",
				active: true,
			},
			{
				label: "upcoming from an odd hour",
				input: skyDate(2025, 6, 15, 11, 30),
				start: "2025-06-15T12:50:00-07:00[America/Los_Angeles]",
				end: "2025-06-15T13:00:00-07:00[America/Los_Angeles]",
				active: false,
			},
			{
				label: "skips the spring forward gap",
				input: skyDate(2025, 3, 9, 1, 10),
				start: "2025-03-09T04:50:00-07:00[America/Los_Angeles]",
				end: "2025-03-09T05:00:00-07:00[America/Los_Angeles]",
				active: false,
			},
			{
				label: "keeps wall-clock time across the fall back",
				input: zoned("2025-11-02T01:10:00-07:00[America/Los_Angeles]"),
				start: "2025-11-02T02:50:00-08:00[America/Los_Angeles]",
				end: "2025-11-02T03:00:00-08:00[America/Los_Angeles]",
				active: false,
			},
		],
	},
	{
		name: "AURORA",
		schedule: auroraSchedule,
		cases: [
			{
				label: "is available from the announced concert debut",
				input: skyDate(2022, 12, 8, 20, 30),
				start: "2022-12-08T20:40:00-08:00[America/Los_Angeles]",
				end: "2022-12-08T21:28:00-08:00[America/Los_Angeles]",
				active: false,
			},
			{
				label: "is active during the debut concert",
				input: skyDate(2022, 12, 8, 20, 50),
				start: "2022-12-08T20:40:00-08:00[America/Los_Angeles]",
				end: "2022-12-08T21:28:00-08:00[America/Los_Angeles]",
				active: true,
			},
			{
				label: "uses the first four-hour slot after the debut",
				input: skyDate(2022, 12, 8, 21, 28),
				start: "2022-12-09T00:10:00-08:00[America/Los_Angeles]",
				end: "2022-12-09T00:58:00-08:00[America/Los_Angeles]",
				active: false,
			},
			{
				label: "uses the original four-hour rotation",
				input: skyDate(2024, 11, 20, 14),
				start: "2024-11-20T16:10:00-08:00[America/Los_Angeles]",
				end: "2024-11-20T16:58:00-08:00[America/Los_Angeles]",
				active: false,
			},
			{
				label: "uses the observed two-hour rotation before 0.27.6",
				input: skyDate(2024, 11, 21, 14),
				start: "2024-11-21T14:10:00-08:00[America/Los_Angeles]",
				end: "2024-11-21T14:58:00-08:00[America/Los_Angeles]",
				active: false,
			},
			{
				label: "active on a normal day",
				input: skyDate(2025, 6, 15, 10, 20),
				start: "2025-06-15T10:10:00-07:00[America/Los_Angeles]",
				end: "2025-06-15T10:58:00-07:00[America/Los_Angeles]",
				active: true,
			},
			{
				label: "upcoming from an odd hour",
				input: skyDate(2025, 6, 15, 11, 30),
				start: "2025-06-15T12:10:00-07:00[America/Los_Angeles]",
				end: "2025-06-15T12:58:00-07:00[America/Los_Angeles]",
				active: false,
			},
			{
				label: "skips the spring forward gap",
				input: skyDate(2025, 3, 9, 1, 30),
				start: "2025-03-09T04:10:00-07:00[America/Los_Angeles]",
				end: "2025-03-09T04:58:00-07:00[America/Los_Angeles]",
				active: false,
			},
			{
				label: "keeps wall-clock time across the fall back",
				input: zoned("2025-11-02T01:30:00-07:00[America/Los_Angeles]"),
				start: "2025-11-02T02:10:00-08:00[America/Los_Angeles]",
				end: "2025-11-02T02:58:00-08:00[America/Los_Angeles]",
				active: false,
			},
		],
	},
	{
		name: "Nine-coloured deer",
		schedule: nineColouredDeerSchedule,
		cases: [
			{
				label: "active from the season's last quest",
				input: skyDate(2024, 3, 11),
				start: "2024-03-11T00:00:00-07:00[America/Los_Angeles]",
				end: "2024-03-11T00:20:00-07:00[America/Los_Angeles]",
				active: true,
			},
			{
				label: "active on a normal day",
				input: skyDate(2025, 6, 15, 10, 35),
				start: "2025-06-15T10:30:00-07:00[America/Los_Angeles]",
				end: "2025-06-15T10:50:00-07:00[America/Los_Angeles]",
				active: true,
			},
			{
				label: "skips the spring forward gap",
				input: skyDate(2025, 3, 9, 1, 55),
				start: "2025-03-09T03:00:00-07:00[America/Los_Angeles]",
				end: "2025-03-09T03:20:00-07:00[America/Los_Angeles]",
				active: false,
			},
			{
				label: "keeps the later offset during the repeated fall-back hour",
				input: zoned("2025-11-02T01:30:00-08:00[America/Los_Angeles]"),
				start: "2025-11-02T01:30:00-08:00[America/Los_Angeles]",
				end: "2025-11-02T01:50:00-08:00[America/Los_Angeles]",
				active: true,
			},
		],
	},
	{
		name: "Vault elder's blessing",
		schedule: vaultEldersBlessingSchedule,
		cases: [
			{
				label: "available from its introduction",
				input: skyDate(2025, 8, 28, 12, 10),
				start: "2025-08-28T12:20:00-07:00[America/Los_Angeles]",
				end: "2025-08-28T12:21:00-07:00[America/Los_Angeles]",
				active: false,
			},
			{
				label: "active on a normal day",
				input: skyDate(2025, 9, 15, 10, 20),
				start: "2025-09-15T10:20:00-07:00[America/Los_Angeles]",
				end: "2025-09-15T10:21:00-07:00[America/Los_Angeles]",
				active: true,
			},
			{
				label: "skips the spring forward gap",
				input: skyDate(2026, 3, 8, 1, 50),
				start: "2026-03-08T03:00:00-07:00[America/Los_Angeles]",
				end: "2026-03-08T03:01:00-07:00[America/Los_Angeles]",
				active: false,
			},
			{
				label: "keeps wall-clock time across the fall back",
				input: skyDate(2025, 11, 2, 0, 50),
				start: "2025-11-02T01:00:00-07:00[America/Los_Angeles]",
				end: "2025-11-02T01:01:00-07:00[America/Los_Angeles]",
				active: false,
			},
		],
	},
	{
		name: "Projector of memories",
		schedule: projectorOfMemoriesSchedule,
		cases: [
			{
				label: "active from its introduction",
				input: skyDate(2025, 9, 6),
				start: "2025-09-06T00:00:00-07:00[America/Los_Angeles]",
				end: "2025-09-06T01:18:00-07:00[America/Los_Angeles]",
				active: true,
			},
			{
				label: "active on a normal day",
				input: skyDate(2025, 9, 15, 10, 0),
				start: "2025-09-15T09:20:00-07:00[America/Los_Angeles]",
				end: "2025-09-15T10:38:00-07:00[America/Los_Angeles]",
				active: true,
			},
			{
				label: "active mid-cycle on a normal day",
				input: skyDate(2025, 9, 15, 13, 20),
				start: "2025-09-15T13:20:00-07:00[America/Los_Angeles]",
				end: "2025-09-15T14:38:00-07:00[America/Los_Angeles]",
				active: true,
			},
			{
				label: "active at the boundary after the spring forward",
				input: skyDate(2026, 3, 8, 4, 0),
				start: "2026-03-08T04:00:00-07:00[America/Los_Angeles]",
				end: "2026-03-08T05:18:00-07:00[America/Los_Angeles]",
				active: true,
			},
			{
				label: "keeps wall-clock time in the fall-back afternoon",
				input: skyDate(2025, 11, 2, 15, 0),
				start: "2025-11-02T14:40:00-08:00[America/Los_Angeles]",
				end: "2025-11-02T15:58:00-08:00[America/Los_Angeles]",
				active: true,
			},
		],
	},
	{
		name: "Dreams skater",
		schedule: dreamsSkaterSchedule,
		cases: [
			{
				label: "from its introduction points at the first recurring Friday",
				input: skyDate(2022, 12, 19),
				start: "2022-12-23T01:00:00-08:00[America/Los_Angeles]",
				end: "2022-12-23T01:15:00-08:00[America/Los_Angeles]",
				active: false,
			},
			{
				label: "on a weekday points at the next Friday",
				input: skyDate(2025, 6, 11, 12, 0),
				start: "2025-06-13T01:00:00-07:00[America/Los_Angeles]",
				end: "2025-06-13T01:15:00-07:00[America/Los_Angeles]",
				active: false,
			},
			{
				label: "active on a weekend",
				input: skyDate(2025, 6, 13, 13, 10),
				start: "2025-06-13T13:00:00-07:00[America/Los_Angeles]",
				end: "2025-06-13T13:15:00-07:00[America/Los_Angeles]",
				active: true,
			},
			{
				label: "wraps Sunday's last event to the next Friday",
				input: skyDate(2025, 6, 15, 23, 30),
				start: "2025-06-20T01:00:00-07:00[America/Los_Angeles]",
				end: "2025-06-20T01:15:00-07:00[America/Los_Angeles]",
				active: false,
			},
			{
				label: "skips the spring forward gap",
				input: skyDate(2025, 3, 9, 1, 30),
				start: "2025-03-09T03:00:00-07:00[America/Los_Angeles]",
				end: "2025-03-09T03:15:00-07:00[America/Los_Angeles]",
				active: false,
			},
			{
				label: "keeps wall-clock time across the fall back",
				input: skyDate(2025, 11, 2, 0, 10),
				start: "2025-11-02T01:00:00-07:00[America/Los_Angeles]",
				end: "2025-11-02T01:15:00-07:00[America/Los_Angeles]",
				active: false,
			},
		],
	},
	{
		name: "Aviary's firework festival",
		schedule: aviarysFireworkFestivalSchedule,
		cases: [
			{
				label: "upcoming while entry is open for the finale's first show",
				input: skyDate(2023, 12, 12),
				start: "2023-12-12T00:10:00-08:00[America/Los_Angeles]",
				end: "2023-12-12T00:20:00-08:00[America/Los_Angeles]",
				active: false,
			},
			{
				label: "rolls into the next day during the finale",
				input: skyDate(2023, 12, 14, 22),
				start: "2023-12-15T00:10:00-08:00[America/Los_Angeles]",
				end: "2023-12-15T00:20:00-08:00[America/Los_Angeles]",
				active: false,
			},
			{
				label: "active on the finale's last show",
				input: skyDate(2023, 12, 17, 20, 15),
				start: "2023-12-17T20:10:00-08:00[America/Los_Angeles]",
				end: "2023-12-17T20:20:00-08:00[America/Los_Angeles]",
				active: true,
			},
			{
				label: "waits for New Year once the finale is over",
				input: skyDate(2023, 12, 17, 20, 20),
				start: "2023-12-31T02:10:00-08:00[America/Los_Angeles]",
				end: "2023-12-31T02:20:00-08:00[America/Los_Angeles]",
				active: false,
			},
			{
				label: "skips a day that is not the first of the month",
				input: skyDate(2024, 1, 2),
				start: "2024-02-01T00:10:00-08:00[America/Los_Angeles]",
				end: "2024-02-01T00:20:00-08:00[America/Los_Angeles]",
				active: false,
			},
			{
				label: "leaves the first of the month once its last show is over",
				input: skyDate(2025, 6, 1, 20, 20),
				start: "2025-07-01T00:10:00-07:00[America/Los_Angeles]",
				end: "2025-07-01T00:20:00-07:00[America/Los_Angeles]",
				active: false,
			},
			{
				label: "active on the first of the month",
				input: skyDate(2025, 6, 1, 12, 10),
				start: "2025-06-01T12:10:00-07:00[America/Los_Angeles]",
				end: "2025-06-01T12:20:00-07:00[America/Los_Angeles]",
				active: true,
			},
			{
				label: "upcoming on the first of the month",
				input: skyDate(2025, 6, 1, 9),
				start: "2025-06-01T12:10:00-07:00[America/Los_Angeles]",
				end: "2025-06-01T12:20:00-07:00[America/Los_Angeles]",
				active: false,
			},
			{
				label: "active on a fall-back first of the month",
				input: skyDate(2026, 11, 1, 0, 15),
				start: "2026-11-01T00:10:00-07:00[America/Los_Angeles]",
				end: "2026-11-01T00:20:00-07:00[America/Los_Angeles]",
				active: true,
			},
			{
				label: "waits for New Year's Eve after the first of December",
				input: skyDate(2026, 12, 1, 20, 20),
				start: "2026-12-31T02:10:00-08:00[America/Los_Angeles]",
				end: "2026-12-31T02:20:00-08:00[America/Los_Angeles]",
				active: false,
			},
			{
				label: "upcoming before New Year's first show",
				input: skyDate(2026, 12, 31),
				start: "2026-12-31T02:10:00-08:00[America/Los_Angeles]",
				end: "2026-12-31T02:20:00-08:00[America/Los_Angeles]",
				active: false,
			},
			{
				label: "active during an hourly show on New Year's Eve",
				input: skyDate(2026, 12, 31, 5, 19, 59),
				start: "2026-12-31T05:10:00-08:00[America/Los_Angeles]",
				end: "2026-12-31T05:20:00-08:00[America/Los_Angeles]",
				active: true,
			},
			{
				label: "upcoming an hour later on New Year's Eve",
				input: skyDate(2026, 12, 31, 5, 20),
				start: "2026-12-31T06:10:00-08:00[America/Los_Angeles]",
				end: "2026-12-31T06:20:00-08:00[America/Los_Angeles]",
				active: false,
			},
			{
				label: "rolls into New Year's Day",
				input: skyDate(2026, 12, 31, 23, 30),
				start: "2027-01-01T00:10:00-08:00[America/Los_Angeles]",
				end: "2027-01-01T00:20:00-08:00[America/Los_Angeles]",
				active: false,
			},
			{
				label: "active during New Year's last hourly show",
				input: skyDate(2027, 1, 1, 3, 15),
				start: "2027-01-01T03:10:00-08:00[America/Los_Angeles]",
				end: "2027-01-01T03:20:00-08:00[America/Los_Angeles]",
				active: true,
			},
			{
				label: "returns to every four hours after New Year's last hourly show",
				input: skyDate(2027, 1, 1, 4, 30),
				start: "2027-01-01T08:10:00-08:00[America/Los_Angeles]",
				end: "2027-01-01T08:20:00-08:00[America/Los_Angeles]",
				active: false,
			},
		],
	},
	{
		name: "International Space Station",
		schedule: internationalSpaceStationSchedule,
		cases: [
			{
				label: "from the Secret Area's introduction",
				input: skyDate(2019, 9, 22),
				start: "2019-09-27T00:00:00-07:00[America/Los_Angeles]",
				end: "2019-09-28T00:00:00-07:00[America/Los_Angeles]",
				active: false,
			},
			{
				label: "uses the original rotation before June 2023",
				input: skyDate(2023, 5, 20, 12, 0),
				start: "2023-05-20T00:00:00-07:00[America/Los_Angeles]",
				end: "2023-05-21T00:00:00-07:00[America/Los_Angeles]",
				active: true,
			},
			{
				label: "uses the current rotation from June 2023",
				input: skyDate(2023, 6, 20, 12, 0),
				start: "2023-06-22T00:00:00-07:00[America/Los_Angeles]",
				end: "2023-06-23T00:00:00-07:00[America/Los_Angeles]",
				active: false,
			},
			{
				label: "skips the invalid 30th in a non-leap February",
				input: skyDate(2025, 2, 23, 12, 0),
				start: "2025-03-06T00:00:00-08:00[America/Los_Angeles]",
				end: "2025-03-07T00:00:00-08:00[America/Los_Angeles]",
				active: false,
			},
			{
				label: "skips the invalid 30th in a leap February",
				input: skyDate(2024, 2, 23, 12, 0),
				start: "2024-03-06T00:00:00-08:00[America/Los_Angeles]",
				end: "2024-03-07T00:00:00-08:00[America/Los_Angeles]",
				active: false,
			},
			{
				label: "upcoming on a normal day",
				input: skyDate(2025, 6, 10, 12, 0),
				start: "2025-06-14T00:00:00-07:00[America/Los_Angeles]",
				end: "2025-06-15T00:00:00-07:00[America/Los_Angeles]",
				active: false,
			},
			{
				label: "active on a normal day",
				input: skyDate(2025, 6, 14, 12, 0),
				start: "2025-06-14T00:00:00-07:00[America/Los_Angeles]",
				end: "2025-06-15T00:00:00-07:00[America/Los_Angeles]",
				active: true,
			},
			{
				label: "targets a standard-time date across the fall back",
				input: skyDate(2025, 11, 1, 12, 0),
				start: "2025-11-06T00:00:00-08:00[America/Los_Angeles]",
				end: "2025-11-07T00:00:00-08:00[America/Los_Angeles]",
				active: false,
			},
		],
	},
	{
		name: "New Year fireworks",
		schedule: newYearFireworksSchedule,
		cases: [
			{
				label: "upcoming before the first show",
				input: skyDate(2026, 12, 5),
				start: "2026-12-31T02:00:00-08:00[America/Los_Angeles]",
				end: "2026-12-31T02:04:00-08:00[America/Los_Angeles]",
				active: false,
			},
			{
				label: "active during a show",
				input: skyDate(2026, 12, 31, 2, 3),
				start: "2026-12-31T02:00:00-08:00[America/Los_Angeles]",
				end: "2026-12-31T02:04:00-08:00[America/Los_Angeles]",
				active: true,
			},
			{
				label: "upcoming between shows",
				input: skyDate(2026, 12, 31, 2, 4),
				start: "2026-12-31T03:00:00-08:00[America/Los_Angeles]",
				end: "2026-12-31T03:04:00-08:00[America/Los_Angeles]",
				active: false,
			},
			{
				label: "active during the last show",
				input: skyDate(2027, 1, 1, 3, 2),
				start: "2027-01-01T03:00:00-08:00[America/Los_Angeles]",
				end: "2027-01-01T03:04:00-08:00[America/Los_Angeles]",
				active: true,
			},
			{
				label: "skip the 04:00 show announced for Howland Island",
				input: skyDate(2022, 1, 1, 3, 4),
				start: "2022-12-31T02:00:00-08:00[America/Los_Angeles]",
				end: "2022-12-31T02:04:00-08:00[America/Los_Angeles]",
				active: false,
			},
			{
				label: "start at 03:00 before Kiribati counted as the earliest new year",
				input: skyDate(2021, 6, 1),
				start: "2021-12-31T03:00:00-08:00[America/Los_Angeles]",
				end: "2021-12-31T03:04:00-08:00[America/Los_Angeles]",
				active: false,
			},
		],
	},
] as const;

for (const { name, schedule, cases } of SCHEDULES) {
	for (const { label, input, start, end, active } of cases) {
		test(`${name} ${label}.`, () => {
			const result = schedule(input);
			ok(result);
			equal(result.start.toString(), start);
			equal(result.end.toString(), end);
			equal(result.active, active);
		});
	}
}

test("Dragon visits follow the Days of Fortune rotation for each Sky day.", () => {
	for (const [first, days, visitsPerDay, duration] of [
		[skyDate(2021, 2, 8), 3, 8, 8],
		[skyDate(2021, 2, 11), 2, 48, 8],
		[skyDate(2021, 2, 13), 15, 8, 8],
		[skyDate(2021, 2, 28), 2, 48, 8],
		[skyDate(2022, 1, 24), 7, 12, 8],
		[skyDate(2022, 1, 31, 0, 4), 7, 24, 8],
		[skyDate(2023, 1, 20, 0, 4), 7, 24, 8],
		[skyDate(2023, 1, 27), 7, 12, 8],
		[skyDate(2024, 1, 29), 17, 24, 10],
	] as const) {
		for (let day = 0; day < days; day++) {
			const firstVisit = first.add({ days: day });
			const visits = occurrencesForDay(dragonSchedule, firstVisit);
			equal(visits.length, visitsPerDay, firstVisit.toPlainDate().toString());
			for (const [index, visit] of visits.entries()) {
				const start = firstVisit.add({ minutes: (index * 1440) / visitsPerDay });
				ok(visit.start.equals(start), start.toString());
				ok(visit.end.equals(start.add({ minutes: duration })), start.toString());
			}
		}
	}
});

test("Dragon visits are absent outside timed editions of Days of Fortune.", () => {
	for (const day of [
		skyDate(2020, 1, 24),
		skyDate(2021, 2, 7),
		skyDate(2021, 3, 2),
		skyDate(2022, 1, 23),
		skyDate(2022, 2, 7),
		skyDate(2023, 1, 19),
		skyDate(2023, 2, 3),
		skyDate(2024, 1, 28),
		skyDate(2024, 2, 15),
		skyDate(2025, 1, 27),
		skyDate(2026, 2, 13),
	]) {
		deepEqual(occurrencesForDay(dragonSchedule, day), [], day.toPlainDate().toString());
	}
});

test("Dragon notifications can target the first visit and stop after the final visit.", () => {
	const schedule = SCHEDULE_DEFINITIONS.find(({ type }) => type === ScheduleType.Dragon);
	ok(schedule);
	const first = skyDate(2024, 1, 29);
	const upcoming = schedule.resolve(first.subtract({ minutes: 10 }));
	ok(upcoming);
	ok(upcoming.start.equals(first));
	equal(upcoming.active, false);
	equal(schedule.resolve(first)?.active, true);
	equal(schedule.resolve(skyDate(2024, 2, 14, 23, 9, 59))?.active, true);
	equal(schedule.resolve(skyDate(2024, 2, 14, 23, 10)), null);
});

test("Polluted geyser schedule is unavailable before Days of Nature 2021.", () => {
	equal(pollutedGeyserSchedule(skyDate(2017, 12, 19)), null);
	equal(pollutedGeyserSchedule(skyDate(2021, 4, 18, 23, 59, 59)), null);
});

test("Grandma schedule is unavailable before its release.", () => {
	equal(grandmaSchedule(skyDate(2017, 12, 19)), null);
	equal(grandmaSchedule(skyDate(2021, 11, 18, 12, 33, 2)), null);
});

test("Nine-coloured deer schedule is unavailable before the season's last quest.", () => {
	equal(nineColouredDeerSchedule(skyDate(2017, 12, 19)), null);
	equal(nineColouredDeerSchedule(skyDate(2024, 3, 10, 23, 59, 59)), null);
});

test("Turtle schedule is unavailable before Days of Nature 2022.", () => {
	equal(turtleSchedule(skyDate(2017, 12, 19)), null);
	equal(turtleSchedule(skyDate(2022, 4, 17, 23, 59, 59)), null);
});

test("Aviary's firework festival schedule is unavailable before the finale.", () => {
	equal(aviarysFireworkFestivalSchedule(skyDate(2017, 12, 19)), null);
	equal(aviarysFireworkFestivalSchedule(skyDate(2023, 12, 1)), null);
	equal(aviarysFireworkFestivalSchedule(skyDate(2023, 12, 11, 23, 59, 59)), null);
});

test("AURORA concert schedule is unavailable before its debut.", () => {
	equal(auroraSchedule(skyDate(2017, 12, 19)), null);
	equal(auroraSchedule(skyDate(2022, 12, 8, 20, 29, 59)), null);
});

test("International Space Station schedule is unavailable before the Secret Area's introduction.", () => {
	equal(internationalSpaceStationSchedule(skyDate(2017, 12, 19)), null);
	equal(internationalSpaceStationSchedule(skyDate(2019, 9, 21, 23, 59, 59)), null);
});

test("Dreams skater schedule is unavailable before its introduction.", () => {
	equal(dreamsSkaterSchedule(skyDate(2017, 12, 19)), null);
	equal(dreamsSkaterSchedule(skyDate(2022, 12, 18, 23, 59, 59)), null);
});

test("Vault elder's blessing schedule is unavailable before its introduction.", () => {
	equal(vaultEldersBlessingSchedule(skyDate(2017, 12, 19)), null);
	equal(vaultEldersBlessingSchedule(skyDate(2025, 8, 28, 12, 9, 59)), null);
});

test("Projector of memories schedule is unavailable before its introduction.", () => {
	equal(projectorOfMemoriesSchedule(skyDate(2017, 12, 19)), null);
	equal(projectorOfMemoriesSchedule(skyDate(2025, 9, 5, 23, 59, 59)), null);
});

test("Shard eruption schedule finds an active eruption on the requested date.", () => {
	const result = shardEruptionSchedule(skyDate(2025, 3, 11, 10));
	ok(result);
	equal(result.start.toString(), "2025-03-11T09:38:40.8-07:00[America/Los_Angeles]");
	equal(result.end.toString(), "2025-03-11T13:30:00-07:00[America/Los_Angeles]");
	equal(result.active, true);
});

test("Shard eruption schedule searches forward from a requested day with no eruption.", () => {
	const result = shardEruptionSchedule(skyDate(2025, 3, 8, 12));
	ok(result);
	equal(result.start.toString(), "2025-03-09T08:28:40.8-07:00[America/Los_Angeles]");
	equal(result.end.toString(), "2025-03-09T12:20:00-07:00[America/Los_Angeles]");
	equal(result.active, false);
});

test("Shard eruption schedule traverses Sky calendar days across spring forward.", () => {
	const input = skyDate(2025, 3, 8, 23, 30).withTimeZone("UTC");
	const result = shardEruptionSchedule(input);
	ok(result);
	equal(result.start.toString(), "2025-03-09T08:28:40.8-07:00[America/Los_Angeles]");
	equal(result.end.toString(), "2025-03-09T12:20:00-07:00[America/Los_Angeles]");
	equal(result.active, false);
});

test("Shard eruption schedule includes an eruption from the previous Sky day after reset.", () => {
	const result = shardEruptionSchedule(skyDate(2022, 7, 15, 0, 30));
	equal(result.start.toString(), "2022-07-14T23:28:40-07:00[America/Los_Angeles]");
	equal(result.end.toString(), "2022-07-15T01:05:00-07:00[America/Los_Angeles]");
	equal(result.active, true);
});

test("Shard eruption schedule moves to the current Sky day after an overnight eruption ends.", () => {
	const result = shardEruptionSchedule(skyDate(2022, 7, 15, 1, 10));
	equal(result.start.toString(), "2022-07-15T01:14:40-07:00[America/Los_Angeles]");
	equal(result.end.toString(), "2022-07-15T02:06:00-07:00[America/Los_Angeles]");
	equal(result.active, false);
});

test("Shard eruption schedule does not search before the first eruption date.", () => {
	const result = shardEruptionSchedule(skyDate(2022, 7, 11));
	equal(result.start.toString(), "2022-07-11T01:30:00-07:00[America/Los_Angeles]");
	equal(result.active, false);
});

test("Shard eruption schedule moves from Season of Shattering to scheduled shard eruptions.", () => {
	const result = shardEruptionSchedule(skyDate(2022, 9, 30, 23, 50));
	equal(result.start.toString(), "2022-10-01T07:48:40.8-07:00[America/Los_Angeles]");
	equal(result.end.toString(), "2022-10-01T11:40:00-07:00[America/Los_Angeles]");
	equal(result.active, false);
});

const NEXT_SCHEDULES = [
	{
		name: "Next daily reset",
		schedule: nextDailyReset,
		cases: [
			{
				label: "on a normal day",
				input: skyDate(2025, 6, 15, 10, 0),
				expected: "2025-06-16T00:00:00-07:00[America/Los_Angeles]",
			},
			{
				label: "into the spring forward day",
				input: skyDate(2025, 3, 8, 12, 0),
				expected: "2025-03-09T00:00:00-08:00[America/Los_Angeles]",
			},
			{
				label: "into the fall back day",
				input: skyDate(2025, 11, 1, 12, 0),
				expected: "2025-11-02T00:00:00-07:00[America/Los_Angeles]",
			},
		],
	},
	{
		name: "Next Eye of Eden",
		schedule: nextEyeOfEden,
		cases: [
			{
				label: "on a normal week",
				input: skyDate(2025, 6, 11, 10, 0),
				expected: "2025-06-15T00:00:00-07:00[America/Los_Angeles]",
			},
			{
				label: "into the spring forward week",
				input: skyDate(2025, 3, 5, 10, 0),
				expected: "2025-03-09T00:00:00-08:00[America/Los_Angeles]",
			},
		],
	},
	{
		name: "Next passage",
		schedule: nextPassage,
		cases: [
			{
				label: "reaches the Season of Passage's second quest from the moment before it",
				input: skyDate(2023, 4, 30, 23, 59, 59),
				expected: "2023-05-01T00:00:00-07:00[America/Los_Angeles]",
			},
			{
				label: "from the Season of Passage's second quest",
				input: skyDate(2023, 5, 1),
				expected: "2023-05-01T00:15:00-07:00[America/Los_Angeles]",
			},
			{
				label: "on a normal day",
				input: skyDate(2025, 6, 15, 10, 7),
				expected: "2025-06-15T10:15:00-07:00[America/Los_Angeles]",
			},
			{
				label: "across the spring forward gap",
				input: skyDate(2025, 3, 9, 1, 50),
				expected: "2025-03-09T03:00:00-07:00[America/Los_Angeles]",
			},
			{
				label: "into the repeated fall-back hour",
				input: skyDate(2025, 11, 2, 0, 50),
				expected: "2025-11-02T01:00:00-07:00[America/Los_Angeles]",
			},
		],
	},
] as const;

for (const { name, schedule, cases } of NEXT_SCHEDULES) {
	for (const { label, input, expected } of cases) {
		test(`${name} ${label}.`, () => {
			const result = schedule(input);
			ok(result);
			equal(result.toString(), expected);
		});
	}
}

test("Next passage is unavailable before the Season of Passage's second quest.", () => {
	equal(nextPassage(skyDate(2017, 12, 19)), null);
	equal(nextPassage(skyDate(2023, 4, 30, 23, 44)), null);
});

test("Passage schedule is unavailable before the Season of Passage's second quest.", () => {
	equal(passageSchedule(skyDate(2017, 12, 19)), null);
	equal(passageSchedule(skyDate(2023, 4, 30, 23, 44)), null);
});

const EXPECTED_NEXT_NESTING_WORKSHOPS = [
	{ date: skyDate(2024, 4, 14), expected: skyDate(2024, 4, 15) },
	{ date: skyDate(2024, 4, 15), expected: skyDate(2024, 4, 22) },
	{ date: skyDate(2025, 11, 1), expected: skyDate(2025, 11, 3) },
	{ date: skyDate(2026, 3, 1), expected: skyDate(2026, 3, 2) },
	{ date: skyDate(2026, 3, 2), expected: skyDate(2026, 3, 6) },
	{ date: skyDate(2026, 3, 5), expected: skyDate(2026, 3, 6) },
	{ date: skyDate(2026, 3, 6), expected: skyDate(2026, 3, 13) },
	{ date: skyDate(2026, 3, 16), expected: skyDate(2026, 3, 20) },
	{ date: skyDate(2026, 3, 19), expected: skyDate(2026, 3, 20) },
	{ date: skyDate(2026, 3, 20), expected: skyDate(2026, 3, 27) },
	{ date: skyDate(2026, 3, 21), expected: skyDate(2026, 3, 27) },
] as const;

for (const { date, expected } of EXPECTED_NEXT_NESTING_WORKSHOPS) {
	test(`Next nesting workshop reset from ${date.toPlainDate().toString()}.`, () => {
		const result = nextNestingWorkshop(date);
		ok(result);
		equal(result.toPlainDate().toString(), expected.toPlainDate().toString());
	});
}

test("Next nesting workshop is unavailable before the Season of Nesting.", () => {
	equal(nextNestingWorkshop(skyDate(2017, 12, 19)), null);
	equal(nextNestingWorkshop(skyDate(2024, 4, 7)), null);
});

const EXPECTED_CURRENT_NESTING_WORKSHOPS = [
	{ date: skyDate(2024, 4, 15), expected: skyDate(2024, 4, 15) },
	{ date: skyDate(2024, 4, 21, 23, 59), expected: skyDate(2024, 4, 15) },
	{ date: skyDate(2026, 3, 1), expected: skyDate(2026, 2, 23) },
	{ date: skyDate(2026, 3, 2), expected: skyDate(2026, 3, 2) },
	{ date: skyDate(2026, 3, 5, 23, 59), expected: skyDate(2026, 3, 2) },
	{ date: skyDate(2026, 3, 6), expected: skyDate(2026, 3, 6) },
	{ date: skyDate(2026, 3, 12, 23, 59), expected: skyDate(2026, 3, 6) },
	{ date: skyDate(2026, 3, 13), expected: skyDate(2026, 3, 13) },
] as const;

for (const { date, expected } of EXPECTED_CURRENT_NESTING_WORKSHOPS) {
	test(`Current nesting workshop reset at ${date.toPlainDateTime().toString()}.`, () => {
		const result = currentNestingWorkshop(date);
		ok(result);
		equal(result.toPlainDateTime().toString(), expected.toPlainDateTime().toString());
	});
}

test("Current nesting workshop is unavailable before the Season of Nesting.", () => {
	equal(currentNestingWorkshop(skyDate(2017, 12, 19)), null);
	equal(currentNestingWorkshop(skyDate(2024, 4, 14, 23, 59)), null);
});

test("Current nesting workshop agrees with next nesting workshop on every day.", () => {
	for (
		let date = skyDate(2024, 4, 15);
		Temporal.ZonedDateTime.compare(date, skyDate(2027, 1, 1)) < 0;
		date = date.add({ days: 1 })
	) {
		const current = currentNestingWorkshop(date);
		const label = date.toPlainDate().toString();
		ok(current, label);
		ok(Temporal.ZonedDateTime.compare(current, date) <= 0, label);
		ok(nextNestingWorkshop(current.subtract({ nanoseconds: 1 }))?.equals(current), label);
		ok(Temporal.ZonedDateTime.compare(nextNestingWorkshop(current)!, date) > 0, label);
	}
});

test("Meteor shower active during a Days of Love window.", () => {
	const result = meteorShowerSchedule(skyDate(2026, 2, 14, 12, 40));
	equal(result?.start.toString(), "2026-02-14T12:35:00-08:00[America/Los_Angeles]");
	equal(result?.end.toString(), "2026-02-14T12:45:00-08:00[America/Los_Angeles]");
	equal(result?.active, true);
});

test("Meteor shower upcoming during a Days of Love window.", () => {
	const result = meteorShowerSchedule(skyDate(2026, 2, 14, 12, 30));
	equal(result?.start.toString(), "2026-02-14T12:35:00-08:00[America/Los_Angeles]");
	equal(result?.active, false);
});

test("New Year fireworks schedule is unavailable after the last show.", () => {
	equal(newYearFireworksSchedule(NEW_YEAR_FIREWORKS_PERIODS.at(-1)!.end), null);
});

test("New Year fireworks run every hour from the first show to the end of the last.", () => {
	for (const { start, end } of NEW_YEAR_FIREWORKS_PERIODS) {
		const label = start.toPlainDate().toString();
		let expectedStart = start;
		let lastEnd = null;

		for (
			let show = newYearFireworksSchedule(start);
			show && Temporal.ZonedDateTime.compare(show.start, end) < 0;
			show = newYearFireworksSchedule(show.end)
		) {
			ok(show.start.equals(expectedStart), `Expected a show at ${expectedStart.toString()}.`);
			expectedStart = expectedStart.add({ hours: 1 });
			lastEnd = show.end;
		}

		ok(lastEnd?.equals(end), `Expected the last show of ${label} to end with its period.`);
	}
});

test("New Year fireworks list 22 shows on 31 December and 4 on 1 January.", () => {
	equal(occurrencesForDay(newYearFireworksSchedule, skyDate(2026, 12, 31)).length, 22);
	equal(occurrencesForDay(newYearFireworksSchedule, skyDate(2027, 1, 1)).length, 4);
});

const SPRING_FORWARD = skyDate(2026, 3, 8);
const FALL_BACK = skyDate(2026, 11, 1);
const REGULAR_DAY = skyDate(2026, 6, 10);

const DAY_LABELS = [
	["spring forward", SPRING_FORWARD],
	["fall back", FALL_BACK],
	["a regular day", REGULAR_DAY],
] as const;

const CADENCE_SCHEDULES = [
	["Polluted geyser", pollutedGeyserSchedule],
	["Grandma", grandmaSchedule],
	["Turtle", turtleSchedule],
	["AURORA", auroraSchedule],
	["Nine-coloured deer", nineColouredDeerSchedule],
	["Vault elder's blessing", vaultEldersBlessingSchedule],
	["Projector of memories", projectorOfMemoriesSchedule],
] as const;

function walkEveryMinute(
	resolve: (date: Temporal.ZonedDateTime) => { start: Temporal.ZonedDateTime } | null,
	date: Temporal.ZonedDateTime,
) {
	const startOfDay = date.startOfDay();
	const tomorrow = startOfDay.add({ days: 1 });
	const starts = new Map<string, Temporal.ZonedDateTime>();

	for (
		let cursor = startOfDay;
		Temporal.ZonedDateTime.compare(cursor, tomorrow) < 0;
		cursor = cursor.add({ minutes: 1 })
	) {
		const occurrence = resolve(cursor);

		if (
			occurrence &&
			Temporal.ZonedDateTime.compare(occurrence.start, startOfDay) >= 0 &&
			Temporal.ZonedDateTime.compare(occurrence.start, tomorrow) < 0
		) {
			starts.set(occurrence.start.epochNanoseconds.toString(), occurrence.start);
		}
	}

	return [...starts.values()].sort((a, b) => Temporal.ZonedDateTime.compare(a, b));
}

for (const [dayLabel, day] of DAY_LABELS) {
	for (const [scheduleLabel, resolve] of CADENCE_SCHEDULES) {
		test(`${scheduleLabel} occurrences for ${dayLabel} match the schedule itself.`, () => {
			const occurrences = occurrencesForDay(resolve, day);
			const expected = walkEveryMinute(resolve, day);

			deepEqual(
				occurrences.map(({ start }) => start.toString()),
				expected.map((start) => start.toString()),
				`${scheduleLabel} must list exactly the occurrences its own schedule produces.`,
			);
		});
	}
}

test("Occurrences for a day are ascending and stay within that day.", () => {
	for (const [dayLabel, day] of DAY_LABELS) {
		for (const [scheduleLabel, resolve] of CADENCE_SCHEDULES) {
			const startOfDay = day.startOfDay();
			const tomorrow = startOfDay.add({ days: 1 });
			const occurrences = occurrencesForDay(resolve, day);
			ok(occurrences.length > 0, `${scheduleLabel} must occur on ${dayLabel}.`);
			let previous: Temporal.ZonedDateTime | undefined;

			for (const { start } of occurrences) {
				ok(
					Temporal.ZonedDateTime.compare(start, startOfDay) >= 0 &&
						Temporal.ZonedDateTime.compare(start, tomorrow) < 0,
					`${scheduleLabel} occurrence on ${dayLabel} must fall within the day.`,
				);

				if (previous) {
					ok(
						Temporal.ZonedDateTime.compare(start, previous) > 0,
						`${scheduleLabel} occurrences on ${dayLabel} must ascend.`,
					);
				}

				previous = start;
			}
		}
	}
});

test("Two-hourly events keep their wall clock minute across both transitions.", () => {
	for (const [dayLabel, day] of DAY_LABELS) {
		for (const [scheduleLabel, resolve, minute] of [
			["Polluted geyser", pollutedGeyserSchedule, 5],
			["Grandma", grandmaSchedule, 35],
			["Turtle", turtleSchedule, 50],
			["AURORA", auroraSchedule, 10],
		] as const) {
			const occurrences = occurrencesForDay(resolve, day);

			equal(
				occurrences.length,
				day === SPRING_FORWARD ? 11 : 12,
				`${scheduleLabel} must not occur in the hour that does not exist on ${dayLabel}.`,
			);

			for (const { start } of occurrences) {
				equal(
					start.minute,
					minute,
					`${scheduleLabel} on ${dayLabel} must always start at minute ${minute}.`,
				);
			}
		}
	}
});

test("Aviary's Firework Festival runs every hour over every New Year.", () => {
	for (const year of [2023, 2026, 2030]) {
		deepEqual(
			occurrencesForDay(aviarysFireworkFestivalSchedule, skyDate(year, 12, 31)).map(
				({ start }) => start.hour,
			),
			[2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23],
			`31 December ${year}`,
		);

		deepEqual(
			occurrencesForDay(aviarysFireworkFestivalSchedule, skyDate(year + 1, 1, 1)).map(
				({ start }) => start.hour,
			),
			[0, 1, 2, 3, 4, 8, 12, 16, 20],
			`1 January ${year + 1}`,
		);
	}
});

test("Aviary's Firework Festival shows are four wall clock hours apart across a transition.", () => {
	const shows = occurrencesForDay(aviarysFireworkFestivalSchedule, FALL_BACK);

	deepEqual(
		shows.map(({ start }) => start.hour),
		[0, 4, 8, 12, 16, 20],
		"The festival must run every four wall clock hours up to the finale.",
	);
});

test("A fall back day holds more occurrences than a spring forward day.", () => {
	for (const [scheduleLabel, resolve] of CADENCE_SCHEDULES) {
		const fallBack = occurrencesForDay(resolve, FALL_BACK).length;
		const springForward = occurrencesForDay(resolve, SPRING_FORWARD).length;

		ok(fallBack >= springForward, `${scheduleLabel} must not lose occurrences on the longer day.`);
	}
});

test("Every listed occurrence is actually happening when it starts.", () => {
	for (const [dayLabel, day] of DAY_LABELS) {
		for (const [scheduleLabel, resolve] of CADENCE_SCHEDULES) {
			for (const { start } of occurrencesForDay(resolve, day)) {
				ok(
					resolve(start)?.active,
					`${scheduleLabel} must be occurring at ${start.toString()} on ${dayLabel} rather than merely announced.`,
				);
			}
		}
	}
});

test("Projector of memories repeats the ambiguous hour and realigns the next day.", () => {
	const fallBack = occurrencesForDay(projectorOfMemoriesSchedule, FALL_BACK);

	equal(fallBack.length, 19, "The repeated hour must hold a show in each of its two passes.");

	deepEqual(
		fallBack
			.slice(0, 4)
			.map(({ start }) => `${start.hour}:${String(start.minute).padStart(2, "0")} ${start.offset}`),
		["0:00 -07:00", "1:20 -07:00", "1:20 -08:00", "2:40 -08:00"],
		"Both passes of the ambiguous hour must be listed once each.",
	);

	for (const day of [FALL_BACK.add({ days: 1 }), SPRING_FORWARD.add({ days: 1 }), REGULAR_DAY]) {
		const occurrences = occurrencesForDay(projectorOfMemoriesSchedule, day);
		equal(occurrences.length, 18, "An ordinary day must hold eighteen shows.");
		equal(occurrences[0]!.start.hour, 0, "An ordinary day must begin at midnight.");
		equal(occurrences[0]!.start.minute, 0, "An ordinary day must begin at midnight.");
	}
});

test("The next three shows include the repeated hour and use the real time for active status.", () => {
	const now = FALL_BACK.add({ minutes: 70 });
	for (const [resolve, minutes] of [
		[dreamsSkaterSchedule, [60, 120, 240]],
		[nineColouredDeerSchedule, [60, 90, 120]],
		[projectorOfMemoriesSchedule, [0, 80, 140]],
	] as const) {
		const shows = nextScheduleOccurrences(resolve, now, 3);
		deepEqual(
			shows.map(({ start }) => start.since(FALL_BACK).total("minutes")),
			minutes,
		);
		deepEqual(
			shows.map(({ active }) => active),
			[true, false, false],
		);
	}

	const [next] = nextScheduleOccurrences(
		nineColouredDeerSchedule,
		FALL_BACK.add({ minutes: 115 }),
		1,
	);
	ok(next);
	ok(next.start.equals(FALL_BACK.add({ hours: 2 })));
	equal(next.active, false);
});

test("Windows spanning the spring clock change remain active until their end.", () => {
	const now = SPRING_FORWARD.with({ hour: 3 });
	const [show] = nextScheduleOccurrences(projectorOfMemoriesSchedule, now, 1);
	ok(show);
	ok(show.start.equals(SPRING_FORWARD.add({ minutes: 80 })));
	ok(show.active);
	ok(show.end.equals(now.add({ minutes: 38 })));
});

test("A schedule range includes ongoing shows and excludes starts at the upper bound.", () => {
	const now = REGULAR_DAY.with({ minute: 10 });
	const before = REGULAR_DAY.with({ hour: 4, minute: 5 });
	const shows = nextScheduleOccurrences(pollutedGeyserSchedule, now, 10, before);
	deepEqual(
		shows.map(({ start }) => start.hour),
		[0, 2],
	);
	deepEqual(
		shows.map(({ active }) => active),
		[true, false],
	);
});

test("The next instant after an exact tick skips that tick and crosses midnight.", () => {
	const now = REGULAR_DAY.with({ hour: 23, minute: 45 });
	const passage = nextScheduleOccurrences(passageSchedule, now, 3);
	deepEqual(
		passage.map(({ start }) => start.since(now).total("minutes")),
		[15, 30, 45],
	);
	const [reset] = nextScheduleOccurrences(dailyResetSchedule, FALL_BACK, 1);
	ok(reset?.start.equals(nextDailyReset(FALL_BACK)));
});

test("The last New Year fireworks window disappears when the final show ends.", () => {
	const { end } = NEW_YEAR_FIREWORKS_PERIODS.at(-1)!;
	const shows = nextScheduleOccurrences(newYearFireworksSchedule, end.subtract({ minutes: 1 }), 3);
	equal(shows.length, 1);
	ok(shows[0]?.active);
	deepEqual(nextScheduleOccurrences(newYearFireworksSchedule, end, 3), []);
});

const SCHEDULE_BOUNDARY_DAYS = [
	SPRING_FORWARD,
	FALL_BACK,
	REGULAR_DAY,
	skyDate(2026, 2, 14),
	skyDate(2026, 3, 2),
	skyDate(2026, 3, 6),
] as const;

test("Every schedule resolves an occurrence at the moment it starts.", () => {
	for (const day of SCHEDULE_BOUNDARY_DAYS) {
		for (
			let date = day;
			Temporal.ZonedDateTime.compare(date, day.add({ days: 1 })) < 0;
			date = date.add({ minutes: 15 })
		) {
			for (const { type, resolve } of SCHEDULE_DEFINITIONS) {
				const occurrence = resolve(date);

				if (occurrence) {
					ok(
						resolve(occurrence.start)?.start.equals(occurrence.start),
						`Schedule type ${type} must resolve the occurrence starting at ${occurrence.start.toString()} at that moment.`,
					);
				}
			}
		}
	}
});

const INSTANT_SCHEDULES = [
	["Daily reset", dailyResetSchedule, nextDailyReset],
	["Eye of Eden", eyeOfEdenSchedule, nextEyeOfEden],
	["Passage", passageSchedule, nextPassage],
	["Nesting workshop", nestingWorkshopSchedule, nextNestingWorkshop],
] as const;

test("Every instant schedule resolves the occurrence starting at that moment or else the next one.", () => {
	for (const [scheduleLabel, resolve, next] of INSTANT_SCHEDULES) {
		for (const day of SCHEDULE_BOUNDARY_DAYS) {
			const tomorrow = day.add({ days: 1 });
			const starts = new Set<string>();

			for (
				let start = next(day.subtract({ weeks: 1 }));
				start && Temporal.ZonedDateTime.compare(start, tomorrow) < 0;
				start = next(start)
			) {
				starts.add(start.toString());
			}

			for (
				let date = day;
				Temporal.ZonedDateTime.compare(date, tomorrow) < 0;
				date = date.add({ minutes: 1 })
			) {
				equal(
					resolve(date)?.start.toString(),
					(starts.has(date.toString()) ? date : next(date))?.toString(),
					`${scheduleLabel} must resolve the occurrence starting at ${date.toString()} or else the next one.`,
				);
			}
		}
	}
});
