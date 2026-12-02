import { context } from "@devvit/web/server";
import type { Toast } from "@devvit/web/shared";
import type { Context } from "hono";
import { megathreadFriendCodes } from "../../features/megathread-friend-codes.js";
import { SUBREDDIT_SKY_CHILDREN_OF_LIGHT } from "../../utility/constants.js";

export async function postMenuMegathreadFriendCodes(c: Context) {
	if (context.subredditName !== SUBREDDIT_SKY_CHILDREN_OF_LIGHT) {
		return c.json({
			showToast: {
				text: "Disallowed subreddit.",
				appearance: "neutral",
			} satisfies Toast,
		});
	}

	await megathreadFriendCodes(true);

	return c.json({
		showToast: {
			text: "Success! Reorder the post to the first slot in community highlights!",
			appearance: "success",
		} satisfies Toast,
	});
}
