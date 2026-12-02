import { context } from "@devvit/web/server";
import type { SettingsValidationRequest, SettingsValidationResponse } from "@devvit/web/shared";
import type { Context } from "hono";
import { SUBREDDIT_SKY_CHILDREN_OF_LIGHT } from "../../utility/constants.js";

export async function postSettingsMegathreadFriendCodesText(c: Context) {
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

	if (value.length > 1000) {
		return c.json({
			success: false,
			error: "The body must be 1,000 characters or less.",
		} satisfies SettingsValidationResponse);
	}

	return c.json({
		success: true,
	} satisfies SettingsValidationResponse);
}
