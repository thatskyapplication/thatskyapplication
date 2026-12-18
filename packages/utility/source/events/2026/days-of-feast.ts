import { Cosmetic, CosmeticCommon, CosmeticPackName } from "../../cosmetics.js";
import { skyDate } from "../../dates.js";
import { Event } from "../../models/event.js";
import { EventFamilyId, EventId } from "../../utility/event.js";

export default new Event({
	id: EventId.DaysOfFeast2026,
	name: "days-of-feast",
	family: EventFamilyId.DaysOfFeast,
	start: skyDate(2026, 12, 18),
	end: skyDate(2027, 1, 8),
	eventTickets: {
		amount: 5,
		pool: [
			{
				amount: 15,
				start: skyDate(2026, 12, 18),
				end: skyDate(2027, 1, 7),
			},
		],
	},
	offer: [
		{
			translation: CosmeticCommon.NeckAccessory,
			cosmetic: Cosmetic.DaysOfFeast2026NeckAccessory,
			cost: { eventTickets: 12 },
		},
		{
			translation: CosmeticCommon.Outfit,
			cosmetic: Cosmetic.DaysOfFeast2026Outfit,
			cost: { eventTickets: 27 },
		},
		{
			translation: CosmeticCommon.Cape,
			cosmetic: Cosmetic.DaysOfFeast2026Cape,
			cost: { eventTickets: 39 },
		},
		{
			cosmetic: [
				Cosmetic.WondrousWinterAdornmentCape,
				Cosmetic.WondrousWinterAdornmentHeadAccessory,
			],
			cosmeticDisplay: Cosmetic.WondrousWinterAdornmentCape,
			packName: CosmeticPackName.WondrousWinterAdornment,
			cost: { money: 14.99 },
		},
		{
			cosmetic: Cosmetic.WondrousWinterSnowflake,
			cost: { money: 9.99 },
		},
		{
			cosmetic: Cosmetic.IceSingleBed,
			cost: { candles: 24 },
		},
		{
			cosmetic: Cosmetic.IceConsoleTable,
			cost: { candles: 14 },
		},
		{
			cosmetic: Cosmetic.IceWoodFiredOven,
			cost: { candles: 21 },
		},
		{
			cosmetic: Cosmetic.IceSofaSide,
			cost: { candles: 12 },
		},
	],
});
