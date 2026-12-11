import { Cosmetic } from "../../cosmetics.js";
import { skyDate } from "../../dates.js";
import { Event } from "../../models/event.js";
import { EventFamilyId, EventId } from "../../utility/event.js";

export default new Event({
	id: EventId.SkyFest2024,
	name: "skyfest",
	family: EventFamilyId.SkyAnniversary,
	start: skyDate(2_024, 7, 12, 17),
	end: skyDate(2_024, 7, 27),
	eventTickets: {
		amount: 4,
	},
	offer: [
		{
			cosmetic: Cosmetic.SkyFestStarJar,
			cost: { eventTickets: 15 },
		},
		{
			cosmetic: Cosmetic.SkyFest5thAnniversaryTShirt,
			cost: { eventTickets: 10 },
		},
		{
			cosmetic: Cosmetic.SkyFest5thAnniversaryHeadband,
			cost: { eventTickets: 3 },
		},
		{
			cosmetic: Cosmetic.SkyFestJenovaFan,
			cost: { eventTickets: 7 },
		},
		{
			cosmetic: Cosmetic.SkyFestOreoHeadband,
			cost: { money: 4.99 },
		},
		{
			cosmetic: Cosmetic.SkyFestWireframeCape,
			cost: { money: 19.99 },
		},
	],
});
