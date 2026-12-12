import sharp from "sharp";
import { CDN } from "@thatskyapplication/utility";
import { CDN_URL, R2_BUCKET_CDN } from "~/config.server.js";
import database from "~/database.server.js";
import { getRequestSession } from "~/middleware/session.js";
import { bucketObject } from "~/utility/bucket-object.server.js";
import type { Route } from "./+types/me.sky-profile_.icon.js";

const ICON_CACHE_CONTROL = "private, no-cache" as const;
const ICON_SIZE = 256 as const;
const cdn = new CDN(CDN_URL);

export const loader = async ({ context }: Route.LoaderArgs) => {
	const discordUser = getRequestSession(context).get("discord_user");

	if (!discordUser) {
		throw new Response(null, { status: 401 });
	}

	const skyProfile = await database
		.selectFrom("sky_profiles")
		.select("icon")
		.where("user_id", "=", discordUser.id)
		.executeTakeFirst();

	if (!skyProfile?.icon) {
		throw new Response(null, { status: 404 });
	}

	const { body } = await bucketObject(
		R2_BUCKET_CDN,
		cdn.skyProfileIconRoute(discordUser.id, skyProfile.icon),
	);

	const still = await sharp(await body.transformToByteArray())
		.resize(ICON_SIZE, ICON_SIZE, { fit: "cover" })
		.webp()
		.toBuffer();

	return new Response(new Uint8Array(still), {
		headers: { "Cache-Control": ICON_CACHE_CONTROL, "Content-Type": "image/webp" },
	});
};
