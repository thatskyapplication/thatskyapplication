import { Cosmetic, CosmeticPackName } from "../../cosmetics.js";
import { skyDate } from "../../dates.js";
import { Event } from "../../models/event.js";
import { EventFamilyId, EventId } from "../../utility/event.js";

export default new Event({
	id: EventId.DaysOfMoonlight2024,
	name: "days-of-moonlight",
	family: EventFamilyId.DaysOfMoonlight,
	start: skyDate(2_024, 9, 16),
	end: skyDate(2_024, 9, 30),
	eventTickets: {
		amount: 5,
	},
	offer: [
		{
			cosmetic: Cosmetic.MoonlightBlossomAccessory,
			cost: { eventTickets: 17 },
		},
		{
			cosmetic: Cosmetic.MoonlightLanternDecoration,
			cost: { eventTickets: 32 },
		},
		{
			cosmetic: Cosmetic.MoonlightEarrings,
			cost: { money: 2.99 },
		},
		{
			cosmetic: [Cosmetic.MoonlightFrock, Cosmetic.MoonlightUpdo],
			cosmeticDisplay: Cosmetic.MoonlightFrock,
			packName: CosmeticPackName.MoonlightFrockPack,
			cost: { money: 14.99 },
		},
	],
});
