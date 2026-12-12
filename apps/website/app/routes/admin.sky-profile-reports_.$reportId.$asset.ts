import { isSkyProfileReportAsset, skyProfileReportRoute } from "@thatskyapplication/utility";
import { R2_BUCKET_REPORTS } from "~/config.server.js";
import database from "~/database.server.js";
import { bucketObjectResponse } from "~/utility/bucket-object.server.js";
import { requireAdminAccess } from "~/utility/functions.server.js";
import type { Route } from "./+types/admin.sky-profile-reports_.$reportId.$asset.js";

const SNAPSHOT_CACHE_MAXIMUM_AGE_SECONDS = 86_400 as const;

export const loader = async ({ context, params, request, url }: Route.LoaderArgs) => {
	await requireAdminAccess({ context, request, url });
	const { asset, reportId } = params;
	const id = Number.parseInt(reportId, 10);

	if (!Number.isSafeInteger(id) || id <= 0 || !isSkyProfileReportAsset(asset)) {
		throw new Response(null, { status: 404 });
	}

	const packet = await database
		.selectFrom("sky_profile_reports")
		.select(["banner", "icon"])
		.where("id", "=", id)
		.executeTakeFirst();

	const hash = packet && (asset === "icon" ? packet.icon : packet.banner);

	if (!hash) {
		throw new Response(null, { status: 404 });
	}

	return bucketObjectResponse(
		R2_BUCKET_REPORTS,
		skyProfileReportRoute(id, asset, hash),
		`private, max-age=${SNAPSHOT_CACHE_MAXIMUM_AGE_SECONDS}, immutable`,
	);
};
