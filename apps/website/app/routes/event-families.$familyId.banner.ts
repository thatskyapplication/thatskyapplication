import { type EventFamilyIds, skyEventFamilies } from "@thatskyapplication/utility";
import { bannerResponse } from "~/utility/bucket-object.server.js";
import type { Route } from "./+types/event-families.$familyId.banner.js";

export const loader = async ({ params }: Route.LoaderArgs) => {
	const family = skyEventFamilies().get(Number(params.familyId) as EventFamilyIds);

	if (!family) {
		throw new Response(null, { status: 404 });
	}

	return bannerResponse(`event_families/${family.id}`);
};
