import { Cosmetic, CosmeticCommon, CosmeticPackName } from "../../cosmetics.js";
import { skyDate } from "../../dates.js";
import { Event } from "../../models/event.js";
import { EventFamilyId, EventId } from "../../utility/event.js";

export default new Event({
	id: EventId.DaysOfNature2026,
	name: "days-of-nature",
	family: EventFamilyId.DaysOfNature,
	start: skyDate(2026, 4, 10),
	end: skyDate(2026, 4, 24),
	eventTickets: {
		amount: 5,
		pool: [
			{
				amount: 15,
				start: skyDate(2026, 4, 10),
				end: skyDate(2026, 4, 23),
			},
		],
	},
	offer: [
		{
			translation: CosmeticCommon.Hair,
			cosmetic: Cosmetic.DaysOfNature2026Hair,
			cost: { eventTickets: 22 },
		},
		{
			translation: { key: CosmeticCommon.PropMultiple, number: 1 },
			cosmetic: Cosmetic.DaysOfNature2026Prop1,
			cost: { eventTickets: 21 },
		},
		{
			translation: { key: CosmeticCommon.PropMultiple, number: 2 },
			cosmetic: Cosmetic.DaysOfNature2026Prop2,
			cost: { eventTickets: 17 },
		},
		{
			cosmetic: [Cosmetic.CharmingCreatureOutfit, Cosmetic.CharmingCreatureHeadAccessory],
			cosmeticDisplay: Cosmetic.CharmingCreatureOutfit,
			packName: CosmeticPackName.CharmingCreaturePack,
			cost: { money: 14.99 },
		},
		{
			cosmetic: Cosmetic.OceanVeilHairAccessory,
			cost: { money: 19.99 },
		},
	],
});
