import { Cosmetic, CosmeticCommon, CosmeticPackName } from "../../cosmetics.js";
import { skyDate } from "../../dates.js";
import { Event } from "../../models/event.js";
import { EventFamilyId, EventId } from "../../utility/event.js";

export default new Event({
	id: EventId.DaysOfFortune2025,
	name: "days-of-fortune",
	family: EventFamilyId.DaysOfFortune,
	start: skyDate(2_025, 1, 27),
	end: skyDate(2_025, 2, 10),
	eventTickets: {
		amount: 5,
		pool: [
			{
				amount: 15,
				start: skyDate(2_025, 1, 27),
				end: skyDate(2_025, 2, 9),
			},
		],
	},
	offer: [
		{
			cosmetic: Cosmetic.MusicSheetDragonDance,
			cost: { eventTickets: 8 },
		},
		{
			translation: CosmeticCommon.RedDye,
			cosmetic: Cosmetic.FortuneRedDye,
			cost: { eventTickets: 10 },
		},
		{
			cosmetic: Cosmetic.FortuneSnakeMask,
			cost: { eventTickets: 14 },
		},
		{
			cosmetic: Cosmetic.FortuneSnakeOutfit,
			cost: { eventTickets: 36 },
		},
		{
			cosmetic: Cosmetic.FortuneVerticalPoster,
			cost: { candles: 5 },
		},
		{
			cosmetic: Cosmetic.FortuneCandleFlags,
			cost: { candles: 10 },
		},
		{
			cosmetic: Cosmetic.FortunePlant,
			cost: { candles: 20 },
		},
		{
			cosmetic: Cosmetic.FortuneHandFan,
			cost: { money: 4.99 },
		},
		{
			cosmetic: [Cosmetic.FortuneSnakeCoif, Cosmetic.FortuneSnakeCloak],
			cosmeticDisplay: Cosmetic.FortuneSnakeCloak,
			packName: CosmeticPackName.FortuneSnakePack,
			cost: { money: 19.99 },
		},
	],
});
