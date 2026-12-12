import { type SeasonIds, skySeasons } from "@thatskyapplication/utility";
import { R2_BUCKET_CDN } from "~/config.server.js";
import { bucketObjectResponse } from "~/utility/bucket-object.server.js";
import type { Route } from "./+types/seasons.$seasonId.banner.js";

const BANNER_CACHE_CONTROL = "public, max-age=3600" as const;

export const loader = async ({ params }: Route.LoaderArgs) => {
	const season = skySeasons().get(Number(params.seasonId) as SeasonIds);

	if (!season) {
		throw new Response(null, { status: 404 });
	}

	return bucketObjectResponse(
		R2_BUCKET_CDN,
		`seasons/${season.id}/banner.avif`,
		BANNER_CACHE_CONTROL,
	);
};
