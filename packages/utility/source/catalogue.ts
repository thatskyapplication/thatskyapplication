import { type APITextDisplayComponent, ComponentType } from "discord-api-types/v10";
import type { Kysely } from "kysely";
import { Cosmetic, CosmeticPackName, MUSIC_SHEETS, WING_BUFFS } from "./cosmetics.js";
import type { Packet } from "./database/index.js";
import type { DB } from "./database/schema.js";
import { skyNow } from "./dates.js";
import { type Emoji, formatEmoji, resolveCurrencyEmoji } from "./emojis/emoji.js";
import { skyEventFamilies, skyEvents } from "./events/index.js";
import { REALM_SPIRITS, REALMS } from "./kingdom/realms/index.js";
import { skySeasons } from "./kingdom/seasons/index.js";
import { spirits } from "./kingdom/spirits.js";
import type { EventFamily, EventFamilyOccurrences } from "./models/event-family.js";
import type { Event } from "./models/event.js";
import type { Realm } from "./models/realm.js";
import type { Season } from "./models/season.js";
import type { Spirit } from "./models/spirits.js";
import { NotificationType } from "./notifications.js";
import type { MessageFormatting } from "./types/index.js";
import {
	type CostEntry,
	resolveAllCosmeticsFromItems,
	resolveOfferFromItems,
} from "./utility/functions.js";
import {
	friendshipTreeToItems,
	type Item,
	type ItemCost,
	type SpiritIds,
} from "./utility/spirits.js";

export const NESTING_WORKSHOP_MAXIMUM_PROPS = 6 as const;

const starterPackItems = resolveOfferFromItems([
	{
		cosmetic: Cosmetic.MobileCape,
		cost: { money: 4.99 },
	},
	{
		cosmetic: [
			Cosmetic.SwitchBlueCape,
			Cosmetic.SwitchRedCape,
			Cosmetic.VesselFlute,
			Cosmetic.ElvishHairstyle,
		],
		cosmeticDisplay: Cosmetic.SwitchRedCape,
		packName: CosmeticPackName.NintendoSwitchPack,
		cost: { money: 29.99 },
	},
]);

export const STARTER_PACKS = {
	items: starterPackItems,
	allCosmetics: resolveAllCosmeticsFromItems(starterPackItems),
} as const;

const secretAreaItems = resolveOfferFromItems([
	{
		cosmetic: Cosmetic.FoundersCape,
		cost: { money: 29.99 },
	},
	{
		cosmetic: Cosmetic.TGCGuitar,
		cost: { money: 29.99 },
	},
	{
		cosmetic: [Cosmetic.JourneyCape, Cosmetic.JourneyHood, Cosmetic.JourneyMask],
		cosmeticDisplay: Cosmetic.JourneyCape,
		packName: CosmeticPackName.JourneyPack,
		cost: { money: 24.99 },
	},
	{
		cosmetic: [
			Cosmetic.TranscendentJourneyCape,
			Cosmetic.TranscendentJourneyHood,
			Cosmetic.TranscendentJourneyMask,
		],
		cosmeticDisplay: Cosmetic.TranscendentJourneyCape,
		packName: CosmeticPackName.TranscendentJourneyPack,
		cost: { money: 24.99 },
	},
	{
		cosmetic: Cosmetic.TGCWireframeCape,
		cost: { money: 19.99 },
	},
	{
		cosmetic: [Cosmetic.FlOwCape, Cosmetic.FlOwFlower],
		cosmeticDisplay: Cosmetic.FlOwCape,
		packName: CosmeticPackName.FlOwPack,
		cost: { money: 14.99 },
	},
]);

export const SECRET_AREA = {
	items: secretAreaItems,
	allCosmetics: resolveAllCosmeticsFromItems(secretAreaItems),
} as const;

const clothingShopItems = resolveOfferFromItems([
	{
		cosmetic: Cosmetic.CompanionCube,
		cost: { candles: 50 },
	},
]);

export const CLOTHING_SHOP = {
	items: clothingShopItems,
	allCosmetics: resolveAllCosmeticsFromItems(clothingShopItems),
} as const;

const nestingWorkshopItems = resolveOfferFromItems([
	{ cosmetic: Cosmetic.StoneSingleBench, cost: { candles: 8 } },
	{ cosmetic: Cosmetic.StoneWoodFiredOven, cost: { ascendedCandles: 35 } },
	{ cosmetic: Cosmetic.StoneTallCube, cost: { candles: 11 } },
	{ cosmetic: Cosmetic.StoneSingleBed, cost: { hearts: 24 } },
	{ cosmetic: Cosmetic.StoneChair, cost: { candles: 16 } },
	{ cosmetic: Cosmetic.StoneSmallTable, cost: { candles: 20 } },
	{ cosmetic: Cosmetic.DecorPillowOneColour, cost: { candles: 8 } },
	{ cosmetic: Cosmetic.StoneTallShelf, cost: { ascendedCandles: 15 } },
	{ cosmetic: Cosmetic.StoneBench, cost: { candles: 60 } },
	{ cosmetic: Cosmetic.StoneDesk, cost: { candles: 50 } },
	{ cosmetic: Cosmetic.DecorPillowTwoColour, cost: { candles: 12 } },
	{ cosmetic: Cosmetic.SmallSolidRug, cost: { candles: 13 } },
	{ cosmetic: Cosmetic.StoneArmchair, cost: { hearts: 10 } },
	{ cosmetic: Cosmetic.StoneConsoleTable, cost: { candles: 45 } },
	{ cosmetic: Cosmetic.DecorFoldedCloth, cost: { candles: 10 } },
	{ cosmetic: Cosmetic.SmallStripesRug, cost: { candles: 18 } },
	{ cosmetic: Cosmetic.StoneLoveseat, cost: { hearts: 33 } },
	{ cosmetic: Cosmetic.StoneRoundDiningTable, cost: { hearts: 18 } },
	{ cosmetic: Cosmetic.StonePlantStand, cost: { hearts: 12 } },
	{ cosmetic: Cosmetic.SmallClassicRug, cost: { hearts: 8 } },
	{ cosmetic: Cosmetic.StoneSofaCorner, cost: { candles: 25 } },
	{ cosmetic: Cosmetic.StoneSquareDiningTable, cost: { hearts: 23 } },
	{ cosmetic: Cosmetic.StoneWallSconce, cost: { ascendedCandles: 8 } },
	{ cosmetic: Cosmetic.SmallHalfCircleRug, cost: { candles: 23 } },
	{ cosmetic: Cosmetic.StoneSofaSide, cost: { candles: 20 } },
	{ cosmetic: Cosmetic.StoneLongDiningTable, cost: { hearts: 33 } },
	{ cosmetic: Cosmetic.StoneSmallBathtub, cost: { hearts: 25 } },
	{ cosmetic: Cosmetic.MediumSolidRug, cost: { candles: 40 } },
	{ cosmetic: Cosmetic.StoneFigurine, cost: { ascendedCandles: 99 } },
	{ cosmetic: Cosmetic.StoneKitchenDrawers, cost: { candles: 25 } },
	{ cosmetic: Cosmetic.StoneCoffeeTable, cost: { ascendedCandles: 28 } },
	{ cosmetic: Cosmetic.StoneCandleLight, cost: { ascendedCandles: 16 } },
	{ cosmetic: Cosmetic.MediumStripesRug, cost: { candles: 50 } },
	{ cosmetic: Cosmetic.InstrumentStand, cost: { ascendedCandles: 33 } },
	{ cosmetic: Cosmetic.StoneWallPotRack, cost: { candles: 25 } },
	{ cosmetic: Cosmetic.StoneClosedBox, cost: { candles: 10 } },
	{ cosmetic: Cosmetic.StoneWashstand, cost: { candles: 40 } },
	{ cosmetic: Cosmetic.MediumDiamondsRug, cost: { hearts: 18 } },
	{ cosmetic: Cosmetic.MusicPlayer, cost: { ascendedCandles: 66 } },
	{ cosmetic: Cosmetic.StoneEmptyBox, cost: { candles: 10 } },
	{ cosmetic: Cosmetic.StoneWallMirror, cost: { candles: 30 } },
	{ cosmetic: Cosmetic.MediumArgyleRug, cost: { hearts: 20 } },
	{ cosmetic: Cosmetic.StoneWallMugRack, cost: { candles: 20 } },
	{ cosmetic: Cosmetic.StoneWallTowelRack, cost: { candles: 15 } },
	{ cosmetic: Cosmetic.MediumCircleRug, cost: { candles: 70 } },
	{ cosmetic: Cosmetic.StoneKitchenCabinet, cost: { candles: 40 } },
	{ cosmetic: Cosmetic.StoneWallShelf, cost: { candles: 10 } },
	{ cosmetic: Cosmetic.LargeSolidRug, cost: { candles: 80 } },
	{ cosmetic: Cosmetic.StoneKitchenStove, cost: { ascendedCandles: 25 } },
	{ cosmetic: Cosmetic.StoneWideCube, cost: { candles: 10 } },
	{ cosmetic: Cosmetic.LargeBathtub, cost: { hearts: 45 } },
	{ cosmetic: Cosmetic.LargeCircleRug, cost: { candles: 90 } },
	{ cosmetic: Cosmetic.HangingMask, cost: { ascendedCandles: 33 } },
	{ cosmetic: Cosmetic.CandleStand, cost: { ascendedCandles: 6 } },
	{ cosmetic: Cosmetic.StoneSmallCube, cost: { candles: 9 } },
	{ cosmetic: Cosmetic.BedroomChair, cost: { candles: 13 } },
	{ cosmetic: Cosmetic.BedroomTallTable, cost: { candles: 14 } },
	{ cosmetic: Cosmetic.Crate, cost: { candles: 6 } },
	{ cosmetic: Cosmetic.Bed, cost: { candles: 22 } },
	{ cosmetic: Cosmetic.ConsoleTable, cost: { candles: 13 } },
	{ cosmetic: Cosmetic.PaintingSet, cost: { candles: 8 } },
	{ cosmetic: Cosmetic.RockingChair, cost: { candles: 11 } },
	{ cosmetic: Cosmetic.Desk, cost: { candles: 12 } },
	{ cosmetic: Cosmetic.OilLamp, cost: { candles: 14 } },
]);

export const NESTING_WORKSHOP = {
	items: nestingWorkshopItems,
	allCosmetics: resolveAllCosmeticsFromItems(nestingWorkshopItems),
} as const;

export function resolveNestingWorkshopItems(cosmetics: readonly number[]) {
	return cosmetics
		.map((cosmetic) => nestingWorkshopItems.find((item) => item.cosmetics.includes(cosmetic)))
		.filter((item) => item !== undefined);
}

export const NestingWorkshopRotationCategory = {
	RugsAndPillows: 0,
	TablesFurnitureAndStorage: 1,
	ChairsAndBeds: 2,
	CookingCountersAndBathing: 3,
	WallMountedLightsPlantsAndDecorations: 4,
} as const satisfies Readonly<Record<string, number>>;

export const NESTING_WORKSHOP_ROTATION_CATEGORY_VALUES = Object.values(
	NestingWorkshopRotationCategory,
);

export type NestingWorkshopRotationCategories =
	(typeof NESTING_WORKSHOP_ROTATION_CATEGORY_VALUES)[number];

export const NestingWorkshopRotationCategoryToCosmetics = {
	[NestingWorkshopRotationCategory.RugsAndPillows]: [
		Cosmetic.SmallSolidRug,
		Cosmetic.SmallStripesRug,
		Cosmetic.SmallClassicRug,
		Cosmetic.MediumSolidRug,
		Cosmetic.MediumStripesRug,
		Cosmetic.MediumDiamondsRug,
		Cosmetic.MediumArgyleRug,
		Cosmetic.MediumCircleRug,
		Cosmetic.LargeSolidRug,
		Cosmetic.LargeCircleRug,
		Cosmetic.DecorPillowOneColour,
		Cosmetic.DecorPillowTwoColour,
		Cosmetic.DecorFoldedCloth,
	],
	[NestingWorkshopRotationCategory.TablesFurnitureAndStorage]: [
		Cosmetic.StoneSmallTable,
		Cosmetic.StoneCoffeeTable,
		Cosmetic.StoneConsoleTable,
		Cosmetic.StoneRoundDiningTable,
		Cosmetic.StoneSquareDiningTable,
		Cosmetic.StoneLongDiningTable,
		Cosmetic.StoneDesk,
		Cosmetic.BedroomTallTable,
		Cosmetic.ConsoleTable,
		Cosmetic.Desk,
		Cosmetic.StoneTallShelf,
	],
	[NestingWorkshopRotationCategory.ChairsAndBeds]: [
		Cosmetic.StoneChair,
		Cosmetic.StoneArmchair,
		Cosmetic.StoneBench,
		Cosmetic.StoneLoveseat,
		Cosmetic.StoneSofaSide,
		Cosmetic.StoneSofaCorner,
		Cosmetic.BedroomChair,
		Cosmetic.RockingChair,
		Cosmetic.Bed,
	],
	[NestingWorkshopRotationCategory.CookingCountersAndBathing]: [
		Cosmetic.StoneWoodFiredOven,
		Cosmetic.StoneKitchenStove,
		Cosmetic.StoneKitchenCabinet,
		Cosmetic.StoneKitchenDrawers,
		Cosmetic.StoneSmallCube,
		Cosmetic.StoneTallCube,
		Cosmetic.StoneSmallBathtub,
		Cosmetic.LargeBathtub,
		Cosmetic.StoneWashstand,
	],
	[NestingWorkshopRotationCategory.WallMountedLightsPlantsAndDecorations]: [
		Cosmetic.StoneWallPotRack,
		Cosmetic.StoneWallMugRack,
		Cosmetic.StoneWallTowelRack,
		Cosmetic.StoneWallMirror,
		Cosmetic.StoneCandleLight,
		Cosmetic.CandleStand,
		Cosmetic.StoneWallSconce,
		Cosmetic.OilLamp,
		Cosmetic.StoneClosedBox,
		Cosmetic.StoneEmptyBox,
		Cosmetic.Crate,
		Cosmetic.PaintingSet,
		Cosmetic.StonePlantStand,
	],
} as const satisfies Readonly<Record<NestingWorkshopRotationCategories, readonly Cosmetic[]>>;

export const NESTING_WORKSHOP_ROTATION_COSMETICS =
	NESTING_WORKSHOP_ROTATION_CATEGORY_VALUES.flatMap(
		(category) => NestingWorkshopRotationCategoryToCosmetics[category],
	);

const loyaltyItems = resolveOfferFromItems([
	{
		cosmetic: Cosmetic.SunflowerHeadband,
		cost: { loyalty: 10 },
	},
	{
		cosmetic: Cosmetic.SpringCloverSprout,
		cost: { loyalty: 20 },
	},
	{
		cosmetic: Cosmetic.SunflowerNeckTie,
		cost: { loyalty: 50 },
	},
	{
		cosmetic: Cosmetic.SunflowerDress,
		cost: { loyalty: 150 },
	},
]);

export const LOYALTY = {
	items: loyaltyItems,
	allCosmetics: resolveAllCosmeticsFromItems(loyaltyItems),
} as const;

export interface CatalogueProgress {
	readonly owned: number;
	readonly total: number;
}

export function fetchCataloguePacket(database: Kysely<DB>, userId: string) {
	return database
		.selectFrom("catalogue")
		.selectAll()
		.where("user_id", "=", userId)
		.executeTakeFirst();
}

export function shouldDisplayCatalogueIntroduction(
	catalogue: Pick<Packet<"catalogue">, "data" | "display_introduction"> | undefined,
) {
	return !catalogue || (catalogue.display_introduction && catalogue.data.length === 0);
}

export function shouldShowCatalogueEverythingButton(
	catalogue: Pick<Packet<"catalogue">, "show_everything_button"> | null | undefined,
) {
	return catalogue?.show_everything_button ?? true;
}

export function hideCatalogueIntroduction(database: Kysely<DB>, userId: string) {
	return database
		.insertInto("catalogue")
		.values({ user_id: userId, display_introduction: false })
		.onConflict((oc) => oc.column("user_id").doUpdateSet({ display_introduction: false }))
		.execute();
}

export function catalogueProgress(
	items: Iterable<Item>,
	data: ReadonlySet<number> = new Set(),
): CatalogueProgress {
	const cosmetics = new Set<number>();

	for (const item of items) {
		for (const cosmetic of item.cosmetics) {
			cosmetics.add(cosmetic);
		}
	}

	return { owned: cosmetics.intersection(data).size, total: cosmetics.size };
}

export function cataloguePercentage({ owned, total }: CatalogueProgress) {
	if (total === 0) {
		return null;
	}

	if (owned >= total) {
		return 100;
	}

	if (owned === 0) {
		return 0;
	}

	return Math.min(99, Math.max(1, Math.round((owned / total) * 100)));
}

export function catalogueComplete({ owned, total }: CatalogueProgress) {
	return total > 0 && owned >= total;
}

const WING_BUFF_IDS: ReadonlySet<Cosmetic> = new Set(WING_BUFFS);
export const CATALOGUE_WING_BUFF_FILTERS = ["all", "owned", "missing"] as const;
export type CatalogueWingBuffFilter = (typeof CATALOGUE_WING_BUFF_FILTERS)[number];

function matchesWingBuffFilter(filter: CatalogueWingBuffFilter, owned: boolean) {
	return filter === "all" || (filter === "owned" ? owned : !owned);
}

export function catalogueWingBuffs(
	data: ReadonlySet<number> = new Set(),
	{ date = skyNow(), filter }: { date?: Temporal.ZonedDateTime; filter?: string | null } = {},
) {
	const selected = CATALOGUE_WING_BUFF_FILTERS.find((value) => value === filter) ?? "all";

	function section(origins: Iterable<Realm | Season>) {
		const groups = [];
		let owned = 0;
		let total = 0;

		for (const origin of origins) {
			const entries = [];
			let groupOwned = 0;
			let groupTotal = 0;

			for (const spirit of origin.spirits.values()) {
				const buffs = spirit.allCosmetics
					.filter((cosmetic) => WING_BUFF_IDS.has(cosmetic))
					.map((cosmetic) => ({ cosmetic, owned: data.has(cosmetic) }));

				if (buffs.length === 0) {
					continue;
				}

				const count = buffs.filter((buff) => buff.owned).length;
				groupOwned += count;
				groupTotal += buffs.length;

				if (buffs.some((buff) => matchesWingBuffFilter(selected, buff.owned))) {
					entries.push({ id: spirit.id, buffs });
				}
			}

			owned += groupOwned;
			total += groupTotal;

			if (entries.length > 0) {
				groups.push({
					name: "name" in origin ? `realms.${origin.name}` : `seasons.${origin.id}`,
					owned: groupOwned,
					total: groupTotal,
					spirits: entries,
				});
			}
		}

		return { groups, owned, total };
	}

	const standard = section(REALMS);
	const seasonal = section(skySeasons(date).values());
	const owned = standard.owned + seasonal.owned;
	const total = standard.total + seasonal.total;

	return {
		filter: selected,
		counts: { all: total, owned, missing: total - owned },
		owned,
		total,
		sections: [
			{ title: "catalogue.standard-spirits", ...standard },
			{ title: "catalogue.seasonal-spirits", ...seasonal },
		],
	} as const;
}

export function catalogueWingBuffNavigation(
	spiritId: SpiritIds,
	filter: CatalogueWingBuffFilter,
	data: ReadonlySet<number> = new Set(),
	date = skyNow(),
) {
	const origins = [...REALMS, ...skySeasons(date).values()];
	const originIndex = origins.findIndex((origin) => origin.spirits.has(spiritId));
	const origin = origins[originIndex];
	if (!origin) {
		return { filter, previous: undefined, next: undefined, returnTo: undefined };
	}

	const matches = (spirit: Spirit) =>
		spirit.allCosmetics.some(
			(cosmetic) =>
				WING_BUFF_IDS.has(cosmetic) && matchesWingBuffFilter(filter, data.has(cosmetic)),
		);
	const members = [...origin.spirits.values()];
	const index = members.findIndex(({ id }) => id === spiritId);
	const current = members[index]!;
	const previous = members.slice(0, index).findLast(matches);
	const next = members.slice(index + 1).find(matches);
	let returnTo = matches(current) ? current : (next ?? previous);

	for (let position = originIndex + 1; position < origins.length && !returnTo; position++) {
		for (const spirit of origins[position]!.spirits.values()) {
			if (matches(spirit)) {
				returnTo = spirit;
				break;
			}
		}
	}

	for (let position = originIndex - 1; position >= 0 && !returnTo; position--) {
		for (const spirit of origins[position]!.spirits.values()) {
			if (matches(spirit)) {
				returnTo = spirit;
			}
		}
	}

	return { filter, previous, next, returnTo };
}

export function partitionItemCosts(items: Iterable<Item>, data: ReadonlySet<number> = new Set()) {
	const obtained: ItemCost[] = [];
	const remaining: ItemCost[] = [];
	const seen = new Set<string>();

	for (const { cosmetics, cost } of items) {
		if (!cost) {
			continue;
		}

		const key = cosmetics.toSorted((a, b) => a - b).join(",");

		if (seen.has(key)) {
			continue;
		}

		seen.add(key);
		(cosmetics.every((cosmetic) => data.has(cosmetic)) ? obtained : remaining).push(cost);
	}

	return { obtained, remaining };
}

export function catalogueSpiritItems(spirits: Iterable<Spirit>): readonly Item[] {
	const items: Item[] = [];

	for (const spirit of spirits) {
		items.push(...friendshipTreeToItems(spirit.displayFriendshipTree));
	}

	return items;
}

export function collectSpiritCosmetics(spirits: Iterable<Spirit>): Set<number> {
	const cosmetics = new Set<number>();

	for (const spirit of spirits) {
		for (const cosmetic of spirit.allCosmetics) {
			cosmetics.add(cosmetic);
		}
	}

	return cosmetics;
}

export function catalogueSeasonItems(seasons: Iterable<Season>): readonly Item[] {
	const items: Item[] = [];

	for (const season of seasons) {
		items.push(...catalogueSpiritItems(season.spiritsWithGuide.values()), ...season.items);
	}

	return items;
}

export function catalogueEventItems(events: Iterable<Event>): readonly Item[] {
	const items: Item[] = [];

	for (const event of events) {
		items.push(...event.offer);
	}

	return items;
}

export function catalogueItems(date = skyNow()): readonly Item[] {
	return [
		...catalogueSpiritItems(REALM_SPIRITS.values()),
		...catalogueSeasonItems(skySeasons(date).values()),
		...catalogueEventItems(skyEvents(date).values()),
		...STARTER_PACKS.items,
		...SECRET_AREA.items,
		...CLOTHING_SHOP.items,
		...NESTING_WORKSHOP.items,
		...LOYALTY.items,
	];
}

export enum CatalogueSearchType {
	Season = 0,
	Event = 1,
	Spirit = 2,
	Collection = 3,
	EventFamily = 4,
}

export enum CatalogueCollection {
	StarterPacks = 0,
	SecretArea = 1,
	ClothingShop = 2,
	NestingWorkshop = 3,
	Loyalty = 4,
}

export const CatalogueCollectionToLocaleKey = {
	[CatalogueCollection.StarterPacks]: "features:catalogue.starter-packs",
	[CatalogueCollection.SecretArea]: "features:catalogue.secret-area",
	[CatalogueCollection.ClothingShop]: "features:catalogue.clothing-shop",
	[CatalogueCollection.NestingWorkshop]: `general:occurrences.${NotificationType.NestingWorkshop}`,
	[CatalogueCollection.Loyalty]: "features:catalogue.loyalty",
} as const satisfies Readonly<Record<CatalogueCollection, string>>;

export type CatalogueSearchTarget =
	| { readonly type: CatalogueSearchType.Season; readonly season: Season }
	| { readonly type: CatalogueSearchType.Event; readonly event: Event }
	| {
			readonly type: CatalogueSearchType.EventFamily;
			readonly family: EventFamily;
			readonly occurrences: EventFamilyOccurrences;
	  }
	| { readonly type: CatalogueSearchType.Spirit; readonly spirit: Spirit }
	| { readonly type: CatalogueSearchType.Collection; readonly collection: CatalogueCollection };

export function spiritOriginTranslationKey(spirit: Spirit) {
	return spirit.isSeasonalSpirit() || spirit.isGuideSpirit()
		? (`seasons.${spirit.seasonId}` as const)
		: (`realms.${spirit.realm}` as const);
}

export type CatalogueSearchTargetWithoutEventFamily = Exclude<
	CatalogueSearchTarget,
	{ readonly type: CatalogueSearchType.EventFamily }
>;

export interface CatalogueSearchEntry<
	Target extends CatalogueSearchTarget = CatalogueSearchTarget,
> {
	readonly name: string;
	readonly keywords: readonly string[];
	readonly cosmeticDisplay: Cosmetic | null;
	readonly target: Target;
}

export type CatalogueSpiritSearchTarget = Extract<
	CatalogueSearchTarget,
	{ readonly type: CatalogueSearchType.Spirit }
>;

export type CatalogueSpiritSearchEntry = CatalogueSearchEntry<CatalogueSpiritSearchTarget>;

export function catalogueSpiritSearchEntries(
	resolveName: (key: string) => string,
	date = skyNow(),
): readonly CatalogueSpiritSearchEntry[] {
	return spirits(date).map((spirit) => {
		const keywords = [...spirit.keywords, resolveName(spiritOriginTranslationKey(spirit))];

		if (spirit.isStandardSpirit() || spirit.isSeasonalSpirit()) {
			if (spirit.action) {
				keywords.push(spirit.action);
			}
		}

		return {
			name: resolveName(`spirits.${spirit.id}`),
			keywords,
			cosmeticDisplay: null,
			target: { type: CatalogueSearchType.Spirit, spirit },
		};
	});
}

function isIndexed({ cosmetics, cost }: Item) {
	return cost?.money !== undefined || (cosmetics.length === 1 && MUSIC_SHEETS.has(cosmetics[0]));
}

function itemEntries(
	items: Iterable<Item>,
	target: CatalogueSearchTarget,
	targetName: string | null,
	resolveName: (key: string) => string,
): CatalogueSearchEntry[] {
	const entries: CatalogueSearchEntry[] = [];

	for (const item of items) {
		if (!isIndexed(item)) {
			continue;
		}

		const name = resolveName(item.translation.key);

		if (name !== targetName) {
			entries.push({ name, keywords: [], cosmeticDisplay: item.cosmeticDisplay, target });
		}
	}

	return entries;
}

interface CatalogueSearchEntriesOptions<GroupEventFamilies extends boolean> {
	readonly date?: Temporal.ZonedDateTime;
	readonly groupEventFamilies: GroupEventFamilies;
}

export function catalogueSearchEntries(
	resolveName: (key: string) => string,
	options: CatalogueSearchEntriesOptions<true>,
): readonly CatalogueSearchEntry[];

export function catalogueSearchEntries(
	resolveName: (key: string) => string,
	options: CatalogueSearchEntriesOptions<false>,
): readonly CatalogueSearchEntry<CatalogueSearchTargetWithoutEventFamily>[];

export function catalogueSearchEntries(
	resolveName: (key: string) => string,
	{ date = skyNow(), groupEventFamilies }: CatalogueSearchEntriesOptions<boolean>,
): readonly CatalogueSearchEntry[] {
	const entries: CatalogueSearchEntry[] = [];

	for (const season of [...skySeasons(date).values()].reverse()) {
		const name = resolveName(`seasons.${season.id}`);
		const target = { type: CatalogueSearchType.Season, season } as const;
		entries.push({ name, keywords: [], cosmeticDisplay: null, target });
		entries.push(...itemEntries(season.items, target, name, resolveName));
	}

	if (groupEventFamilies) {
		for (const family of skyEventFamilies(date).values()) {
			for (const [name, occurrences] of family.names) {
				entries.push({
					name: resolveName(name),
					keywords: [],
					cosmeticDisplay: null,
					target: { type: CatalogueSearchType.EventFamily, family, occurrences },
				});
			}
		}
	}

	for (const event of [...skyEvents(date).values()].reverse()) {
		const name = groupEventFamilies ? null : resolveName(event.name);
		const target = { type: CatalogueSearchType.Event, event } as const;

		if (name !== null) {
			entries.push({ name, keywords: [], cosmeticDisplay: null, target });
		}

		entries.push(...itemEntries(event.offer, target, name, resolveName));
	}

	const spiritEntries = catalogueSpiritSearchEntries(resolveName, date);
	entries.push(...spiritEntries);

	for (const { name, target } of spiritEntries) {
		entries.push(
			...itemEntries(
				friendshipTreeToItems(target.spirit.displayFriendshipTree),
				target,
				name,
				resolveName,
			),
		);
	}

	for (const [collection, { items }] of [
		[CatalogueCollection.StarterPacks, STARTER_PACKS],
		[CatalogueCollection.SecretArea, SECRET_AREA],
		[CatalogueCollection.ClothingShop, CLOTHING_SHOP],
		[CatalogueCollection.NestingWorkshop, NESTING_WORKSHOP],
		[CatalogueCollection.Loyalty, LOYALTY],
	] as const) {
		entries.push(
			...itemEntries(
				items,
				{ type: CatalogueSearchType.Collection, collection },
				null,
				resolveName,
			),
		);
	}

	return entries;
}

export function catalogueSearch<Entry extends Pick<CatalogueSearchEntry, "keywords" | "name">>(
	entries: readonly Entry[],
	query: string,
	limit?: number,
): readonly Entry[] {
	const normalisedQuery = query.trim().toUpperCase();

	if (normalisedQuery.length === 0) {
		return [];
	}

	const exactMatches: Entry[] = [];
	const prefixMatches: Entry[] = [];
	const nameMatches: Entry[] = [];
	const keywordMatches: Entry[] = [];

	for (const entry of entries) {
		const name = entry.name.toUpperCase();

		if (name === normalisedQuery) {
			exactMatches.push(entry);
		} else if (name.startsWith(normalisedQuery)) {
			prefixMatches.push(entry);
		} else if (name.includes(normalisedQuery)) {
			nameMatches.push(entry);
		} else if (entry.keywords.some((keyword) => keyword.toUpperCase().includes(normalisedQuery))) {
			keywordMatches.push(entry);
		}
	}

	return [...exactMatches, ...prefixMatches, ...nameMatches, ...keywordMatches].slice(0, limit);
}

export function costEntryEmoji(
	entry: CostEntry,
	{
		EventIdToEventTicketEmoji,
		MISCELLANEOUS_EMOJIS,
		seasonalCandleEmoji,
		seasonalHeartEmoji,
	}: MessageFormatting["emojis"],
): Emoji | null {
	switch (entry.type) {
		case "money":
			return null;
		case "candles":
			return MISCELLANEOUS_EMOJIS.Candle;
		case "hearts":
			return MISCELLANEOUS_EMOJIS.Heart;
		case "ascendedCandles":
			return MISCELLANEOUS_EMOJIS.AscendedCandle;
		case "loyalty":
			return MISCELLANEOUS_EMOJIS.Loyalty;
		case "seasonalCandles":
			return seasonalCandleEmoji(entry.seasonId);
		case "seasonalHearts":
			return seasonalHeartEmoji(entry.seasonId);
		case "eventTickets":
			return EventIdToEventTicketEmoji[entry.eventId] ?? MISCELLANEOUS_EMOJIS.EventTicket;
	}
}

export function resolveCostToString(
	cost: readonly CostEntry[],
	{ emojis, locale }: Pick<MessageFormatting, "emojis" | "locale">,
) {
	return cost.map((entry) => {
		const emoji = costEntryEmoji(entry, emojis);

		return emoji
			? resolveCurrencyEmoji({ emoji, amount: entry.amount.toLocaleString(locale) })
			: `$${entry.amount.toLocaleString(locale, { minimumFractionDigits: 2 })} `;
	});
}

export function itemName(
	{ translation: { key, level, number } }: Pick<Item, "translation">,
	t: MessageFormatting["t"],
	locale?: string,
) {
	return t(key, { lng: locale, ns: "general", number, level });
}

export function nestingWorkshopPropsLine(
	items: readonly Item[],
	{ emojis, locale, t }: MessageFormatting,
	data?: ReadonlySet<number>,
) {
	const { itemEmoji, MISCELLANEOUS_EMOJIS } = emojis;

	return items
		.map((item) => {
			const emoji = itemEmoji(item);
			const prop = emoji ? formatEmoji(emoji) : itemName(item, t, locale);

			return item.cosmetics.every((cosmetic) => data?.has(cosmetic))
				? `${prop}${formatEmoji(MISCELLANEOUS_EMOJIS.Yes)}`
				: prop;
		})
		.join(" ");
}

export function nestingWorkshopPropsTextDisplay(
	heading: string,
	items: readonly Item[],
	formatting: MessageFormatting,
	data?: ReadonlySet<number>,
): APITextDisplayComponent {
	const props =
		items.length > 0
			? nestingWorkshopPropsLine(items, formatting, data)
			: formatting.t("none", { lng: formatting.locale, ns: "general" });

	return {
		type: ComponentType.TextDisplay,
		content: `### ${heading}\n\n${props}`,
	};
}
