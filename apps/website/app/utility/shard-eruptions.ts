import type { TFunction } from "i18next";
import {
	SHARD_MEMORY_VALUES,
	type ShardEruptionData,
	type ShardMemories,
} from "@thatskyapplication/utility";
import { formatRelativeTime } from "./relative-time.js";
import type { ShardDay } from "./shard-eruptions.server.js";

export const SHARD_DAY_TYPES = ["no-eruption", "regular", "dangerous"] as const;
type ShardDayType = (typeof SHARD_DAY_TYPES)[number];

export interface ShardFilters {
	types: readonly ShardDayType[];
	memories: readonly ShardMemories[];
}

export const NO_SHARD_FILTERS: ShardFilters = { types: [], memories: [] };

export function shardCountdown(
	timestamp: number,
	now: number,
	ending: boolean,
	{ locale, timeZone, t }: { locale: string; timeZone: string; t: TFunction },
) {
	const remaining = timestamp - now;
	const minutes = Math.floor(remaining / 60_000);
	if (minutes >= 60 && minutes < 1440 && typeof Intl.DurationFormat === "function") {
		const duration = new Intl.DurationFormat(locale, { style: "narrow" }).format({
			hours: Math.floor(minutes / 60),
			minutes: minutes % 60,
		});
		return t(ending ? "shard-eruption.ends-in" : "shard-eruption.starts-in", {
			ns: "features",
			duration,
		});
	}
	// Eruptions can start between whole seconds. Keep the last second visible until then.
	const relative =
		remaining > 0 && remaining < 60_000
			? new Intl.RelativeTimeFormat(locale).format(Math.ceil(remaining / 1000), "second")
			: formatRelativeTime(timestamp, now, locale, timeZone);
	return t(ending ? "shard-eruption.ends" : "shard-eruption.starts", {
		ns: "features",
		relative,
	});
}

export function parseShardFilters(params: URLSearchParams): ShardFilters {
	const types = new Set(params.get("show")?.split(","));
	const memories = new Set(params.get("memory")?.split(","));

	return {
		types: SHARD_DAY_TYPES.filter((type) => types.has(type)),
		memories: SHARD_MEMORY_VALUES.filter((memory) => memories.has(String(memory))),
	};
}

function matchesShardFilters(
	shard: Pick<ShardEruptionData, "strong" | "memory"> | null,
	{ types, memories }: ShardFilters,
) {
	const type = shard === null ? "no-eruption" : shard.strong ? "dangerous" : "regular";
	return (
		(types.length === 0 || types.includes(type)) &&
		(memories.length === 0 || (shard?.memory != null && memories.includes(shard.memory)))
	);
}

export function shardView(
	{
		days,
		laterMemories,
		page,
	}: { days: readonly ShardDay[]; laterMemories: readonly ShardDay[]; page: number },
	selectedDate: string | null,
	filters: ShardFilters,
	now: number,
) {
	const matches = (day: ShardDay) => matchesShardFilters(day.shard, filters);
	const visible = days.filter(matches);
	const selected = days.find((day) => day.date === selectedDate);
	const automatic = !selected && page === 0;
	const next = automatic
		? (visible.find((day) => day.shard?.timestamps.some(({ end }) => end.timestamp > now)) ??
			laterMemories.find(matches))
		: undefined;
	const detail = selected ?? next ?? visible[0];

	return {
		automatic,
		detail,
		outsideFilters: !!selected && !matches(selected),
		outsideRange: !!next && !visible.includes(next),
		visible,
	};
}

export function shardPath(
	selection: { date: string } | { today: true } | { page: number },
	{ types, memories }: ShardFilters,
) {
	const params = new URLSearchParams();

	if ("date" in selection) {
		params.set("date", selection.date);
	} else if ("today" in selection) {
		params.set("today", "1");
	} else if (selection.page !== 0) {
		params.set("page", String(selection.page));
	}

	if (types.length > 0) {
		params.set("show", types.join(","));
	}

	if (memories.length > 0) {
		params.set("memory", memories.join(","));
	}

	const search = params.toString();
	return search ? `/shard-eruptions?${search}` : "/shard-eruptions";
}
