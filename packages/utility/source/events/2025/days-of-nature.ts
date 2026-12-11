import { Cosmetic, CosmeticPackName } from "../../cosmetics.js";
import { skyDate } from "../../dates.js";
import { Event } from "../../models/event.js";
import { EventFamilyId, EventId } from "../../utility/event.js";

export default new Event({
	id: EventId.DaysOfNature2025,
	name: "days-of-nature",
	family: EventFamilyId.DaysOfNature,
	start: skyDate(2_025, 4, 28),
	end: skyDate(2_025, 5, 19),
	eventTickets: {
		amount: 5,
		pool: [
			{
				amount: 15,
				start: skyDate(2_025, 4, 28),
				end: skyDate(2_025, 5, 18),
			},
		],
	},
	offer: [
		{
			cosmetic: Cosmetic.OceanWavesOutfit,
			cost: { eventTickets: 49 },
		},
		{
			cosmetic: Cosmetic.OceanMantaHair,
			cost: { eventTickets: 37 },
		},
		{
			cosmetic: [Cosmetic.OceanSeaFoamCape, Cosmetic.OceanSeaFoamBoots],
			cosmeticDisplay: Cosmetic.OceanSeaFoamCape,
			packName: CosmeticPackName.OceanSeaFoamPack,
			cost: { money: 24.99 },
		},
		{
			cosmetic: Cosmetic.OceanWavesMask,
			cost: { money: 19.99 },
		},
	],
	offerInfographicURL: true,
});
