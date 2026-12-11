import { deepEqual, equal, ok } from "node:assert/strict";
import { test } from "node:test";
import { skyDate } from "../source/dates.js";
import {
	skyCurrentEventsWithEventTickets,
	skyEventFamilies,
	skyEvents,
	skyEventsBetween,
	skyUpcomingEvents,
} from "../source/events/index.js";
import { DOUBLE_HEART_EVENTS, RADIANCE_EVENTS } from "../source/events/miscellaneous.js";
import { Event } from "../source/models/event.js";
import { EventFamilyId, EventId } from "../source/utility/event.js";

test("Events are indexed chronologically.", () => {
	const events = [...skyEvents().values()];
	ok(events.length > 1, "Expected several events to be indexed.");

	for (let index = 1; index < events.length; index++) {
		const previous = events[index - 1]!;
		const event = events[index]!;

		ok(
			Temporal.ZonedDateTime.compare(event.start, previous.start) >= 0,
			`Expected event ${event.id} to start no earlier than event ${previous.id}.`,
		);
	}
});

test("Each family holds its occurrences newest first.", () => {
	for (const { occurrences } of skyEventFamilies().values()) {
		for (let index = 1; index < occurrences.length; index++) {
			const newer = occurrences[index - 1]!;
			const occurrence = occurrences[index]!;

			ok(
				Temporal.ZonedDateTime.compare(occurrence.start, newer.start) <= 0,
				`Expected event ${occurrence.id} to start no later than event ${newer.id}.`,
			);
		}
	}
});

test("Families are indexed newest first.", () => {
	const families = [...skyEventFamilies().values()];
	ok(families.length > 1, "Expected several families to be indexed.");

	for (let index = 1; index < families.length; index++) {
		const newer = families[index - 1]!;
		const family = families[index]!;

		ok(
			Temporal.ZonedDateTime.compare(family.latest.start, newer.latest.start) <= 0,
			`Expected family ${family.id} to be represented no later than family ${newer.id}.`,
		);
	}
});

test("A family names itself after its latest occurrence.", () => {
	for (const family of skyEventFamilies().values()) {
		const [firstName] = [...family.names.keys()];

		ok(
			firstName === family.latest.name,
			`Expected family ${family.id} to lead with the name of its latest occurrence.`,
		);
	}
});

test("skyEventsBetween gathers every event overlapping the range.", () => {
	const events = skyEventsBetween(skyDate(2026, 2, 1), skyDate(2026, 3, 1));
	ok(events.size > 1, "Expected several events to overlap February 2026.");

	for (const { id, start, end } of events.values()) {
		ok(
			Temporal.ZonedDateTime.compare(start, skyDate(2026, 3, 1)) < 0 &&
				Temporal.ZonedDateTime.compare(skyDate(2026, 2, 1), end) < 0,
			`Expected event ${id} to overlap February 2026.`,
		);
	}
});

test("skyEventsBetween treats the range as half-open.", () => {
	const { start, end } = skyEvents().get(EventId.DaysOfLove2026)!;

	ok(
		!skyEventsBetween(start.subtract({ days: 1 }), start).has(EventId.DaysOfLove2026),
		"Expected an event starting at the range end to fall outside the range.",
	);

	ok(
		!skyEventsBetween(end, end.add({ days: 1 })).has(EventId.DaysOfLove2026),
		"Expected an event ending at the range start to fall outside the range.",
	);

	ok(
		skyEventsBetween(start, start.add({ days: 1 })).has(EventId.DaysOfLove2026),
		"Expected an event starting at the range start to fall inside the range.",
	);

	ok(
		skyEventsBetween(end.subtract({ days: 1 }), end).has(EventId.DaysOfLove2026),
		"Expected an event ending at the range end to fall inside the range.",
	);
});

test("skyCurrentEventsWithEventTickets leaves out events without event tickets.", () => {
	equal(skyCurrentEventsWithEventTickets(skyDate(2024, 2, 12)).size, 2);
	equal(skyCurrentEventsWithEventTickets(skyDate(2026, 2, 7)).size, 1);
});

test("Remaining event tickets count today onwards and the pools running today.", () => {
	const start = skyDate(2030, 1, 1);
	const end = start.add({ days: 3 });

	const data = {
		id: EventId.DaysOfLove2026,
		name: "days-of-love",
		family: EventFamilyId.DaysOfLove,
		start,
		end,
	};

	const amount = [
		{ date: start, amount: 5 },
		{ date: start.add({ days: 1 }), amount: 7 },
		{ date: start.add({ days: 2 }), amount: 11 },
	];

	const event = new Event({
		...data,
		eventTickets: { amount, pool: [{ start, end: start.add({ days: 1 }), amount: 3 }] },
	});

	deepEqual(event.remainingEventTickets(start.add({ days: 1, hours: 6 })), {
		dailyEventTicketsLeft: 18,
		poolEventTicketsLeft: 3,
	});

	deepEqual(event.remainingEventTickets(start.add({ days: 2 })), {
		dailyEventTicketsLeft: 11,
		poolEventTicketsLeft: 0,
	});

	deepEqual(
		new Event({ ...data, eventTickets: { amount } }).remainingEventTickets(start.add({ days: 2 })),
		{ dailyEventTicketsLeft: 11, poolEventTicketsLeft: null },
	);

	deepEqual(new Event(data).remainingEventTickets(start), {
		dailyEventTicketsLeft: 0,
		poolEventTicketsLeft: null,
	});
});

test("A single event ticket amount repeats daily from the start until the event ends.", () => {
	const data = {
		id: EventId.DaysOfLove2026,
		name: "days-of-love",
		family: EventFamilyId.DaysOfLove,
	};

	const dailyEventTickets = ({ eventTickets }: Event) =>
		eventTickets?.amount.map(({ date, amount, infographicURL }) => ({
			date: date.toString(),
			amount,
			infographicURL,
		}));

	const everyDay = (amount: number, dates: readonly Temporal.ZonedDateTime[]) =>
		dates.map((date) => ({ date: date.toString(), amount, infographicURL: null }));

	deepEqual(
		dailyEventTickets(
			new Event({
				...data,
				start: skyDate(2024, 7, 12, 17),
				end: skyDate(2024, 7, 15),
				eventTickets: { amount: 4 },
			}),
		),
		everyDay(4, [skyDate(2024, 7, 12, 17), skyDate(2024, 7, 13, 17), skyDate(2024, 7, 14, 17)]),
	);

	deepEqual(
		dailyEventTickets(
			new Event({
				...data,
				start: skyDate(2024, 11, 2),
				end: skyDate(2024, 11, 5),
				eventTickets: { amount: 5 },
			}),
		),
		everyDay(5, [skyDate(2024, 11, 2), skyDate(2024, 11, 3), skyDate(2024, 11, 4)]),
	);
});

test("Event tickets end the day after their last daily ticket or pool day.", () => {
	const data = {
		id: EventId.DaysOfLove2026,
		name: "days-of-love",
		family: EventFamilyId.DaysOfLove,
		start: skyDate(2030, 1, 1, 17),
		end: skyDate(2030, 1, 10),
	};

	const amount = [
		{ date: skyDate(2030, 1, 1, 17), amount: 5 },
		{ date: skyDate(2030, 1, 2, 17), amount: 5 },
	];

	equal(
		new Event({ ...data, eventTickets: { amount } }).eventTickets?.end.toString(),
		skyDate(2030, 1, 3).toString(),
	);

	equal(
		new Event({
			...data,
			eventTickets: {
				amount,
				pool: [{ start: skyDate(2030, 1, 1, 17), end: skyDate(2030, 1, 4), amount: 15 }],
			},
		}).eventTickets?.end.toString(),
		skyDate(2030, 1, 5).toString(),
	);

	equal(
		new Event({ ...data, eventTickets: { amount: 5 } }).eventTickets?.end.toString(),
		skyDate(2030, 1, 10).toString(),
	);

	equal(
		new Event({
			...data,
			start: skyDate(2030, 1, 1),
			end: skyDate(2030, 1, 10, 12),
			eventTickets: { amount: 5 },
		}).eventTickets?.end.toString(),
		skyDate(2030, 1, 10, 12).toString(),
	);
});

test("Event tickets neither start before their event nor last after it.", () => {
	for (const { id, start, end, eventTickets } of skyUpcomingEvents(skyDate(2019, 1, 1)).values()) {
		if (!eventTickets) {
			continue;
		}

		for (const { date } of eventTickets.amount) {
			ok(
				Temporal.ZonedDateTime.compare(date, start) >= 0,
				`Expected the daily event tickets of event ${id} on ${date.toPlainDate().toString()} not to start before the event.`,
			);

			ok(
				Temporal.ZonedDateTime.compare(date, end) < 0,
				`Expected the daily event tickets of event ${id} on ${date.toPlainDate().toString()} not to last after the event.`,
			);
		}

		for (const pool of eventTickets.pool ?? []) {
			const range = `${pool.start.toPlainDate().toString()} to ${pool.end.toPlainDate().toString()}`;

			ok(
				Temporal.ZonedDateTime.compare(pool.start, start) >= 0,
				`Expected the event ticket pool of event ${id} from ${range} not to start before the event.`,
			);

			ok(
				Temporal.ZonedDateTime.compare(pool.end, end) < 0,
				`Expected the event ticket pool of event ${id} from ${range} not to last after the event.`,
			);
		}
	}
});

test("Double heart events are positive and chronological.", () => {
	for (const [index, event] of DOUBLE_HEART_EVENTS.entries()) {
		ok(
			Temporal.ZonedDateTime.compare(event.start, event.end) < 0,
			`Expected double heart event ${index} to end after it starts.`,
		);

		const next = DOUBLE_HEART_EVENTS[index + 1];

		if (next) {
			ok(
				Temporal.ZonedDateTime.compare(event.end, next.start) <= 0,
				`Expected double heart event ${index} to end before the next one starts.`,
			);
		}
	}
});

test("Radiance events are positive and chronological.", () => {
	for (const [index, event] of RADIANCE_EVENTS.entries()) {
		ok(
			Temporal.ZonedDateTime.compare(event.start, event.end) < 0,
			`Expected radiance event ${index} to end after it starts.`,
		);

		const next = RADIANCE_EVENTS[index + 1];

		if (next) {
			ok(
				Temporal.ZonedDateTime.compare(event.end, next.start) <= 0,
				`Expected radiance event ${index} to end before the next one starts.`,
			);
		}
	}
});
