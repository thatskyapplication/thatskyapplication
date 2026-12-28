import { deepEqual, equal } from "node:assert/strict";
import { test } from "node:test";
import {
	CHECKLIST_COLUMNS,
	CHECKLIST_HIDDEN_COLUMNS,
	type ChecklistChanges,
	type ChecklistColumn,
	checklistAvailability,
	checklistLocaleKeys,
	checklistProgress,
	checklistResetPayload,
	resolveChecklist,
} from "../source/checklist.js";
import type { Packet } from "../source/database/index.js";
import { skyDate } from "../source/dates.js";

const EMPTY_CHECKLIST = Object.fromEntries(
	CHECKLIST_COLUMNS.map((column) => [column, false]),
) as Record<ChecklistColumn, boolean>;

const DAILY_RESET = {
	aviary_village_cafe_bun: false,
	daily_quests: false,
	do_not_disturb: false,
	lightmending: false,
	seasonal_candles: false,
	shard_eruptions: false,
	event_tickets: false,
} as const;

function date(year: number, month: number, day: number, hour = 0, minute = 0) {
	return new Date(skyDate(year, month, day, hour, minute).epochMilliseconds);
}

function checklist(lastUpdatedAt: Date, changes: ChecklistChanges): Packet<"checklist"> {
	return {
		user_id: "1",
		last_updated_at: lastUpdatedAt,
		...EMPTY_CHECKLIST,
		...changes,
	};
}

test("Checklist daily tasks reset at midnight Pacific Time.", () => {
	const now = date(2026, 8, 18);
	const payload = checklistResetPayload(date(2026, 8, 17, 23, 59), now);

	deepEqual(payload, { last_updated_at: now, ...DAILY_RESET });
});

test("Dye Workshop and Nesting Workshop reset on Friday at midnight Pacific Time.", () => {
	const now = date(2026, 8, 21);
	const payload = checklistResetPayload(date(2026, 8, 20, 23, 59), now);

	deepEqual(payload, {
		last_updated_at: now,
		...DAILY_RESET,
		dye_workshop: false,
		nesting_workshop: false,
	});
});

test("Dye Workshop and Nesting Workshop do not reset again after the Friday boundary.", () => {
	const now = date(2026, 8, 21, 12);
	const payload = checklistResetPayload(date(2026, 8, 21), now);

	deepEqual(payload, { last_updated_at: now });
});

test("Eye of Eden still resets on Sunday at midnight Pacific Time.", () => {
	const now = date(2026, 8, 23);
	const payload = checklistResetPayload(date(2026, 8, 22, 23, 59), now);

	deepEqual(payload, { last_updated_at: now, ...DAILY_RESET, eye_of_eden: false });
});

test("A new checklist shows the shard row even on days when it is excluded from progress.", () => {
	const now = skyDate(2026, 1, 13);
	const { visible, shard } = checklistAvailability(undefined, now);

	deepEqual(resolveChecklist(undefined, now), {});
	equal(visible.includes("seasonal_candles"), false);
	equal(visible.includes("event_tickets"), false);
	equal(visible.includes("shard_eruptions"), true);
	equal(shard, null);
	deepEqual(checklistProgress(undefined, now), { completed: 0, total: 7 });
	deepEqual(checklistProgress(undefined, skyDate(2026, 1, 1)), { completed: 0, total: 10 });
});

test("Progress excludes hidden activities from both counts.", () => {
	const packet = checklist(date(2026, 1, 1), {
		daily_quests: true,
		daily_quests_hidden: true,
		seasonal_candles_hidden: true,
		event_tickets: true,
		shard_eruptions: true,
	});

	deepEqual(checklistProgress(packet, skyDate(2026, 1, 1)), { completed: 2, total: 8 });
});

test("Progress is empty when the only visible activity is unavailable.", () => {
	const now = skyDate(2026, 1, 13);
	const packet = checklist(date(2026, 1, 13), {});

	for (const column of CHECKLIST_HIDDEN_COLUMNS) {
		packet[column] = column !== "shard_eruptions_hidden";
	}

	deepEqual(checklistAvailability(packet, now).visible, ["shard_eruptions"]);
	deepEqual(checklistProgress(packet, now), { completed: 0, total: 0 });
});

test("Reading progress applies resets without changing the saved checklist.", () => {
	const packet = Object.freeze(
		checklist(date(2026, 1, 1, 23, 59), {
			daily_quests: true,
			dye_workshop: true,
			eye_of_eden: true,
		}),
	);

	deepEqual(checklistProgress(packet, skyDate(2026, 1, 2)), { completed: 1, total: 9 });
	deepEqual(checklistProgress(packet, skyDate(2026, 1, 4)), { completed: 0, total: 8 });
	equal(packet.daily_quests, true);
});

test("The event ticket prompt refers to all events only when multiple events offer tickets.", () => {
	equal(
		checklistLocaleKeys("event_tickets", 1).incomplete,
		"checklist.event-tickets-message-incomplete",
	);
	equal(
		checklistLocaleKeys("event_tickets", 2).incomplete,
		"checklist.event-tickets-message-incomplete-all-events",
	);
});
