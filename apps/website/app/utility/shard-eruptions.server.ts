import type { TFunction } from "i18next";
import {
	shardEruption,
	type ShardEruptionData,
	SHARD_MEMORY_VALUES,
	TIME_ZONE,
} from "@thatskyapplication/utility";
import { shardCountdown } from "~/utility/shard-eruptions.js";
import type { TimePreferences } from "~/utility/time.js";

const DAYS_PER_PAGE = 30;

// Page zero starts at today's reset and includes the next 30 days.
export function shardPage(offset: number) {
	return Math.floor((offset > 0 ? offset - 1 : offset) / DAYS_PER_PAGE);
}

export function shardSchedule(
	now: Temporal.ZonedDateTime,
	page: number,
	minimumOffset: number,
	maximumOffset: number,
	{ locale, timeZone, hour12 }: TimePreferences,
	t: TFunction,
) {
	const today = now.startOfDay();
	const first = Math.max(minimumOffset, page * DAYS_PER_PAGE + (page > 0 ? 1 : 0));
	const last = Math.min(maximumOffset, (page + 1) * DAYS_PER_PAGE - (page < 0 ? 1 : 0));
	const dateFormat = new Intl.DateTimeFormat(locale, {
		timeZone: TIME_ZONE,
		day: "numeric",
		month: "short",
	});
	const rangeFormat = new Intl.DateTimeFormat(locale, {
		timeZone: TIME_ZONE,
		day: "numeric",
		month: "short",
		year: "numeric",
	});
	const weekdayFormat = new Intl.DateTimeFormat(locale, { timeZone: TIME_ZONE, weekday: "short" });
	const rewardFormat = new Intl.NumberFormat(locale);
	const fullFormat = new Intl.DateTimeFormat(locale, { timeZone: TIME_ZONE, dateStyle: "full" });
	const timeFormat = new Intl.DateTimeFormat(locale, {
		timeZone,
		hour12,
		hour: "2-digit",
		minute: "2-digit",
		second: "2-digit",
	});
	const localWeekday = new Intl.DateTimeFormat(locale, { timeZone, weekday: "short" });
	const initialRelative: Record<number, string> = {};
	const transitions: number[] = [];

	function dayData(date: Temporal.ZonedDateTime, shard: ShardEruptionData | null) {
		const skyDate = date.toPlainDate();
		const isToday = date.equals(today);

		const time = (instant: Temporal.ZonedDateTime) => {
			const timestamp = instant.epochMilliseconds;
			const localDate = instant.withTimeZone(timeZone).toPlainDate();
			return {
				timestamp,
				label: timeFormat.format(timestamp),
				weekday: localDate.equals(skyDate) ? null : localWeekday.format(timestamp),
			};
		};

		const day = {
			date: skyDate.toString(),
			dateLabel: dateFormat.format(date.epochMilliseconds),
			weekday: weekdayFormat.format(date.epochMilliseconds),
			fullDate: fullFormat.format(date.epochMilliseconds),
			today: isToday,
		};

		if (!shard) {
			return { ...day, shard: null };
		}

		// Before the next reset any of today's windows, or the first of a later day,
		// can be featured. Use server text during hydration even when filters change.
		if (page === 0) {
			for (const { start, end } of isToday ? shard.timestamps : shard.timestamps.slice(0, 1)) {
				if (isToday) {
					transitions.push(start.epochMilliseconds, end.epochMilliseconds);
				}
				for (const instant of isToday ? [start, end] : [start]) {
					const timestamp = instant.epochMilliseconds;
					initialRelative[timestamp] = shardCountdown(
						timestamp,
						now.epochMilliseconds,
						instant === end,
						{ locale, timeZone, t },
					);
				}
			}
		}

		return {
			...day,
			shard: {
				...shard,
				reward: rewardFormat.format(shard.reward),
				timestamps: shard.timestamps.map(({ start, end }) => ({
					start: time(start),
					end: time(end),
				})),
			},
		};
	}

	const days = [];
	const laterMemories = [];
	const missingMemories = new Set(SHARD_MEMORY_VALUES);

	for (let offset = first; offset <= last; offset++) {
		const date = today.add({ days: offset });
		const shard = shardEruption(date);
		days.push(dayData(date, shard));

		if (offset > 0 && shard?.memory != null) {
			missingMemories.delete(shard.memory);
		}
	}

	// A memory can be absent for longer than a page. Keep only its next occurrence
	// so choosing a memory still answers "when?" without further page requests.
	if (page === 0) {
		for (let offset = last + 1; missingMemories.size > 0 && offset <= maximumOffset; offset++) {
			const date = today.add({ days: offset });
			const shard = shardEruption(date);

			if (shard?.memory != null && missingMemories.delete(shard.memory)) {
				laterMemories.push(dayData(date, shard));
			}
		}
	}

	return {
		days,
		initialRelative,
		laterMemories,
		range: rangeFormat.formatRange(
			today.add({ days: first }).epochMilliseconds,
			today.add({ days: last }).epochMilliseconds,
		),
		transitions,
	};
}

export type ShardDay = ReturnType<typeof shardSchedule>["days"][number];
export type ShardWindow = NonNullable<ShardDay["shard"]>["timestamps"][number];
