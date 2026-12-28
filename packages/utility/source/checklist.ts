import type { Kysely } from "kysely";
import type { Packet } from "./database/index.js";
import type { DB } from "./database/schema.js";
import { TIME_ZONE } from "./dates.js";
import { skyCurrentEventsWithEventTickets } from "./events/index.js";
import { AreaName } from "./kingdom/geography.js";
import { skyCurrentSeason } from "./kingdom/seasons/index.js";
import { ScheduleType, ScheduleTypeToLocaleKey } from "./schedule.js";
import { shardEruption } from "./shard-eruption.js";

export type ChecklistColumn = Exclude<keyof Packet<"checklist">, "last_updated_at" | "user_id">;
export type ChecklistHiddenColumn = Extract<ChecklistColumn, `${string}_hidden`>;
export type ChecklistActivity = Exclude<ChecklistColumn, ChecklistHiddenColumn>;
export type ChecklistChanges = Partial<Record<ChecklistColumn, boolean>>;

const CHECKLIST_LOCALE_KEYS = {
	daily_quests: {
		name: "general:daily-quests",
		complete: "checklist.daily-quests-message-complete",
		incomplete: "checklist.daily-quests-message-incomplete",
	},
	seasonal_candles: {
		name: "general:seasonal-candles",
		complete: "checklist.seasonal-candles-message-complete",
		incomplete: "checklist.seasonal-candles-message-incomplete",
	},
	eye_of_eden: {
		name: `general:areas.${AreaName.EyeOfEden}`,
		complete: "checklist.eye-of-eden-message-complete",
		incomplete: "checklist.eye-of-eden-message-incomplete",
	},
	shard_eruptions: {
		name: "features:shard-eruption.name-plural",
		complete: "checklist.shard-eruptions-message-complete",
		incomplete: "checklist.shard-eruptions-message-incomplete",
	},
	dye_workshop: {
		name: "general:dye-workshop",
		complete: "checklist.dye-workshop-message-complete",
		incomplete: "checklist.dye-workshop-message-incomplete",
	},
	nesting_workshop: {
		name: ScheduleTypeToLocaleKey[ScheduleType.NestingWorkshop],
		complete: "checklist.nesting-workshop-message-complete",
		incomplete: "checklist.nesting-workshop-message-incomplete",
	},
	lightmending: {
		name: "features:checklist.lightmending",
		complete: "checklist.lightmending-message-complete",
		incomplete: "checklist.lightmending-message-incomplete",
	},
	do_not_disturb: {
		name: "features:checklist.do-not-disturb-blessing",
		complete: "checklist.do-not-disturb-blessing-message-complete",
		incomplete: "checklist.do-not-disturb-blessing-message-incomplete",
	},
	aviary_village_cafe_bun: {
		name: "features:checklist.aviary-village-cafe-bun",
		complete: "checklist.aviary-village-cafe-bun-message-complete",
		incomplete: "checklist.aviary-village-cafe-bun-message-incomplete",
	},
	event_tickets: {
		name: "general:event-tickets",
		complete: "checklist.event-tickets-message-complete",
		incomplete: "checklist.event-tickets-message-incomplete",
	},
} as const satisfies Record<
	ChecklistActivity,
	{ name: string; complete: string; incomplete: string }
>;

export const CHECKLIST_ACTIVITIES = Object.keys(
	CHECKLIST_LOCALE_KEYS,
) as readonly ChecklistActivity[];
export const CHECKLIST_HIDDEN_COLUMNS: readonly ChecklistHiddenColumn[] = CHECKLIST_ACTIVITIES.map(
	(activity) => `${activity}_hidden` as const,
);
export const CHECKLIST_COLUMNS = [...CHECKLIST_ACTIVITIES, ...CHECKLIST_HIDDEN_COLUMNS] as const;

export function checklistLocaleKeys(activity: ChecklistActivity, eventsWithEventTickets = 0) {
	const keys = CHECKLIST_LOCALE_KEYS[activity];

	return activity === "event_tickets" && eventsWithEventTickets > 1
		? ({ ...keys, incomplete: "checklist.event-tickets-message-incomplete-all-events" } as const)
		: keys;
}

type ChecklistSetData = ChecklistChanges & Pick<Packet<"checklist">, "last_updated_at">;

export function checklistResetPayload(lastUpdatedAt: Date, now: Date): ChecklistSetData {
	const lastUpdatedTimestamp = lastUpdatedAt.getTime();
	const payload: ChecklistSetData = { last_updated_at: now };
	const today = Temporal.Instant.fromEpochMilliseconds(now.getTime())
		.toZonedDateTimeISO(TIME_ZONE)
		.startOfDay();

	if (today.epochMilliseconds > lastUpdatedTimestamp) {
		payload.aviary_village_cafe_bun = false;
		payload.daily_quests = false;
		payload.do_not_disturb = false;
		payload.lightmending = false;
		payload.seasonal_candles = false;
		payload.shard_eruptions = false;
		payload.event_tickets = false;
	}

	if (
		today.subtract({ days: (today.dayOfWeek - 5 + 7) % 7 }).epochMilliseconds > lastUpdatedTimestamp
	) {
		payload.dye_workshop = false;
		payload.nesting_workshop = false;
	}

	if (today.subtract({ days: today.dayOfWeek % 7 }).epochMilliseconds > lastUpdatedTimestamp) {
		payload.eye_of_eden = false;
	}

	return payload;
}

export function resolveChecklist(
	packet: Packet<"checklist"> | undefined,
	now: Temporal.ZonedDateTime,
): Partial<Packet<"checklist">> {
	return packet
		? {
				...packet,
				...checklistResetPayload(packet.last_updated_at, new Date(now.epochMilliseconds)),
			}
		: {};
}

export function checklistAvailability(
	packet: Packet<"checklist"> | undefined,
	now: Temporal.ZonedDateTime,
) {
	const season = skyCurrentSeason(now);
	const eventsWithEventTickets = skyCurrentEventsWithEventTickets(now).size;
	const visible = CHECKLIST_ACTIVITIES.filter(
		(activity) =>
			!packet?.[`${activity}_hidden`] &&
			(activity !== "seasonal_candles" || season !== null) &&
			(activity !== "event_tickets" || eventsWithEventTickets > 0),
	);

	return {
		visible,
		shard: shardEruption(now),
		eventsWithEventTickets,
		isDoubleSeasonalLight: season?.isDuringDoubleSeasonalLightEvent(now) ?? false,
	};
}

export function checklistProgress(
	packet: Packet<"checklist"> | undefined,
	now: Temporal.ZonedDateTime,
) {
	const { visible, shard } = checklistAvailability(packet, now);
	const available =
		shard === null ? visible.filter((activity) => activity !== "shard_eruptions") : visible;
	const current = resolveChecklist(packet, now);
	const completed = available.filter((activity) => current[activity]).length;

	return { completed, total: available.length };
}

export function fetchChecklistPacket(database: Kysely<DB>, userId: string) {
	return database
		.selectFrom("checklist")
		.selectAll()
		.where("user_id", "=", userId)
		.executeTakeFirst();
}

export async function fetchAndRefreshChecklist(database: Kysely<DB>, userId: string) {
	const packet = await fetchChecklistPacket(database, userId);

	if (!packet) {
		return;
	}

	const payload = checklistResetPayload(packet.last_updated_at, new Date());

	if (Object.keys(payload).length === 1) {
		return packet;
	}

	const updated = await database
		.updateTable("checklist")
		.set(payload)
		.where("user_id", "=", userId)
		.returningAll()
		.executeTakeFirst();

	return updated ?? packet;
}

export async function updateChecklist(
	database: Kysely<DB>,
	userId: string,
	changes: ChecklistChanges,
	now = new Date(),
) {
	await database.transaction().execute(async (transaction) => {
		await transaction
			.insertInto("checklist")
			.values({ user_id: userId, last_updated_at: now })
			.onConflict((oc) => oc.column("user_id").doNothing())
			.execute();

		const packet = await transaction
			.selectFrom("checklist")
			.select("last_updated_at")
			.where("user_id", "=", userId)
			.forUpdate()
			.executeTakeFirstOrThrow();

		await transaction
			.updateTable("checklist")
			.set({ ...checklistResetPayload(packet.last_updated_at, now), ...changes })
			.where("user_id", "=", userId)
			.execute();
	});
}
