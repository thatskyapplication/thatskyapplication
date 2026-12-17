import { DISCORD_USER_ID_REGEX, USER_CHIP_BATCH_SIZE } from "~/utility/constants.js";
import { requireAdminAccess } from "~/utility/functions.server.js";
import { resolveUserChips } from "~/utility/users.server.js";
import type { Route } from "./+types/admin.user-chips.js";

export const loader = async ({ context, request, url }: Route.LoaderArgs) => {
	await requireAdminAccess({ context, request, url });
	const userIds = url.searchParams.getAll("id");

	if (
		userIds.length === 0 ||
		userIds.length > USER_CHIP_BATCH_SIZE ||
		!userIds.every((userId) => DISCORD_USER_ID_REGEX.test(userId))
	) {
		throw new Response(null, { status: 400 });
	}

	const userChips = await resolveUserChips(userIds);
	return Response.json([...userChips.values()]);
};
