import { Cosmetic } from "../../cosmetics.js";
import { skyDate } from "../../dates.js";
import { Event } from "../../models/event.js";
import { EventFamilyId, EventId } from "../../utility/event.js";

export default new Event({
	id: EventId.DaysOfMusic2024,
	name: "days-of-music",
	family: EventFamilyId.DaysOfMusic,
	start: skyDate(2_024, 11, 25),
	end: skyDate(2_024, 12, 12),
	eventTickets: {
		amount: 4,
		pool: [
			{
				amount: 15,
				start: skyDate(2_024, 11, 25),
				end: skyDate(2_024, 12, 11),
			},
		],
	},
	offer: [
		{
			cosmetic: Cosmetic.MarchingBandCape,
			cost: { eventTickets: 50 },
		},
		{
			cosmetic: Cosmetic.MusicMarchingUniform,
			cost: { money: 9.99 },
		},
		{
			cosmetic: Cosmetic.JamStation,
			cost: { candles: 250 },
		},
		{
			cosmetic: Cosmetic.FledglingUprightPiano,
			cost: { money: 4.99 },
		},
	],
});
