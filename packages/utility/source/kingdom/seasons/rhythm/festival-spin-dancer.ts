import { Cosmetic, CosmeticCommon } from "../../../cosmetics.js";
import { skyDate } from "../../../dates.js";
import { SeasonalSpirit } from "../../../models/spirits.js";
import { SeasonId } from "../../../season.js";
import { SpiritId } from "../../../utility/spirits.js";
import { AreaName } from "../../geography.js";

export default new SeasonalSpirit({
	id: SpiritId.FestivalSpinDancer,
	seasonId: SeasonId.Rhythm,
	area: AreaName.BirdNest,
	friendshipTrees: {
		seasonal: {
			friendshipTree: [
				[
					{ cosmetic: Cosmetic.EmoteSpinDance1 },
					{ cosmetic: Cosmetic.EmoteSpinDance2, level: 2, seasonPass: true },
				],
				[
					{
						translation: CosmeticCommon.Blessing,
						cosmetic: Cosmetic.FestivalSpinDancerBlessing1,
						cost: { seasonalCandles: 10 },
					},
					{ cosmetic: Cosmetic.MusicSheetSpinningThoughts, seasonPass: true },
				],
				[
					{
						cosmetic: Cosmetic.EmoteSpinDance3,
						cost: { seasonalCandles: 12 },
						level: 3,
					},
					{ cosmetic: Cosmetic.EmoteSpinDance4, level: 4, seasonPass: true },
				],
				[
					{
						translation: CosmeticCommon.Hair,
						cosmetic: Cosmetic.FestivalSpinDancerHair,
						cost: { seasonalCandles: 14 },
					},
					{
						translation: CosmeticCommon.Outfit,
						cosmetic: Cosmetic.FestivalSpinDancerOutfit,
						seasonPass: true,
					},
				],
				[
					{
						translation: CosmeticCommon.SeasonalHeart,
						cosmetic: Cosmetic.FestivalSpinDancerSeasonalHeart,
						cost: { seasonalCandles: 3 },
						seasonPass: true,
					},
				],
			],
		},
		postSeason: {
			friendshipTree: [
				[
					{ cosmetic: Cosmetic.EmoteSpinDance1 },
					{
						cosmetic: Cosmetic.EmoteSpinDance2,
						cost: { hearts: 4 },
						level: 2,
					},
				],
				[
					{
						translation: { key: CosmeticCommon.BlessingMultiple, number: 1 },
						cosmetic: Cosmetic.FestivalSpinDancerBlessing1,
						cost: { candles: 5 },
					},
					{
						cosmetic: Cosmetic.MusicSheetSpinningThoughts,
						cost: { candles: 15 },
					},
					{
						translation: CosmeticCommon.Heart,
						cosmetic: Cosmetic.FestivalSpinDancerSeasonalHeart,
						cost: { candles: 3 },
						regularHeart: true,
					},
				],
				[
					{
						translation: CosmeticCommon.WingBuff,
						cosmetic: Cosmetic.FestivalSpinDancerWingBuff,
						cost: { ascendedCandles: 2 },
					},
				],
				[
					{
						cosmetic: Cosmetic.EmoteSpinDance3,
						cost: { hearts: 5 },
						level: 3,
					},
					{
						cosmetic: Cosmetic.EmoteSpinDance4,
						cost: { hearts: 10 },
						level: 4,
					},
				],
				[
					{
						translation: { key: CosmeticCommon.BlessingMultiple, number: 2 },
						cosmetic: Cosmetic.FestivalSpinDancerBlessing2,
						cost: { candles: 5 },
					},
					{
						translation: CosmeticCommon.Hair,
						cosmetic: Cosmetic.FestivalSpinDancerHair,
						cost: { candles: 34 },
					},
					{
						translation: CosmeticCommon.Prop,
						cosmetic: Cosmetic.FestivalSpinDancerProp,
						cost: { candles: 30 },
					},
				],
				[
					{
						translation: CosmeticCommon.Outfit,
						cosmetic: Cosmetic.FestivalSpinDancerOutfit,
						cost: { candles: 65 },
					},
				],
			],
		},
	},
	visits: {
		travelling: [
			{ start: skyDate(2020, 9, 3), end: skyDate(2020, 9, 7) },
			{ start: skyDate(2021, 10, 14), end: skyDate(2021, 10, 18) },
			{ start: skyDate(2023, 12, 21), end: skyDate(2023, 12, 25) },
			{ start: skyDate(2026, 12, 31), end: skyDate(2027, 1, 4) },
		],
	},
});
