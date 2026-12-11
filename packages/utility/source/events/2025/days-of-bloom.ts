import { Cosmetic } from "../../cosmetics.js";
import { skyDate } from "../../dates.js";
import { Event } from "../../models/event.js";
import { EventFamilyId, EventId } from "../../utility/event.js";

export default new Event({
	id: EventId.DaysOfBloom2025,
	name: "days-of-bloom",
	family: EventFamilyId.DaysOfBloom,
	start: skyDate(2_025, 3, 24),
	end: skyDate(2_025, 4, 14),
	eventTickets: {
		amount: 5,
		pool: [
			{
				amount: 15,
				start: skyDate(2_025, 3, 24),
				end: skyDate(2_025, 4, 13),
			},
		],
	},
	offer: [
		{
			cosmetic: Cosmetic.BloomRoseJar,
			cost: { eventTickets: 16 },
		},
		{
			cosmetic: Cosmetic.BloomRoseBraidedHair,
			cost: { eventTickets: 28 },
		},
		{
			cosmetic: Cosmetic.BloomRosePetalMask,
			cost: { eventTickets: 36 },
		},
		{
			cosmetic: Cosmetic.BloomRoseEmbroideredCape,
			cost: { money: 14.99 },
		},
	],
});
