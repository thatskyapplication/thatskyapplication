import { deepEqual, equal, notEqual, ok } from "node:assert/strict";
import { test } from "node:test";
import {
	CatalogueCollection,
	type CatalogueSearchEntry,
	catalogueSearch,
	catalogueSearchEntries,
	CatalogueSearchType,
	type CatalogueSpiritSearchEntry,
	catalogueWingBuffNavigation,
	catalogueWingBuffs,
	NESTING_WORKSHOP_ROTATION_COSMETICS,
	nestingWorkshopPropsLine,
	resolveNestingWorkshopItems,
	shouldDisplayCatalogueIntroduction,
	shouldShowCatalogueEverythingButton,
} from "../source/catalogue.js";
import { Cosmetic, WING_BUFFS } from "../source/cosmetics.js";
import { skyDate } from "../source/dates.js";
import { formatEmoji } from "../source/emojis/emoji.js";
import { productionEmojis } from "../source/emojis/index.js";
import { RealmName } from "../source/kingdom/geography.js";
import { spirits } from "../source/kingdom/spirits.js";
import enGB from "../source/locales/en-gb.js";
import { SeasonId } from "../source/season.js";
import { EventId } from "../source/utility/event.js";
import { friendshipTreeToItems, SpiritId } from "../source/utility/spirits.js";

test("The introduction appears only for empty catalogues with the prompt enabled.", () => {
	equal(shouldDisplayCatalogueIntroduction(undefined), true);
	equal(shouldDisplayCatalogueIntroduction({ data: [], display_introduction: true }), true);
	equal(shouldDisplayCatalogueIntroduction({ data: [], display_introduction: false }), false);
	for (const cosmetic of [Cosmetic.ButterflyCharmerCape1, Cosmetic.SassyDrifterWingBuff]) {
		equal(
			shouldDisplayCatalogueIntroduction({ data: [cosmetic], display_introduction: true }),
			false,
		);
		equal(
			shouldDisplayCatalogueIntroduction({ data: [cosmetic], display_introduction: false }),
			false,
		);
	}
});

test("The everything button uses the catalogue default until the user changes it.", () => {
	equal(shouldShowCatalogueEverythingButton(undefined), true);
	equal(shouldShowCatalogueEverythingButton(null), true);
	equal(shouldShowCatalogueEverythingButton({ show_everything_button: true }), true);
	equal(shouldShowCatalogueEverythingButton({ show_everything_button: false }), false);
});

test("Each wing buff appears once in its spirit's friendship tree order.", () => {
	const wingBuffs = new Set<Cosmetic>(WING_BUFFS);
	const { owned, total, sections } = catalogueWingBuffs(wingBuffs);
	const rows = sections.flatMap(({ groups }) => groups.flatMap((group) => group.spirits));
	const buffs = rows.flatMap((row) => row.buffs);

	equal(total, WING_BUFFS.length);
	equal(owned, total);
	equal(buffs.length, total);
	deepEqual(new Set(buffs.map(({ cosmetic }) => cosmetic)), wingBuffs);
	ok(buffs.every((buff) => buff.owned));

	const allSpirits = spirits();
	for (const row of rows) {
		const spirit = allSpirits.get(row.id)!;
		const expected = friendshipTreeToItems(spirit.displayFriendshipTree)
			.flatMap((item) => item.cosmetics)
			.filter((cosmetic) => wingBuffs.has(cosmetic));
		deepEqual(
			row.buffs.map((buff) => buff.cosmetic),
			expected,
			`Spirit ${row.id}`,
		);
	}
});

test("Both ownership filters keep a partially collected spirit and preserve all totals.", () => {
	const data = new Set([
		Cosmetic.ButterflyCharmerWingBuff2,
		Cosmetic.SassyDrifterWingBuff,
		Cosmetic.ButterflyCharmerCape1,
	]);
	const all = catalogueWingBuffs(data);
	equal(all.owned, 2);
	const [standard, seasonal] = all.sections;
	equal(standard.owned, 1);
	equal(seasonal.owned, 1);

	for (const filter of ["owned", "missing"]) {
		const result = catalogueWingBuffs(data, { filter });
		equal(result.owned, all.owned);
		equal(result.total, all.total);
		deepEqual(result.counts, { all: all.total, owned: 2, missing: all.total - 2 });
		const [realms, seasons] = result.sections;
		equal(realms.total, standard.total);
		equal(seasons.total, seasonal.total);
		const prairie = realms.groups.find(
			({ name }) => name === `realms.${RealmName.DaylightPrairie}`,
		);
		deepEqual(prairie?.spirits.find(({ id }) => id === SpiritId.ButterflyCharmer)?.buffs, [
			{ cosmetic: Cosmetic.ButterflyCharmerWingBuff1, owned: false },
			{ cosmetic: Cosmetic.ButterflyCharmerWingBuff2, owned: true },
		]);
		const gratitude = seasons.groups.find(({ name }) => name === `seasons.${SeasonId.Gratitude}`);
		equal(
			gratitude?.spirits.some(({ id }) => id === SpiritId.SassyDrifter),
			filter === "owned",
		);
		equal(
			gratitude?.spirits.some(({ id }) => id === SpiritId.StretchingGuru),
			filter === "missing",
		);
	}
});

test("Wing buff filters omit empty groups and respect the catalogue date.", () => {
	const empty = catalogueWingBuffs(undefined, { filter: "owned" });
	equal(empty.owned, 0);
	ok(empty.sections.every(({ groups }) => groups.length === 0));
	const complete = catalogueWingBuffs(new Set(WING_BUFFS), { filter: "missing" });
	ok(complete.sections.every(({ groups }) => groups.length === 0));
	const early = catalogueWingBuffs(undefined, { date: skyDate(2_019, 7, 18) });
	equal(early.sections[1].total, 0);
	equal(early.total, early.sections[0].total);
});

test("Wing buff navigation stays in the filtered realm or season and skips guides.", () => {
	const data = new Set([Cosmetic.StretchingGuruWingBuff, Cosmetic.ButterflyCharmerWingBuff1]);
	const missing = catalogueWingBuffNavigation(SpiritId.SassyDrifter, "missing", data);
	equal(missing.previous, undefined);
	equal(missing.next?.id, SpiritId.ProvokingPerformer);
	equal(missing.returnTo?.id, SpiritId.SassyDrifter);
	const all = catalogueWingBuffNavigation(SpiritId.SassyDrifter, "all", data);
	equal(all.next?.id, SpiritId.StretchingGuru);
	const owned = catalogueWingBuffNavigation(SpiritId.ButterflyCharmer, "owned", data);
	equal(owned.previous, undefined);
	equal(owned.next, undefined);
	equal(owned.returnTo?.id, SpiritId.ButterflyCharmer);
});

test("Removing a filtered row returns to the next match or the previous one in its group.", () => {
	const data = new Set([Cosmetic.StretchingGuruWingBuff, Cosmetic.PointingCandlemakerWingBuff]);
	const missing = catalogueWingBuffNavigation(SpiritId.StretchingGuru, "missing", data);
	equal(missing.previous?.id, SpiritId.SassyDrifter);
	equal(missing.next?.id, SpiritId.ProvokingPerformer);
	equal(missing.returnTo?.id, SpiritId.ProvokingPerformer);
	const owned = catalogueWingBuffNavigation(SpiritId.RejectingVoyager, "owned", data);
	equal(owned.returnTo?.id, SpiritId.PointingCandlemaker);
});

test("Clearing a whole group falls back to a remaining group or the empty list.", () => {
	const data = new Set([Cosmetic.ButterflyCharmerWingBuff2]);
	const before = catalogueWingBuffNavigation(SpiritId.PointingCandlemaker, "owned", data);
	equal(before.returnTo?.id, SpiritId.ButterflyCharmer);
	const after = catalogueWingBuffNavigation(SpiritId.SassyDrifter, "owned", data);
	equal(after.returnTo?.id, SpiritId.ButterflyCharmer);
	equal(catalogueWingBuffNavigation(SpiritId.SassyDrifter, "owned").returnTo, undefined);
});

const unresolvedKeys: string[] = [];

function resolveName(key: string) {
	let current: unknown = enGB.general;

	for (const part of key.split(".")) {
		current = (current as Record<string, unknown>)[part];
	}

	if (typeof current === "string") {
		return current;
	}

	unresolvedKeys.push(key);
	return key;
}

const entries = catalogueSearchEntries(resolveName, { groupEventFamilies: true });

function names(query: string, limit?: number) {
	return catalogueSearch(entries, query, limit).map(({ name }) => name);
}

function firstTarget(query: string) {
	return catalogueSearch(entries, query, 1)[0]?.target;
}

test("An empty query yields nothing.", () => {
	deepEqual(names(""), []);
	deepEqual(names("   "), []);
});

test("A query with no matches yields nothing.", () => {
	deepEqual(names("zzzzzzzz"), []);
});

test("Queries are trimmed and case-insensitive.", () => {
	deepEqual(names("  season of prophecy  ", 1), ["Season of Prophecy"]);
	deepEqual(names("SEASON OF PROPHECY", 1), ["Season of Prophecy"]);
});

test("An exact name outranks a longer prefix.", () => {
	equal(names("Days of Summer", 1)[0], "Days of Summer");
	equal(names("AURORA", 1)[0], "AURORA");
});

test("A prefix outranks a substring.", () => {
	const [first] = names("Light", 1);
	ok(first?.toUpperCase().startsWith("LIGHT"), `Expected a prefix match, got ${first}.`);
});

test("A name match outranks a keyword match.", () => {
	const results = catalogueSearch(entries, "Prophecy");
	const isNameMatch = ({ name }: CatalogueSearchEntry) => name.toUpperCase().includes("PROPHECY");
	const firstKeywordOnly = results.findIndex((entry) => !isNameMatch(entry));

	ok(firstKeywordOnly > 0, "Expected both name and keyword matches.");
	ok(results.slice(firstKeywordOnly).every((entry) => !isNameMatch(entry)));
});

test("Spirits are searchable by their season and realm.", () => {
	const bySeason = catalogueSearch(entries, "Season of Prophecy").filter(
		({ target }) => target.type === CatalogueSearchType.Spirit,
	);

	ok(bySeason.length > 0, "Expected spirits to match their season name.");

	const byRealm = catalogueSearch(entries, "Daylight Prairie").filter(
		({ target }) => target.type === CatalogueSearchType.Spirit,
	);

	ok(byRealm.length > 0, "Expected spirits to match their realm name.");
});

test("Spirits are searchable by their friend actions.", () => {
	for (const [query, expectedSpiritIds] of [
		["Whisper", [SpiritId.LightmendingLightScholar]],
		["Secret Handshake", [SpiritId.LightmendingLightCatcher]],
	] as const) {
		const results = catalogueSearch(entries, query).filter(
			(entry): entry is CatalogueSpiritSearchEntry =>
				entry.target.type === CatalogueSearchType.Spirit,
		);
		const spiritIds = results.map(({ target }) => target.spirit.id);

		for (const spiritId of expectedSpiritIds) {
			ok(spiritIds.includes(spiritId), `Expected spirit ${spiritId} to match ${query}.`);
		}
	}
});

function assertNewestFirst(starts: readonly Temporal.ZonedDateTime[], subject: string) {
	ok(starts.length > 1, `Expected several ${subject} to match.`);

	for (let index = 1; index < starts.length; index++) {
		ok(
			Temporal.ZonedDateTime.compare(starts[index]!, starts[index - 1]!) <= 0,
			`Expected ${subject} to be indexed newest first.`,
		);
	}
}

test("Seasons are indexed newest first.", () => {
	const starts: Temporal.ZonedDateTime[] = [];

	for (const { target } of catalogueSearch(entries, "Season of")) {
		if (target.type === CatalogueSearchType.Season) {
			starts.push(target.season.start);
		}
	}

	assertNewestFirst(starts, "seasons");
});

test("Events are indexed newest first.", () => {
	const starts: Temporal.ZonedDateTime[] = [];

	for (const { target } of catalogueSearch(entries, "Days of")) {
		if (target.type === CatalogueSearchType.Event) {
			starts.push(target.event.start);
		}
	}

	assertNewestFirst(starts, "events");
});

test("An event name yields one entry for all of its years.", () => {
	deepEqual(names("Days of Sunlight"), ["Days of Sunlight"]);
});

test("A renamed event surfaces each of its names against the same family.", () => {
	const current = firstTarget("Days of Fortune");
	ok(current?.type === CatalogueSearchType.EventFamily);

	const previous = firstTarget("Lunar New Year");
	ok(previous?.type === CatalogueSearchType.EventFamily);

	equal(current.occurrences[0].family, previous.occurrences[0].family);
});

test("The limit caps results and is optional.", () => {
	equal(names("Season of", 5).length, 5);
	ok(names("Season of").length > 5);
});

test("Cosmetic packs are indexed and target where they are sold.", () => {
	equal(names("Journey Pack", 1)[0], "Journey Pack");

	const secretArea = firstTarget("Journey Pack");
	ok(secretArea?.type === CatalogueSearchType.Collection);
	equal(secretArea.collection, CatalogueCollection.SecretArea);

	const starterPack = firstTarget("Red & Blue Starter Pack");
	ok(starterPack?.type === CatalogueSearchType.Collection);
	equal(starterPack.collection, CatalogueCollection.StarterPacks);

	const seasonPack = firstTarget("Roving Snufkin Robe Set");
	ok(seasonPack?.type === CatalogueSearchType.Season);
});

test("Individual purchases are indexed alongside packs.", () => {
	equal(names("Pointed Snufkin Hat", 1)[0], "Pointed Snufkin Hat");

	const hat = firstTarget("Pointed Snufkin Hat");
	ok(hat?.type === CatalogueSearchType.Season);

	equal(names("TGC Guitar Pack", 1)[0], "TGC Guitar Pack");
	equal(names("Little Prince Scarf Cape", 1)[0], "Little Prince Scarf Cape");
});

test("Music sheets are indexed and target where they are offered.", () => {
	const [spiritSheet] = catalogueSearch(entries, "Bounding About", 1);
	ok(spiritSheet?.target.type === CatalogueSearchType.Spirit);
	equal(spiritSheet.target.spirit.id, SpiritId.BirdWhisperer);
	equal(spiritSheet.cosmeticDisplay, Cosmetic.MusicSheetBoundingAbout);

	const eventSheet = firstTarget("Etude No.1");
	ok(eventSheet?.type === CatalogueSearchType.Event);
	equal(eventSheet.event.id, EventId.HarmonyHallGrandOpening2022);
});

test("Other items bought with in-game currency are not indexed.", () => {
	deepEqual(names("Companion Cube"), []);
	deepEqual(names("Stone Single Bench"), []);
});

test("Every entry resolves to a translated name.", () => {
	for (const entry of entries) {
		ok(entry.name.length > 0, "Expected a resolved name.");
	}

	deepEqual(unresolvedKeys, []);
});

test("Only item entries carry a cosmetic to display.", () => {
	const [hat] = catalogueSearch(entries, "Pointed Snufkin Hat", 1);
	ok(hat, "Expected the purchasable entry to be indexed.");
	notEqual(hat.cosmeticDisplay, null);

	const [season] = catalogueSearch(entries, "Season of Prophecy", 1);
	ok(season, "Expected the season entry to be indexed.");
	equal(season.cosmeticDisplay, null);

	const [spirit] = catalogueSearch(entries, "Nightbird Whisperer", 1);
	ok(spirit, "Expected the spirit entry to be indexed.");
	equal(spirit.cosmeticDisplay, null);

	const items = entries.filter(({ cosmeticDisplay }) => cosmeticDisplay !== null);
	ok(items.length > 100, "Expected the index to carry many item entries.");
});

test("Entries are uniquely addressable by target and name.", () => {
	for (const index of [
		entries,
		catalogueSearchEntries(resolveName, { groupEventFamilies: false }),
	]) {
		const keys = index.map((entry) => `${JSON.stringify(entry.target)}${entry.name}`);
		equal(keys.length, new Set(keys).size);
	}
});

test("Entries sharing a bucket keep their index order.", () => {
	const query = "Days of";

	const prefixMatches = entries.filter(({ name }) =>
		name.toUpperCase().startsWith(query.toUpperCase()),
	);

	const ranked = catalogueSearch(entries, query).filter(({ name }) =>
		name.toUpperCase().startsWith(query.toUpperCase()),
	);

	ok(prefixMatches.length > 1, "Expected several prefix matches.");
	deepEqual(ranked, prefixMatches);
});

test("An exact match outranks a keyword match on a caller-supplied list.", () => {
	const custom: CatalogueSearchEntry[] = [
		{ name: "Alpha", keywords: [], cosmeticDisplay: null, target: entries[0]!.target },
		{ name: "Beta", keywords: ["alpha"], cosmeticDisplay: null, target: entries[0]!.target },
	];

	deepEqual(
		catalogueSearch(custom, "alpha").map(({ name }) => name),
		["Alpha", "Beta"],
	);
});

test("Nesting Workshop props share one line and tick the owned ones.", () => {
	const emojis = productionEmojis();
	const formatting = { emojis, locale: "en-GB", t: (key: string) => key };
	const items = resolveNestingWorkshopItems(NESTING_WORKSHOP_ROTATION_COSMETICS.slice(0, 2));
	const tick = formatEmoji(emojis.MISCELLANEOUS_EMOJIS.Yes);
	const line = nestingWorkshopPropsLine(items, formatting);

	equal(line.split(" ").length, items.length);
	ok(!line.includes(tick));
	ok(nestingWorkshopPropsLine(items, formatting, new Set(items[0]!.cosmetics)).includes(tick));
});

test("Every Nesting Workshop rotation cosmetic is a unique Nesting Workshop item.", () => {
	for (const cosmetic of NESTING_WORKSHOP_ROTATION_COSMETICS) {
		equal(
			resolveNestingWorkshopItems([cosmetic]).length,
			1,
			`Cosmetic ${cosmetic} is not in the Nesting Workshop.`,
		);
	}

	equal(
		new Set(resolveNestingWorkshopItems(NESTING_WORKSHOP_ROTATION_COSMETICS)).size,
		NESTING_WORKSHOP_ROTATION_COSMETICS.length,
	);
});
