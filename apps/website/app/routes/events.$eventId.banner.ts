import { type EventIds, skyEvents } from "@thatskyapplication/utility";
import { bannerResponse } from "~/utility/bucket-object.server.js";
import type { Route } from "./+types/events.$eventId.banner.js";

export const loader = async ({ params }: Route.LoaderArgs) => {
	const event = skyEvents().get(Number(params.eventId) as EventIds);

	if (!event) {
		throw new Response(null, { status: 404 });
	}

	return bannerResponse(`events/${event.id}`);
};
