import { context, reddit } from "@devvit/web/server";
import type { SettingsValidationRequest, SettingsValidationResponse } from "@devvit/web/shared";
import type { Context } from "hono";
import { SUBREDDIT_SKY_CHILDREN_OF_LIGHT } from "../../utility/constants.js";

export async function postSettingsDuplicateRemovalReasonId(c: Context) {
	if (context.subredditName !== SUBREDDIT_SKY_CHILDREN_OF_LIGHT) {
		return c.json({
			success: false,
			error: "Disallowed subreddit.",
		} satisfies SettingsValidationResponse);
	}

	const { value } = await c.req.json<SettingsValidationRequest<unknown>>();

	if (typeof value !== "string") {
		return c.json({
			success: false,
			error: "This should be a string. This is a bug, please report it!",
		} satisfies SettingsValidationResponse);
	}

	if (value === "") {
		return c.json({
			success: true,
		} satisfies SettingsValidationResponse);
	}

	if (
		!(await reddit.getSubredditRemovalReasons(context.subredditName)).some(
			(removalReason) => removalReason.id === value,
		)
	) {
		return c.json({
			success: false,
			error: "Could not find a matching removal reason.",
		} satisfies SettingsValidationResponse);
	}

	return c.json({
		success: true,
	} satisfies SettingsValidationResponse);
}
