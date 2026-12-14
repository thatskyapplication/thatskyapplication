import { type SeasonIds, skySeasons } from "@thatskyapplication/utility";
import { bannerResponse } from "~/utility/bucket-object.server.js";
import type { Route } from "./+types/seasons.$seasonId.banner.js";

export const loader = async ({ params }: Route.LoaderArgs) => {
	const season = skySeasons().get(Number(params.seasonId) as SeasonIds);

	if (!season) {
		throw new Response(null, { status: 404 });
	}

	return bannerResponse(`seasons/${season.id}`);
};
