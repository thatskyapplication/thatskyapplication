import { Cosmetic, CosmeticPackName } from "../../cosmetics.js";
import { skyDate } from "../../dates.js";
import { Event } from "../../models/event.js";
import { EventFamilyId, EventId } from "../../utility/event.js";

export default new Event({
	id: EventId.DaysOfStyle2024,
	name: "days-of-style",
	family: EventFamilyId.DaysOfStyle,
	start: skyDate(2_024, 9, 30),
	end: skyDate(2_024, 10, 14),
	eventTickets: {
		amount: 5,
	},
	offer: [
		{
			cosmetic: Cosmetic.StyleDarknessFascinator,
			cost: { eventTickets: 15 },
		},
		{
			cosmetic: Cosmetic.StyleDazzlingDress,
			cost: { eventTickets: 34 },
		},
		{
			cosmetic: [
				Cosmetic.StyleDapperSuit,
				Cosmetic.StyleDapperMonocle,
				Cosmetic.StyleDapperNecktie,
			],
			cosmeticDisplay: Cosmetic.StyleDapperSuit,
			packName: CosmeticPackName.StyleDapperPack,
			cost: { money: 14.99 },
		},
	],
});
