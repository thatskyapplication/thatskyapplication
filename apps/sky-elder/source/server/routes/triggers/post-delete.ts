import type { OnPostDeleteRequest } from "@devvit/web/shared";
import type { HonoRequest } from "hono";
import { userFlairsCheckFlair } from "../../features/user-flairs.js";
import { SUBREDDIT_SKY_CHILDREN_OF_LIGHT } from "../../utility/constants.js";

export async function postTriggersPostDelete(req: HonoRequest) {
	const { author, subreddit } = await req.json<OnPostDeleteRequest>();

	if (!(author && subreddit)) {
		throw new Error("Author or subreddit is missing from the request body.");
	}

	if (subreddit.name !== SUBREDDIT_SKY_CHILDREN_OF_LIGHT) {
		return;
	}

	await userFlairsCheckFlair(author);
}
