import { Collection, type ReadonlyCollection } from "@discordjs/collection";
import { isActive, skyNow } from "../../dates.js";
import type { Season } from "../../models/season.js";
import type { GuideSpirit, SeasonalSpirit } from "../../models/spirits.js";
import type { SeasonIds } from "../../season.js";
import {
	type BaseVisit,
	type IndividualSpiritVisit,
	type ReturningIndividualSpiritVisit,
	type ReturningSpiritVisit,
	type SeasonSpiritVisit,
	type TravellingSpiritVisit,
	VisitType,
} from "../../types/index.js";
import type { SpiritIds } from "../../utility/spirits.js";
import Abyss from "./abyss/index.js";
import Assembly from "./assembly/index.js";
import AURORA from "./aurora/index.js";
import Belonging from "./belonging/index.js";
import BlueBird from "./blue-bird/index.js";
import carnival from "./carnival/index.js";
import dearVanGogh from "./dear-van-gogh/index.js";
import Dreams from "./dreams/index.js";
import Duets from "./duets/index.js";
import Enchantment from "./enchantment/index.js";
import Flight from "./flight/index.js";
import Gratitude from "./gratitude/index.js";
import lightmending from "./lightmending/index.js";
import Lightseekers from "./lightseekers/index.js";
import LittlePrince from "./little-prince/index.js";
import migration from "./migration/index.js";
import Moments from "./moments/index.js";
import Moomin from "./moomin/index.js";
import Nesting from "./nesting/index.js";
import NineColouredDeer from "./nine-coloured-deer/index.js";
import Passage from "./passage/index.js";
import pearl from "./pearl/index.js";
import Performance from "./performance/index.js";
import Prophecy from "./prophecy/index.js";
import Radiance from "./radiance/index.js";
import Remembrance from "./remembrance/index.js";
import Revival from "./revival/index.js";
import Rhythm from "./rhythm/index.js";
import Sanctuary from "./sanctuary/index.js";
import Shattering from "./shattering/index.js";
import twoEmbersPart1 from "./two-embers-part-1/index.js";

export const SEASONS: ReadonlyCollection<SeasonIds, Season> = [
	Gratitude,
	Lightseekers,
	Belonging,
	Rhythm,
	Enchantment,
	Sanctuary,
	Prophecy,
	Dreams,
	Assembly,
	LittlePrince,
	Flight,
	Abyss,
	Performance,
	Shattering,
	AURORA,
	Remembrance,
	Passage,
	Moments,
	Revival,
	NineColouredDeer,
	Nesting,
	Duets,
	Moomin,
	Radiance,
	BlueBird,
	twoEmbersPart1,
	migration,
	lightmending,
	carnival,
	dearVanGogh,
	pearl,
].reduce((seasons, season) => seasons.set(season.id, season), new Collection<SeasonIds, Season>());

export const TRAVELLING_DATES: ReadonlyCollection<number, TravellingSpiritVisit> = new Collection<
	number,
	TravellingSpiritVisit
>(
	SEASONS.reduce<TravellingSpiritVisit[]>((travellingDates, season) => {
		for (const spirit of season.spirits.values()) {
			for (const dates of spirit.visits.travelling) {
				travellingDates.push({ ...dates, spiritId: spirit.id, type: VisitType.Travelling });
			}
		}

		return travellingDates;
	}, [])
		.sort((a, b) => Temporal.ZonedDateTime.compare(a.start, b.start))
		.map((dates, index) => [index + 1, dates]),
);

interface ReturningVisitGroup extends BaseVisit<VisitType.Returning> {
	readonly spiritIds: [SpiritIds, ...SpiritIds[]];
}

export const RETURNING_DATES: ReadonlyCollection<number, ReturningSpiritVisit> = new Collection<
	number,
	ReturningSpiritVisit
>(
	SEASONS.reduce<ReturningIndividualSpiritVisit[]>((returningDates, season) => {
		for (const spirit of season.spirits.values()) {
			for (const dates of spirit.visits.returning) {
				returningDates.push({
					...dates,
					spiritId: spirit.id,
					type: VisitType.Returning,
				});
			}
		}

		return returningDates;
	}, [])
		.sort((a, b) => {
			const startComparison = Temporal.ZonedDateTime.compare(a.start, b.start);
			return startComparison === 0 ? Temporal.ZonedDateTime.compare(a.end, b.end) : startComparison;
		})
		.reduce<ReturningVisitGroup[]>((returningDates, { type, start, end, spiritId }) => {
			const previous = returningDates.at(-1);

			if (
				previous &&
				Temporal.ZonedDateTime.compare(previous.start, start) === 0 &&
				Temporal.ZonedDateTime.compare(previous.end, end) === 0
			) {
				previous.spiritIds.push(spiritId);
			} else {
				returningDates.push({ type, start, end, spiritIds: [spiritId] });
			}

			return returningDates;
		}, [])
		.map((dates, index) => [index + 1, dates]),
);

const returningDatesBySpirit = new Collection<
	SpiritIds,
	Collection<number, ReturningSpiritVisit>
>();

for (const [visit, returningDates] of RETURNING_DATES) {
	for (const spiritId of returningDates.spiritIds) {
		returningDatesBySpirit
			.ensure(spiritId, () => new Collection<number, ReturningSpiritVisit>())
			.set(visit, returningDates);
	}
}

const EMPTY_RETURNING_DATES: ReadonlyCollection<number, ReturningSpiritVisit> = new Collection();

export function visitsForSpirit(spiritId: SpiritIds): {
	readonly travelling: ReadonlyCollection<number, TravellingSpiritVisit>;
	readonly returning: ReadonlyCollection<number, ReturningSpiritVisit>;
} {
	return {
		travelling: TRAVELLING_DATES.filter((visit) => visit.spiritId === spiritId),
		returning: returningDatesBySpirit.get(spiritId) ?? EMPTY_RETURNING_DATES,
	};
}

const allVisits: IndividualSpiritVisit[] = [...TRAVELLING_DATES.values()];

for (const { spiritIds, ...returningDate } of RETURNING_DATES.values()) {
	for (const spiritId of spiritIds) {
		allVisits.push({ ...returningDate, spiritId });
	}
}

export const VISITS_ABSENT: ReadonlyCollection<SpiritIds, IndividualSpiritVisit> = allVisits
	.sort((a, b) => Temporal.ZonedDateTime.compare(a.end, b.end))
	.reduce((visits, visit) => {
		visits.delete(visit.spiritId);
		return visits.set(visit.spiritId, visit);
	}, new Collection<SpiritIds, IndividualSpiritVisit>());

const visitsWithSeasons: (IndividualSpiritVisit | SeasonSpiritVisit)[] = [
	...VISITS_ABSENT.values(),
];

for (const season of SEASONS.values()) {
	for (const spirit of season.spirits.values()) {
		if (!VISITS_ABSENT.has(spirit.id)) {
			visitsWithSeasons.push({
				type: VisitType.Season,
				start: season.start,
				end: season.end,
				spiritId: spirit.id,
			});
		}
	}
}

export const VISITS_ABSENT_WITH_SEASONS: ReadonlyCollection<
	SpiritIds,
	IndividualSpiritVisit | SeasonSpiritVisit
> = new Collection(
	visitsWithSeasons
		.sort((a, b) => Temporal.ZonedDateTime.compare(a.end, b.end))
		.map((visit) => [visit.spiritId, visit]),
);

export function skySeasons(date = skyNow()): ReadonlyCollection<SeasonIds, Season> {
	return SEASONS.filter(({ start }) => Temporal.ZonedDateTime.compare(date, start) >= 0);
}

export function currentSeasonalSpirits(
	date = skyNow(),
): ReadonlyCollection<SpiritIds, GuideSpirit | SeasonalSpirit> {
	return skySeasons(date).reduce(
		(spirits, season) => spirits.concat(season.spiritsWithGuide),
		new Collection<SpiritIds, GuideSpirit | SeasonalSpirit>(),
	);
}

export function skyCurrentSeason(date: Temporal.ZonedDateTime) {
	return skySeasons(date).find(({ start, end }) => isActive(start, end, date)) ?? null;
}

export function skyUpcomingSeason(date: Temporal.ZonedDateTime) {
	return SEASONS.find(({ start }) => Temporal.ZonedDateTime.compare(start, date) > 0) ?? null;
}

export function skySeasonsBetween(
	start: Temporal.ZonedDateTime,
	end: Temporal.ZonedDateTime,
): ReadonlyCollection<SeasonIds, Season> {
	return SEASONS.filter(
		(season) =>
			Temporal.ZonedDateTime.compare(season.start, end) < 0 &&
			Temporal.ZonedDateTime.compare(start, season.end) < 0,
	);
}

export function resolveTravellingSpirit(date: Temporal.ZonedDateTime) {
	const travelling = TRAVELLING_DATES.findLast(({ start, end }) => isActive(start, end, date));

	return typeof travelling?.spiritId === "number"
		? currentSeasonalSpirits(date).get(travelling.spiritId)
		: null;
}

export function resolveReturningSpirits(date: Temporal.ZonedDateTime) {
	const returningSpirits = currentSeasonalSpirits(date).filter((spirit) =>
		spirit.isSeasonalSpirit() ? spirit.visit(date).current.returning : false,
	);

	return returningSpirits.size === 0 ? null : returningSpirits;
}
