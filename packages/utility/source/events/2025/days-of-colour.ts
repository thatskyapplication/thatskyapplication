import { Cosmetic } from "../../cosmetics.js";
import { skyDate } from "../../dates.js";
import { Event } from "../../models/event.js";
import { EventFamilyId, EventId } from "../../utility/event.js";

export default new Event({
	id: EventId.DaysOfColour2025,
	name: "days-of-colour",
	family: EventFamilyId.DaysOfColour,
	start: skyDate(2_025, 5, 26),
	end: skyDate(2_025, 6, 9),
	eventTickets: {
		amount: 5,
		pool: [
			{
				amount: 15,
				start: skyDate(2_025, 5, 26),
				end: skyDate(2_025, 6, 8),
			},
		],
	},
	offer: [
		{
			cosmetic: Cosmetic.RainbowSmock,
			cost: { eventTickets: 42 },
		},
		{
			cosmetic: Cosmetic.RainbowHeadWrap,
			cost: { eventTickets: 20 },
		},
		{
			cosmetic: Cosmetic.RainbowRibbonShawl,
			cost: { money: 14.99 },
		},
		{
			cosmetic: Cosmetic.RainbowFacePaintMask,
			cost: { money: 19.99 },
		},
	],
	offerInfographicURL: true,
});
