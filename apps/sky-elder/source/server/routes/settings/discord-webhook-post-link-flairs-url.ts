import { context, redis } from "@devvit/web/server";
import type { SettingsValidationRequest, SettingsValidationResponse } from "@devvit/web/shared";
import type { Context } from "hono";
import {
	DISCORD_WEBHOOK_URL_REGULAR_EXPRESSION,
	REDIS_POST_FLAIRS_MESSAGE_ID_KEY,
	SUBREDDIT_SKY_CHILDREN_OF_LIGHT,
} from "../../utility/constants.js";

export async function postSettingsDiscordWebhookPostLinkFlairsURL(c: Context) {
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
		await redis.del(REDIS_POST_FLAIRS_MESSAGE_ID_KEY);

		return c.json({
			success: true,
		} satisfies SettingsValidationResponse);
	}

	if (!DISCORD_WEBHOOK_URL_REGULAR_EXPRESSION.test(value)) {
		return c.json({
			success: false,
			error: "Invalid Discord webhook URL provided. Please ensure you are copying correctly!",
		} satisfies SettingsValidationResponse);
	}

	const response = await fetch(value);

	if (!response.ok) {
		return c.json({
			success: false,
			error: "An error was encountered whilst verifying this webhook. Please double-check the URL!",
		} satisfies SettingsValidationResponse);
	}

	return c.json({
		success: true,
	} satisfies SettingsValidationResponse);
}
