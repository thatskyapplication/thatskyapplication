import { clsx } from "clsx";
import type { TFunction } from "i18next";
import {
	CatalogueCollection,
	type CatalogueSearchTarget,
	CatalogueSearchType,
	type CatalogueWingBuffFilter,
	Cosmetic,
	displayFriendshipTreeVariant,
	type Event,
	type EventFamilyOccurrences,
	type EventIds,
	friendshipTreeFor,
	friendshipTreeToItems,
	type RealmName,
	type Season,
	type SpiritIds,
} from "@thatskyapplication/utility";

const VALID_COSMETICS = new Set(
	Object.values(Cosmetic).filter((value): value is number => typeof value === "number"),
);

const CATALOGUE_COLLECTION_VIEWS = {
	[CatalogueCollection.StarterPacks]: "starter-packs",
	[CatalogueCollection.SecretArea]: "secret-area",
	[CatalogueCollection.ClothingShop]: "clothing-shop",
	[CatalogueCollection.NestingWorkshop]: "nesting-workshop",
	[CatalogueCollection.Loyalty]: "loyalty",
} as const satisfies Readonly<Record<CatalogueCollection, string>>;

export const CARD_CLASS = "rounded-lg border bg-gray-100 p-4 dark:bg-gray-900" as const;
export const LINK_CARD_CLASS = clsx(
	CARD_CLASS,
	"transition-colors hover:bg-gray-100/50 dark:hover:bg-gray-900/50",
);
export const TREE_COLUMN_CLASS = "flex w-60 shrink-0 flex-col justify-end gap-2 sm:w-64" as const;
export const TREE_COLUMN_LABEL_CLASS =
	"line-clamp-2 min-h-10 text-sm font-medium text-gray-900 transition-colors hover:text-gray-600 dark:text-gray-100 dark:hover:text-gray-300" as const;

export function seasonFriendshipTrees(season: Season, seasonal: boolean) {
	const friendshipTrees = [];

	for (const spirit of season.spiritsWithGuide.values()) {
		const tree = friendshipTreeFor(
			spirit,
			seasonal ? "seasonal" : displayFriendshipTreeVariant(spirit),
		);

		if (tree && tree.length > 0) {
			friendshipTrees.push({ spirit, tree });
		}
	}

	return friendshipTrees;
}

export function seasonItemsOutsideFriendshipTrees(
	season: Season,
	trees: ReturnType<typeof seasonFriendshipTrees>,
) {
	const treeCosmetics = new Set<Cosmetic>();

	for (const { tree } of trees) {
		for (const item of friendshipTreeToItems(tree)) {
			for (const cosmetic of item.cosmetics) {
				treeCosmetics.add(cosmetic);
			}
		}
	}

	return season.items.filter((item) =>
		item.cosmetics.some((cosmetic) => !treeCosmetics.has(cosmetic)),
	);
}

export function eventNameWithYear(event: Event, t: TFunction) {
	return `${t(event.name, { ns: "general" })} ${event.start.year}`;
}

export function eventAnchor(eventId: EventIds) {
	return `event-${eventId}`;
}

export function wingBuffsQuery(filter: CatalogueWingBuffFilter, spiritId?: SpiritIds) {
	const query = filter === "all" ? "?view=wing-buffs" : `?view=wing-buffs&filter=${filter}`;
	return spiritId === undefined ? query : `${query}#wing-buff-${spiritId}`;
}

export function spiritQuery(spiritId: SpiritIds, filter?: CatalogueWingBuffFilter) {
	const query = `?view=spirit&spirit=${spiritId}`;
	return filter ? `${query}&wing-buffs=${filter}` : query;
}

export function catalogueTargetQuery(target: CatalogueSearchTarget) {
	switch (target.type) {
		case CatalogueSearchType.Season:
			return `?view=season&season=${target.season.id}`;
		case CatalogueSearchType.Event:
			return `?view=event-family&family=${target.event.family}#${eventAnchor(target.event.id)}`;
		case CatalogueSearchType.EventFamily:
			return `?view=event-family&family=${target.family.id}`;
		case CatalogueSearchType.Spirit:
			return spiritQuery(target.spirit.id);
		case CatalogueSearchType.Collection:
			return `?view=${CATALOGUE_COLLECTION_VIEWS[target.collection]}`;
	}
}

export function eventFamilyYears(occurrences: EventFamilyOccurrences, t: TFunction) {
	const [latest] = occurrences;
	const firstYear = occurrences[occurrences.length - 1]!.start.year;

	return firstYear === latest.start.year
		? String(latest.start.year)
		: t("time-range", {
				ns: "general",
				start: String(firstYear),
				end: String(latest.start.year),
			});
}

export function realmAnchor(realm: RealmName) {
	return `realm-${realm.toLowerCase().replaceAll(" ", "-")}`;
}

export function parseCosmetics(value: FormDataEntryValue | null) {
	if (typeof value !== "string") {
		return null;
	}

	try {
		const parsed: unknown = JSON.parse(value);

		return Array.isArray(parsed) &&
			parsed.length > 0 &&
			parsed.every(
				(cosmetic): cosmetic is number =>
					typeof cosmetic === "number" && VALID_COSMETICS.has(cosmetic),
			)
			? parsed
			: null;
	} catch {
		return null;
	}
}
