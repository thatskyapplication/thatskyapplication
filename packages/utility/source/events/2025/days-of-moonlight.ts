import { Cosmetic } from "../../cosmetics.js";
import { skyDate } from "../../dates.js";
import { Event } from "../../models/event.js";
import { EventFamilyId, EventId } from "../../utility/event.js";

export default new Event({
	id: EventId.DaysOfMoonlight2025,
	name: "days-of-moonlight",
	family: EventFamilyId.DaysOfMoonlight,
	start: skyDate(2_025, 9, 29),
	end: skyDate(2_025, 10, 13),
	eventTickets: {
		amount: 5,
		pool: [
			{
				amount: 15,
				start: skyDate(2_025, 9, 29),
				end: skyDate(2_025, 10, 12),
			},
		],
	},
	offer: [
		{
			cosmetic: Cosmetic.MoonlightBasin,
			cost: { candles: 75 },
		},
		{
			cosmetic: Cosmetic.MoonlightBanner,
			cost: { eventTickets: 18 },
		},
		{
			cosmetic: Cosmetic.MoonlightTuftedTail,
			cost: { eventTickets: 42 },
		},
		{
			cosmetic: Cosmetic.MoonlightGarlandCape,
			cost: { money: 14.99 },
		},
	],
});
