import { Cosmetic, CosmeticCommon } from "../../cosmetics.js";
import { skyDate } from "../../dates.js";
import { Event } from "../../models/event.js";
import { EventFamilyId, EventId } from "../../utility/event.js";

export default new Event({
	id: EventId.SummerCamping2026,
	name: "summer-camping",
	family: EventFamilyId.SummerCamping,
	start: skyDate(2026, 8, 28),
	end: skyDate(2026, 9, 11),
	eventTickets: {
		amount: 5,
	},
	offer: [
		{
			translation: { key: CosmeticCommon.PropMultiple, number: 1 },
			cosmetic: Cosmetic.SummerCamping2026Prop1,
			cost: { eventTickets: 10 },
		},
		{
			translation: { key: CosmeticCommon.PropMultiple, number: 2 },
			cosmetic: Cosmetic.SummerCamping2026Prop2,
			cost: { eventTickets: 12 },
		},
		{
			translation: { key: CosmeticCommon.PropMultiple, number: 3 },
			cosmetic: Cosmetic.SummerCamping2026Prop3,
			cost: { eventTickets: 12 },
		},
		{
			translation: { key: CosmeticCommon.PropMultiple, number: 4 },
			cosmetic: Cosmetic.SummerCamping2026Prop4,
			cost: { eventTickets: 12 },
		},
		{
			cosmetic: Cosmetic.FeatheryLashMask,
			cost: { money: 1.99 },
		},
	],
});
