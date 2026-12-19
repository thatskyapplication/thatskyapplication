import {
	type APIComponentInContainer,
	type APIContainerComponent,
	ComponentType,
	SeparatorSpacingSize,
} from "discord-api-types/v10";
import { epochSeconds, skyDate, TIME_ZONE } from "./dates.js";
import { formatEmoji, resolveCurrencyEmoji } from "./emojis/emoji.js";
import { realmForArea } from "./kingdom/areas/index.js";
import { AreaName, type RealmName } from "./kingdom/geography.js";
import { CDN_URL } from "./routes.js";
import type { MessageFormatting } from "./types/index.js";

const SHARD_STRONG_COLOUR = 0xff4158 as const;
const SHARD_REGULAR_COLOUR = 0x66798a as const;
const SHARD_ERUPTION_MEMORY_TRIGGER_ID = 2105409675 as const;
const SHARD_ERUPTION_YEARS_AHEAD = 3 as const;

function resolveShardEruptionAreaURL(area: AreaName) {
	return `${CDN_URL}/daily_guides/shard_eruptions/${area.toLowerCase().replaceAll(" ", "_")}.avif`;
}

export const SHARD_ERUPTION_START_DATE = skyDate(2022, 7, 11);
export const SHARD_ERUPTION_SCHEDULE_START_DATE = skyDate(2022, 10, 1);
const SHARD_ERUPTION_MEMORY_START_DATE = skyDate(2025, 1, 16);

const SHARD_ERUPTION_REWARDS = {
	[AreaName.ButterflyFields]: 200,
	[AreaName.BirdNest]: 2.5,
	[AreaName.SanctuaryIslands]: 3.5,
	[AreaName.PrairieCave]: 2,
	[AreaName.TempleOfThePrairie]: 200,
	[AreaName.TheTreehouse]: 3.5,
	[AreaName.ForestBrook]: 200,
	[AreaName.Boneyard]: 200,
	[AreaName.ElevatedClearing]: 3.5,
	[AreaName.SacredPond]: 2.5,
	[AreaName.FrozenLake]: 200,
	[AreaName.VillageOfDreams]: 2.5,
	[AreaName.HermitValley]: 3.5,
	[AreaName.TheOuterBailey]: 200,
	[AreaName.TheGraveyard]: 2,
	[AreaName.ForgottenArk]: 3.5,
	[AreaName.TheBattlefield]: 200,
	[AreaName.CrabFields]: 2.5,
	[AreaName.StarlightDesert]: 200,
	[AreaName.JellyfishCove]: 3.5,
} as const satisfies Partial<Record<AreaName, number>>;

type ShardEruptionArea = keyof typeof SHARD_ERUPTION_REWARDS;

interface ShardEruptionSchedule {
	from: Temporal.ZonedDateTime;
	times: readonly string[];
	duration: Temporal.DurationLike;
}

interface ShardEruptionGroup {
	noShardWeekdays: readonly number[];
	areas: readonly ShardEruptionArea[];
	schedules: readonly ShardEruptionSchedule[];
}

const SHARD_ERUPTION_GROUPS: readonly ShardEruptionGroup[] = [
	{
		noShardWeekdays: [6, 7], // Saturday, Sunday
		areas: [
			AreaName.ButterflyFields,
			AreaName.ForestBrook,
			AreaName.FrozenLake,
			AreaName.TheOuterBailey,
			AreaName.StarlightDesert,
		],
		schedules: [
			{
				from: SHARD_ERUPTION_SCHEDULE_START_DATE,
				times: ["01:50", "09:50", "17:50"],
				duration: { hours: 4 },
			},
		],
	},
	{
		noShardWeekdays: [7, 1], // Sunday, Monday
		areas: [
			AreaName.TempleOfThePrairie,
			AreaName.Boneyard,
			AreaName.FrozenLake,
			AreaName.TheBattlefield,
			AreaName.StarlightDesert,
		],
		schedules: [
			{
				from: SHARD_ERUPTION_SCHEDULE_START_DATE,
				times: ["02:10", "10:10", "18:10"],
				duration: { hours: 4 },
			},
		],
	},
	{
		noShardWeekdays: [1, 2], // Monday, Tuesday
		areas: [
			AreaName.PrairieCave,
			AreaName.SacredPond,
			AreaName.VillageOfDreams,
			AreaName.TheGraveyard,
			AreaName.JellyfishCove,
		],
		schedules: [
			{
				from: SHARD_ERUPTION_SCHEDULE_START_DATE,
				times: ["07:40", "13:40", "19:40"],
				duration: { hours: 4 },
			},
			// From 25 November 2026, dangerous shard eruptions gained a fourth eruption and each lasts 3 hours.
			// https://discord.com/channels/575762611111592007/585339436322259003/1575088057755901952
			// https://discord.com/channels/575762611111592007/591777850726547477/1575131262564307056
			// https://discord.com/channels/575762611111592007/575827782144098304/1575220878289928345
			{
				from: skyDate(2026, 11, 25),
				times: ["01:40", "07:40", "13:40", "19:40"],
				duration: { hours: 3 },
			},
		],
	},
	{
		noShardWeekdays: [2, 3], // Tuesday, Wednesday
		areas: [
			AreaName.BirdNest,
			AreaName.TheTreehouse,
			AreaName.VillageOfDreams,
			AreaName.CrabFields,
			AreaName.JellyfishCove,
		],
		schedules: [
			{
				from: SHARD_ERUPTION_SCHEDULE_START_DATE,
				times: ["02:20", "08:20", "14:20"],
				duration: { hours: 4 },
			},
			// From 25 November 2026, dangerous shard eruptions gained a fourth eruption and each lasts 3 hours.
			// https://discord.com/channels/575762611111592007/575827782144098304/1576077415736807455
			{
				from: skyDate(2026, 11, 25),
				times: ["02:20", "08:20", "14:20", "19:20"],
				duration: { hours: 3 },
			},
		],
	},
	{
		noShardWeekdays: [3, 4], // Wednesday, Thursday
		areas: [
			AreaName.SanctuaryIslands,
			AreaName.ElevatedClearing,
			AreaName.HermitValley,
			AreaName.ForgottenArk,
			AreaName.JellyfishCove,
		],
		schedules: [
			{
				from: SHARD_ERUPTION_SCHEDULE_START_DATE,
				times: ["03:30", "09:30", "15:30"],
				duration: { hours: 4 },
			},
			// From 25 November 2026, dangerous shard eruptions gained a fourth eruption and each lasts 3 hours.
			// https://discord.com/channels/575762611111592007/575827924343848960/1576810894288093285
			{
				from: skyDate(2026, 11, 25),
				times: ["03:30", "09:30", "15:30", "19:30"],
				duration: { hours: 3 },
			},
		],
	},
];

const SHARD_ERUPTION_CANCELLATIONS: ReadonlySet<string> = new Set([
	// No shard eruption in Jellyfish Cove during Days of Love 2024 and 2025.
	"2024-02-15",
	"2024-02-25",
	"2025-02-15",
	// No shard eruption in the Forgotten Ark during Days of Bloom 2025.
	"2025-03-29",
	// No shard eruption during Days of Nature 2026.
	"2026-04-11",
]);

const SHARD_ERUPTION_RELOCATIONS: Readonly<Record<string, ShardEruptionArea>> = {
	// This was moved to the Village of Dreams (Hidden Forest shard eruptions were disabled until 0.19.0).
	// https://discord.com/channels/575762611111592007/628684058414678026/1021603498753802270
	"2022-10-07": AreaName.VillageOfDreams,
	// This was moved to The Outer Bailey (Hidden Forest shard eruptions were disabled until 0.19.0).
	// https://discord.com/channels/575762611111592007/628684058414678026/1021603498753802270
	"2022-10-12": AreaName.TheOuterBailey,
	// This was moved to the Prairie Cave (clashed with Days of Feast 2025).
	"2025-12-13": AreaName.PrairieCave,
	// This was moved to the Graveyard (clashed with Days of Fortune 2026).
	"2026-02-13": AreaName.TheGraveyard,
	// This was moved to The Treehouse (clashed with Days of Love 2026).
	"2026-02-15": AreaName.TheTreehouse,
	// This was moved to the Boneyard (clashed with Days of Bloom 2026).
	"2026-03-26": AreaName.Boneyard,
	// This was moved to Sanctuary Islands (clashed with Days of Bloom 2026).
	"2026-03-29": AreaName.SanctuaryIslands,
	// This was moved to the Forgotten Ark (clashed with Days of Sunlight 2026).
	"2026-08-17": AreaName.ForgottenArk,
};

export const ShardMemory = {
	Jellyfish: 0,
	Crab: 1,
	Manta: 2,
	DarkDragon: 3,
	Whale: 4,
	Elder: 5,
} as const satisfies Readonly<Record<string, number>>;

const SHARD_MEMORY_VALUES = Object.values(ShardMemory);
export type ShardMemories = (typeof SHARD_MEMORY_VALUES)[number];

interface ShardEruptionTimestampsData {
	start: Temporal.ZonedDateTime;
	end: Temporal.ZonedDateTime;
}

export interface ShardEruptionData {
	realm: RealmName;
	area: AreaName;
	strong: boolean;
	reward: number;
	memory: ShardMemories | null;
	timestamps: readonly ShardEruptionTimestampsData[];
	infographic: {
		url: string;
		acknowledgement: string;
	};
}

type ShardEruptionTime = readonly [hour: number, minute: number, second: number];

interface ShatteringShardEruptionOptions {
	starts?: readonly ShardEruptionTime[];
	strong?: boolean;
	duration?: Temporal.DurationLike;
}

interface ShatteringShardEruptionData {
	area: AreaName;
	reward: number;
	firstStart: ShardEruptionTime;
	starts?: readonly ShardEruptionTime[];
	strong?: boolean;
	duration?: Temporal.DurationLike;
}

function shatteringShardEruptionData(
	area: AreaName,
	reward: number,
	firstStart: ShardEruptionTime,
	options: ShatteringShardEruptionOptions = {},
): ShatteringShardEruptionData {
	return {
		area,
		reward,
		firstStart,
		...options,
	};
}

const SHATTERING_SHARD_ERUPTIONS = {
	// July 2022.
	"2022-07-11": shatteringShardEruptionData(AreaName.ForgottenArk, 3.5, [1, 30, 0], {
		strong: true,
	}),
	"2022-07-12": shatteringShardEruptionData(AreaName.JellyfishCove, 3.5, [1, 18, 40], {
		strong: true,
	}),
	"2022-07-13": shatteringShardEruptionData(AreaName.PrairieCave, 2, [1, 14, 40], { strong: true }),
	"2022-07-14": shatteringShardEruptionData(AreaName.ForestBrook, 200, [1, 28, 40], {
		duration: { minutes: 96, seconds: 20 },
	}),
	"2022-07-15": shatteringShardEruptionData(AreaName.VillageOfDreams, 2.5, [1, 14, 40], {
		starts: [
			[1, 14, 40],
			[3, 14, 40],
			[5, 14, 40],
			[7, 14, 40],
			[9, 14, 40],
			[11, 14, 40],
			[13, 14, 40],
			[15, 14, 40],
			[17, 3, 40],
			[19, 3, 40],
			[21, 3, 40],
			[23, 3, 40],
		],
	}),
	"2022-07-16": shatteringShardEruptionData(AreaName.CrabFields, 2.5, [1, 5, 40]),
	"2022-07-17": shatteringShardEruptionData(AreaName.JellyfishCove, 3.5, [0, 52, 40]),
	"2022-07-18": shatteringShardEruptionData(AreaName.ButterflyFields, 200, [0, 57, 40]),
	"2022-07-19": shatteringShardEruptionData(AreaName.Boneyard, 2.5, [1, 3, 40], { strong: true }),
	"2022-07-20": shatteringShardEruptionData(AreaName.HermitValley, 3.5, [0, 52, 40], {
		strong: true,
	}),
	"2022-07-21": shatteringShardEruptionData(AreaName.TheBattlefield, 200, [1, 0, 40]),
	"2022-07-22": shatteringShardEruptionData(AreaName.JellyfishCove, 3.5, [1, 3, 40]),
	"2022-07-23": shatteringShardEruptionData(AreaName.SanctuaryIslands, 3.5, [0, 52, 40]),
	"2022-07-24": shatteringShardEruptionData(AreaName.SacredPond, 2.5, [1, 5, 40]),
	"2022-07-25": shatteringShardEruptionData(AreaName.FrozenLake, 200, [0, 57, 40]),
	"2022-07-26": shatteringShardEruptionData(AreaName.TheBattlefield, 200, [1, 0, 40]),
	"2022-07-27": shatteringShardEruptionData(AreaName.StarlightDesert, 200, [0, 57, 40]),
	"2022-07-28": shatteringShardEruptionData(AreaName.TempleOfThePrairie, 200, [1, 0, 40]),
	"2022-07-29": shatteringShardEruptionData(AreaName.Boneyard, 2.5, [1, 3, 40]),
	"2022-07-30": shatteringShardEruptionData(AreaName.HermitValley, 3.5, [0, 52, 40]),
	"2022-07-31": shatteringShardEruptionData(AreaName.CrabFields, 2.5, [1, 5, 40]),

	// August 2022.
	"2022-08-01": shatteringShardEruptionData(AreaName.StarlightDesert, 200, [0, 55, 40]),
	"2022-08-02": shatteringShardEruptionData(AreaName.PrairieVillage, 200, [0, 41, 40]),
	"2022-08-03": shatteringShardEruptionData(AreaName.ForestCourtyard, 200, [0, 55, 40]),
	"2022-08-04": shatteringShardEruptionData(AreaName.FrozenLake, 200, [0, 41, 40]),
	"2022-08-05": shatteringShardEruptionData(AreaName.TheGraveyard, 2, [0, 52, 40]),
	"2022-08-06": shatteringShardEruptionData(AreaName.JellyfishCove, 3.5, [0, 47, 40]),
	"2022-08-07": shatteringShardEruptionData(AreaName.BirdNest, 2.5, [0, 57, 40]),
	"2022-08-08": shatteringShardEruptionData(AreaName.ForestCourtyard, 200, [0, 55, 40]),
	"2022-08-09": shatteringShardEruptionData(AreaName.FrozenLake, 200, [0, 41, 40]),
	"2022-08-10": shatteringShardEruptionData(AreaName.TheOuterBailey, 200, [0, 55, 40]),
	"2022-08-11": shatteringShardEruptionData(AreaName.StarlightDesert, 200, [0, 41, 40]),
	"2022-08-12": shatteringShardEruptionData(AreaName.PrairieCave, 2, [0, 52, 40]),
	"2022-08-13": shatteringShardEruptionData(AreaName.ElevatedClearing, 3.5, [0, 47, 40]),
	"2022-08-14": shatteringShardEruptionData(AreaName.VillageOfDreams, 2.5, [0, 57, 40]),
	"2022-08-15": shatteringShardEruptionData(AreaName.TheOuterBailey, 200, [0, 55, 40]),
	"2022-08-16": shatteringShardEruptionData(AreaName.StarlightDesert, 200, [0, 41, 40]),
	"2022-08-17": shatteringShardEruptionData(AreaName.ButterflyFields, 200, [0, 55, 40]),
	"2022-08-18": shatteringShardEruptionData(AreaName.Boneyard, 0, [0, 41, 40]),
	"2022-08-19": shatteringShardEruptionData(AreaName.VillageOfDreams, 2.5, [0, 52, 40]),
	"2022-08-20": shatteringShardEruptionData(AreaName.ForgottenArk, 3.5, [0, 47, 40]),
	"2022-08-21": shatteringShardEruptionData(AreaName.JellyfishCove, 3.5, [0, 57, 40]),
	"2022-08-22": shatteringShardEruptionData(AreaName.ButterflyFields, 200, [0, 55, 40]),
	"2022-08-23": shatteringShardEruptionData(AreaName.TheBattlefield, 200, [0, 41, 40]),
	"2022-08-24": shatteringShardEruptionData(AreaName.FrozenLake, 200, [0, 55, 40]),
	"2022-08-25": shatteringShardEruptionData(AreaName.TheBattlefield, 200, [0, 41, 40]),
	"2022-08-26": shatteringShardEruptionData(AreaName.JellyfishCove, 3.5, [0, 52, 40]),
	"2022-08-27": shatteringShardEruptionData(AreaName.SanctuaryIslands, 3.5, [0, 47, 40]),
	"2022-08-28": shatteringShardEruptionData(AreaName.TheTreehouse, 3.5, [0, 57, 40]),
	"2022-08-29": shatteringShardEruptionData(AreaName.FrozenLake, 200, [0, 55, 40]),
	"2022-08-30": shatteringShardEruptionData(AreaName.TheBattlefield, 200, [0, 41, 40]),
	"2022-08-31": shatteringShardEruptionData(AreaName.StarlightDesert, 200, [0, 55, 40]),

	// September 2022.
	"2022-09-01": shatteringShardEruptionData(AreaName.TempleOfThePrairie, 200, [0, 58, 40]),
	"2022-09-02": shatteringShardEruptionData(AreaName.SacredPond, 2.5, [0, 44, 40]),
	"2022-09-03": shatteringShardEruptionData(AreaName.HermitValley, 3.5, [0, 59, 40]),
	"2022-09-04": shatteringShardEruptionData(AreaName.CrabFields, 2.5, [1, 4, 40]),
	"2022-09-05": shatteringShardEruptionData(AreaName.StarlightDesert, 200, [0, 59, 40]),
	"2022-09-06": shatteringShardEruptionData(AreaName.PrairieVillage, 200, [0, 58, 40]),
	"2022-09-07": shatteringShardEruptionData(AreaName.ForestBrook, 200, [0, 59, 40]),
	"2022-09-08": shatteringShardEruptionData(AreaName.FrozenLake, 200, [0, 58, 40]),
	"2022-09-09": shatteringShardEruptionData(AreaName.TheGraveyard, 2, [0, 44, 40]),
	"2022-09-10": shatteringShardEruptionData(AreaName.JellyfishCove, 3.5, [0, 59, 40]),
	"2022-09-11": shatteringShardEruptionData(AreaName.BirdNest, 2.5, [1, 5, 40]),
	"2022-09-12": shatteringShardEruptionData(AreaName.ForestBrook, 200, [0, 59, 40]),
	"2022-09-13": shatteringShardEruptionData(AreaName.FrozenLake, 200, [0, 58, 40]),
	"2022-09-14": shatteringShardEruptionData(AreaName.TheOuterBailey, 200, [0, 59, 40]),
	"2022-09-15": shatteringShardEruptionData(AreaName.StarlightDesert, 200, [0, 58, 40]),
	"2022-09-16": shatteringShardEruptionData(AreaName.PrairieCave, 2, [0, 44, 40]),
	"2022-09-17": shatteringShardEruptionData(AreaName.ElevatedClearing, 0, [0, 59, 40]),
	"2022-09-18": shatteringShardEruptionData(AreaName.VillageOfDreams, 2.5, [1, 5, 40]),
	"2022-09-19": shatteringShardEruptionData(AreaName.TheOuterBailey, 200, [0, 59, 40]),
	"2022-09-20": shatteringShardEruptionData(AreaName.StarlightDesert, 200, [0, 58, 40]),
	"2022-09-21": shatteringShardEruptionData(AreaName.ButterflyFields, 200, [0, 59, 40]),
	"2022-09-22": shatteringShardEruptionData(AreaName.FrozenLake, 200, [0, 58, 40]),
	"2022-09-23": shatteringShardEruptionData(AreaName.VillageOfDreams, 2.5, [0, 44, 40]),
	"2022-09-24": shatteringShardEruptionData(AreaName.ForgottenArk, 3.5, [0, 59, 40]),
	"2022-09-25": shatteringShardEruptionData(AreaName.JellyfishCove, 3.5, [1, 5, 40]),
	"2022-09-26": shatteringShardEruptionData(AreaName.ButterflyFields, 200, [0, 59, 40]),
	"2022-09-27": shatteringShardEruptionData(AreaName.TheBattlefield, 200, [0, 58, 40]),
	"2022-09-28": shatteringShardEruptionData(AreaName.FrozenLake, 200, [0, 59, 40]),
	"2022-09-29": shatteringShardEruptionData(AreaName.TheBattlefield, 200, [0, 58, 40]),
	"2022-09-30": shatteringShardEruptionData(AreaName.JellyfishCove, 3.5, [0, 44, 40]),
} as const satisfies Readonly<Record<string, ShatteringShardEruptionData>>;

function shardEruptionStart(
	date: Temporal.ZonedDateTime,
	[hour, minute, second]: ShardEruptionTime,
) {
	return date.with({ hour, minute, second });
}

function shatteringShardEruption(date: Temporal.ZonedDateTime): ShardEruptionData {
	const key = date.toPlainDate().toString() as keyof typeof SHATTERING_SHARD_ERUPTIONS;
	const data = SHATTERING_SHARD_ERUPTIONS[key];
	const duration = data.duration ?? { minutes: 51, seconds: 20 };

	const starts = data.starts
		? data.starts.map((time) => shardEruptionStart(date, time))
		: Array.from({ length: 12 }, (_, index) =>
				shardEruptionStart(date, data.firstStart).add({ hours: index * 2 }),
			);

	return {
		realm: realmForArea(data.area)!,
		area: data.area,
		strong: data.strong ?? date.dayOfWeek >= 5,
		reward: data.reward,
		memory: null,
		infographic: {
			url: resolveShardEruptionAreaURL(data.area),
			acknowledgement: "Clement",
		},
		timestamps: starts.map((start) => ({
			start,
			end: start.add(duration),
		})),
	};
}

function shardEruptionMemory(date: Temporal.ZonedDateTime) {
	const seed = Math.round(epochSeconds(date) / 86_400) * 1_000 + SHARD_ERUPTION_MEMORY_TRIGGER_ID;
	const noise = ((seed & 0xffff) << 13) ^ seed;
	const hash = (Math.imul(Math.imul(noise, 15_731) + 789_221, noise) + 1_376_312_589) & 0x7fffffff;
	const random = Math.fround(1 - Math.fround(hash) / 2 ** 31);
	const index = Math.trunc(Math.fround(random * (SHARD_MEMORY_VALUES.length + 1) - 1));
	return SHARD_MEMORY_VALUES[index] ?? null;
}

export function shardEruption(input: Temporal.ZonedDateTime): ShardEruptionData | null {
	const date = input.withTimeZone(TIME_ZONE).startOfDay();

	if (Temporal.ZonedDateTime.compare(date, SHARD_ERUPTION_START_DATE) < 0) {
		throw new RangeError("Shard eruption dates cannot be before 2022-07-11.");
	}

	if (Temporal.ZonedDateTime.compare(date, SHARD_ERUPTION_SCHEDULE_START_DATE) < 0) {
		return shatteringShardEruption(date);
	}

	const key = date.toPlainDate().toString();

	if (SHARD_ERUPTION_CANCELLATIONS.has(key)) {
		return null;
	}

	const dayOfMonth = date.day;
	const strong = dayOfMonth % 2 === 1;
	const group = strong ? (((dayOfMonth - 1) / 2) % 3) + 2 : (dayOfMonth / 2) % 2;
	const { noShardWeekdays, areas, schedules } = SHARD_ERUPTION_GROUPS[group]!;

	if (noShardWeekdays.includes(date.dayOfWeek)) {
		return null;
	}

	const area = SHARD_ERUPTION_RELOCATIONS[key] ?? areas[(dayOfMonth - 1) % 5]!;

	const { times, duration } = schedules.findLast(
		({ from }) => Temporal.ZonedDateTime.compare(date, from) >= 0,
	)!;

	const timestamps = times.flatMap((time) => {
		const shardPointer = date.withPlainTime(time);

		// The shard eruption will be skipped as it seems the hour is most important rather than the duration.
		// This held true for 09/03/2025, where the first shard eruption did not happen as hour 2 was skipped.
		if (!shardPointer.toPlainTime().equals(time)) {
			return [];
		}

		return [
			{
				start: shardPointer.add({ seconds: 520, milliseconds: 800 }),
				end: shardPointer.add(duration),
			},
		];
	});

	return {
		realm: realmForArea(area)!,
		area,
		strong,
		reward: SHARD_ERUPTION_REWARDS[area],
		memory:
			strong && Temporal.ZonedDateTime.compare(date, SHARD_ERUPTION_MEMORY_START_DATE) >= 0
				? shardEruptionMemory(date)
				: null,
		timestamps,
		infographic: {
			url: resolveShardEruptionAreaURL(area),
			acknowledgement: "Clement",
		},
	};
}

export function resolveShardEruptionMaximumDate(today: Temporal.PlainDate) {
	return today.add({ years: SHARD_ERUPTION_YEARS_AHEAD });
}

export function shardEruptionInformationString(
	{ realm, area, strong, reward, memory, infographic }: ShardEruptionData,
	{ emojis, locale, t }: MessageFormatting,
) {
	const { MISCELLANEOUS_EMOJIS } = emojis;

	const realmMap = `[${t("shard-eruption.realm-area", {
		lng: locale,
		ns: "features",
		realm,
		area,
	})}](${infographic.url})`;

	return `${formatEmoji(strong ? MISCELLANEOUS_EMOJIS.ShardStrong : MISCELLANEOUS_EMOJIS.ShardRegular)} ${realmMap}\n${
		strong
			? resolveCurrencyEmoji({
					emoji: MISCELLANEOUS_EMOJIS.AscendedCandle,
					amount: reward.toLocaleString(locale),
				})
			: `${reward.toLocaleString(locale)} ${formatEmoji(MISCELLANEOUS_EMOJIS.Light)}`
	}${memory === null ? "" : ` | ${t(`shard-memories.${memory}`, { lng: locale, ns: "general" })}`}`;
}

interface ShardEruptionTimestampStringOptions {
	bold?: boolean;
	now: Temporal.ZonedDateTime | undefined;
	timestamp: ShardEruptionTimestampsData;
}

export function shardEruptionTimestampString(
	{ bold = true, now, timestamp: { start, end } }: ShardEruptionTimestampStringOptions,
	{ locale, t }: Pick<MessageFormatting, "locale" | "t">,
) {
	const string = t("time-range", {
		lng: locale,
		ns: "general",
		start: `<t:${epochSeconds(start)}:T>`,
		end: `<t:${epochSeconds(end)}:T>`,
	});

	if (now) {
		if (Temporal.ZonedDateTime.compare(now, end) >= 0) {
			return `~~${string}~~`;
		}

		if (bold && Temporal.ZonedDateTime.compare(now, start) >= 0) {
			return `**${string}**`;
		}
	}

	return string;
}

interface ShardEruptionTimestampsStringOptions {
	bold?: boolean;
	now: Temporal.ZonedDateTime | undefined;
	timestamps: ShardEruptionData["timestamps"];
}

export function shardEruptionTimestampsString(
	{ bold = true, now, timestamps }: ShardEruptionTimestampsStringOptions,
	formatting: Pick<MessageFormatting, "locale" | "t">,
) {
	return timestamps
		.map((timestamp) => shardEruptionTimestampString({ bold, now, timestamp }, formatting))
		.join("\n");
}

interface ShardEruptionContainerData extends MessageFormatting {
	date: Temporal.ZonedDateTime;
	link: string;
	now: Temporal.ZonedDateTime;
}

interface ShardEruptionContainerOptions {
	bold?: boolean;
}

export function shardEruptionContainer(
	{ date, emojis, link, locale, now, t }: ShardEruptionContainerData,
	{ bold = true }: ShardEruptionContainerOptions = {},
): APIContainerComponent {
	const shard = shardEruption(date);
	const formatting = { emojis, locale, t };

	const components: APIComponentInContainer[] = [
		{
			type: ComponentType.TextDisplay,
			content: `## [${new Intl.DateTimeFormat(locale, { timeZone: TIME_ZONE, dateStyle: "full" }).format(date.epochMilliseconds)}](${link})`,
		},
		{
			type: ComponentType.Separator,
			divider: true,
			spacing: SeparatorSpacingSize.Small,
		},
	];

	if (!shard) {
		components.push({
			type: ComponentType.TextDisplay,
			content: t(
				date.toPlainDate().equals(now.toPlainDate())
					? "shard-eruption.no-shard-eruptions-today"
					: "shard-eruption.no-shard-eruptions-not-today",
				{ lng: locale, ns: "features" },
			),
		});

		return { type: ComponentType.Container, components };
	}

	components.push(
		{
			type: ComponentType.TextDisplay,
			content: `${shardEruptionInformationString(shard, formatting)}\n${shardEruptionTimestampsString({ bold, now, timestamps: shard.timestamps }, formatting)}`,
		},
		{ type: ComponentType.MediaGallery, items: [{ media: { url: shard.infographic.url } }] },
		{
			type: ComponentType.TextDisplay,
			content: `-# ${t("infographic-by", { lng: locale, ns: "general", acknowledgement: shard.infographic.acknowledgement })}`,
		},
	);

	return {
		type: ComponentType.Container,
		accent_color: shard.strong ? SHARD_STRONG_COLOUR : SHARD_REGULAR_COLOUR,
		components,
	};
}
