import { Cosmetic } from "../../cosmetics.js";
import { skyDate } from "../../dates.js";
import { Event } from "../../models/event.js";
import { EventFamilyId, EventId } from "../../utility/event.js";

export default new Event({
	id: EventId.DaysOfSunlight2023,
	name: "days-of-sunlight",
	family: EventFamilyId.DaysOfSunlight,
	start: skyDate(2_023, 9, 11),
	end: skyDate(2_023, 9, 25),
	eventTickets: {
		amount: 6,
	},
	offer: [
		{
			cosmetic: Cosmetic.SunlightPinkBeachTowelCape,
			cost: { eventTickets: 16 },
		},
		{
			cosmetic: Cosmetic.SunlightYellowBeachTowelCape,
			cost: { eventTickets: 18 },
		},
		{
			cosmetic: Cosmetic.SunlightBlueBeachTowelCape,
			cost: { eventTickets: 23 },
		},
		{
			cosmetic: Cosmetic.SunlightChunkySandals,
			cost: { money: 9.99 },
		},
		{
			cosmetic: Cosmetic.SunlightSurfboard,
			cost: { money: 14.99 },
		},
	],
});
