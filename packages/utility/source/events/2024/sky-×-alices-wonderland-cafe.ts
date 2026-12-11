import { Cosmetic, CosmeticPackName } from "../../cosmetics.js";
import { skyDate } from "../../dates.js";
import { Event } from "../../models/event.js";
import { EventFamilyId, EventId } from "../../utility/event.js";

export default new Event({
	id: EventId.SkyXAlicesWonderlandCafe2024,
	name: "sky-x-alices-wonderland-cafe",
	family: EventFamilyId.SkyXAlicesWonderlandCafe,
	start: skyDate(2_024, 12, 23),
	end: skyDate(2_025, 1, 13),
	eventTickets: {
		amount: 5,
		pool: [
			{
				amount: 15,
				start: skyDate(2_024, 12, 23),
				end: skyDate(2025, 1, 12),
			},
		],
	},
	offer: [
		{
			cosmetic: Cosmetic.WonderlandStackedHat,
			cost: { eventTickets: 18 },
		},
		{
			cosmetic: Cosmetic.WonderlandFranticHair,
			cost: { eventTickets: 30 },
		},
		{
			cosmetic: Cosmetic.WonderlandTeacupBath,
			cost: { eventTickets: 36 },
		},
		{
			cosmetic: Cosmetic.WonderlandHareHairstyle,
			cost: { candles: 150 },
		},
		{
			cosmetic: [
				Cosmetic.WonderlandPrimrosePinaforeDress,
				Cosmetic.WonderlandPrimrosePinaforeHairAccessory,
			],
			cosmeticDisplay: Cosmetic.WonderlandPrimrosePinaforeDress,
			packName: CosmeticPackName.WonderlandPrimrosePinaforePack,
			cost: { money: 11.99 },
		},
		{
			cosmetic: Cosmetic.WonderlandCafeCorridor,
			cost: { money: 11.99 },
		},
	],
});
