import { Cosmetic } from "../../cosmetics.js";
import { skyDate } from "../../dates.js";
import { Event } from "../../models/event.js";
import { EventFamilyId, EventId } from "../../utility/event.js";

export default new Event({
	id: EventId.DaysOfMischief2024,
	name: "days-of-mischief",
	family: EventFamilyId.DaysOfMischief,
	start: skyDate(2_024, 10, 21),
	end: skyDate(2_024, 11, 11),
	eventTickets: {
		amount: 5,
	},
	offer: [
		{
			cosmetic: Cosmetic.MischiefStarSticker,
			cost: { eventTickets: 16 },
		},
		{
			cosmetic: Cosmetic.MischiefCauldron,
			cost: { eventTickets: 36 },
		},
		{
			cosmetic: Cosmetic.MischiefSpiderBun,
			cost: { eventTickets: 22 },
		},
		{
			cosmetic: Cosmetic.MischiefRavenFeatheredCloak,
			cost: { money: 17.99 },
		},
		{
			cosmetic: Cosmetic.MischiefWitheredBroom,
			cost: { money: 19.99 },
		},
	],
});
