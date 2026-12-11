import { Cosmetic } from "../../cosmetics.js";
import { skyDate } from "../../dates.js";
import { Event } from "../../models/event.js";
import { EventFamilyId, EventId } from "../../utility/event.js";

export default new Event({
	id: EventId.DaysOfColour2024,
	name: "days-of-colour",
	family: EventFamilyId.DaysOfColour,
	start: skyDate(2_024, 6, 24),
	end: skyDate(2_024, 7, 8),
	eventTickets: {
		amount: 5,
	},
	offer: [
		{
			cosmetic: Cosmetic.DarkRainbowMask,
			cost: { eventTickets: 32 },
		},
		{
			cosmetic: Cosmetic.ColourGlamCut,
			cost: { eventTickets: 18 },
		},
		{
			cosmetic: Cosmetic.DarkRainbowLoafers,
			cost: { money: 19.99 },
		},
		{
			cosmetic: Cosmetic.ColourBubbleMachine,
			cost: { money: 14.99 },
		},
	],
});
