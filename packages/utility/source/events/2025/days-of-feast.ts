import { Cosmetic, CosmeticCommon, CosmeticPackName } from "../../cosmetics.js";
import { skyDate } from "../../dates.js";
import { Event } from "../../models/event.js";
import { EventFamilyId, EventId } from "../../utility/event.js";

export default new Event({
	id: EventId.DaysOfFeast2025,
	name: "days-of-feast",
	family: EventFamilyId.DaysOfFeast,
	start: skyDate(2025, 12, 12),
	end: skyDate(2026, 1, 2),
	eventTickets: {
		amount: 5,
		pool: [
			{
				amount: 15,
				start: skyDate(2025, 12, 12),
				end: skyDate(2026, 1, 1),
			},
		],
	},
	offer: [
		{
			cosmetic: Cosmetic.WinterScarfCape,
			cost: { money: 14.99 },
		},
		{
			cosmetic: [Cosmetic.FluffyWinterWearHairAccessory, Cosmetic.FluffyWinterWearShoes],
			cosmeticDisplay: Cosmetic.FluffyWinterWearHairAccessory,
			packName: CosmeticPackName.FluffyWinterWearPack,
			cost: { money: 6.99 },
		},
		{
			cosmetic: Cosmetic.SnowkidAccessory,
			cost: { money: 1.99 },
		},
		{
			translation: CosmeticCommon.Cape,
			cosmetic: Cosmetic.DaysOfFeast2025Cape,
			cost: { eventTickets: 45 },
		},
		{
			translation: CosmeticCommon.Outfit,
			cosmetic: Cosmetic.DaysOfFeast2025Outfit,
			cost: { eventTickets: 39 },
		},
		{
			cosmetic: Cosmetic.HorizontalIceBlock,
			cost: { candles: 11 },
		},
		{
			cosmetic: Cosmetic.VerticalIceBlock,
			cost: { candles: 12 },
		},
		{
			cosmetic: Cosmetic.IceConcaveSlide,
			cost: { candles: 13 },
		},
		{
			cosmetic: Cosmetic.IceConvexSlide,
			cost: { candles: 13 },
		},
		{
			cosmetic: Cosmetic.IceStool,
			cost: { candles: 6 },
		},
		{
			cosmetic: Cosmetic.IceSmallTable,
			cost: { candles: 21 },
		},
	],
});
