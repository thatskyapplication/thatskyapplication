import { Cosmetic, CosmeticCommon } from "../../cosmetics.js";
import { skyDate } from "../../dates.js";
import { Event } from "../../models/event.js";
import { EventFamilyId, EventId } from "../../utility/event.js";

export default new Event({
	id: EventId.DaysOfLove2025,
	name: "days-of-love",
	family: EventFamilyId.DaysOfLove,
	start: skyDate(2_025, 2, 10),
	end: skyDate(2_025, 2, 24),
	eventTickets: {
		amount: 4,
		pool: [
			{
				amount: 15,
				start: skyDate(2_025, 2, 10),
				end: skyDate(2_025, 2, 23),
			},
		],
	},
	offer: [
		{
			cosmetic: Cosmetic.DaysOfLoveVioletCrystal,
			cost: { eventTickets: 14 },
		},
		{
			cosmetic: Cosmetic.DaysOfLoveBraids,
			cost: { eventTickets: 35 },
		},
		{
			translation: CosmeticCommon.PurpleDye,
			cosmetic: Cosmetic.DaysOfLovePurpleDye,
			cost: { eventTickets: 10 },
		},
		{
			cosmetic: Cosmetic.DaysOfLoveAmethystAccessory,
			cost: { money: 2.99 },
		},
		{
			cosmetic: Cosmetic.DaysOfLoveAmethystTippedTails,
			cost: { money: 6.99 },
		},
	],
});
