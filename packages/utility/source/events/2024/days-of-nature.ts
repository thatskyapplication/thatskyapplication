import { Cosmetic } from "../../cosmetics.js";
import { skyDate } from "../../dates.js";
import { Event } from "../../models/event.js";
import { EventFamilyId, EventId } from "../../utility/event.js";

export default new Event({
	id: EventId.DaysOfNature2024,
	name: "days-of-nature",
	family: EventFamilyId.DaysOfNature,
	start: skyDate(2_024, 5, 27),
	end: skyDate(2_024, 6, 17),
	eventTickets: {
		amount: 4,
	},
	offer: [
		{
			cosmetic: Cosmetic.OceanMask,
			cost: { eventTickets: 16 },
		},
		{
			cosmetic: Cosmetic.OceanBlueScarf,
			cost: { eventTickets: 40 },
		},
		{
			cosmetic: Cosmetic.NatureWaveCape,
			cost: { money: 19.99 },
		},
		{
			cosmetic: Cosmetic.NatureWaveTouchedHair,
			cost: { money: 6.99 },
		},
	],
});
