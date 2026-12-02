import { redis, settings } from "@devvit/web/server";
import type { OnCommentUpdateRequest } from "@devvit/web/shared";
import {
	ButtonStyle,
	ComponentType,
	MessageFlags,
	SeparatorSpacingSize,
} from "discord-api-types/v10";
import type { HonoRequest } from "hono";
import { userFlairsCheckFlair } from "../../features/user-flairs.js";
import {
	COMMENT_UPDATE_COLOUR,
	REDDIT_BASE_URL,
	SETTINGS_COMMENTS_WEBHOOK_URL,
	SUBREDDIT_SKY_CHILDREN_OF_LIGHT,
} from "../../utility/constants.js";

export async function postTriggersCommentUpdate(req: HonoRequest) {
	const { comment, author, post, previousBody, subreddit } =
		await req.json<OnCommentUpdateRequest>();

	if (!(comment && author && post && subreddit)) {
		throw new Error("Comment, author, post, or subreddit is missing from the request body.");
	}

	if (subreddit.name !== SUBREDDIT_SKY_CHILDREN_OF_LIGHT) {
		return;
	}

	await userFlairsCheckFlair(author);
	const discordWebhookURL = await settings.get(SETTINGS_COMMENTS_WEBHOOK_URL);

	if (typeof discordWebhookURL !== "string") {
		console.warn("Discord webhook URL is not set.");
		return;
	}

	const storedComment = await redis.get(comment.id);

	if (!storedComment) {
		return;
	}

	const date = new Date();
	date.setUTCDate(date.getUTCDate() + 7);

	await Promise.all([
		redis.set(comment.id, comment.body, { expiration: date }),
		fetch(`${discordWebhookURL}?wait=true&with_components=true`, {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
			},
			body: JSON.stringify({
				allowed_mentions: { parse: [] },
				components: [
					{
						type: ComponentType.Container,
						accent_color: COMMENT_UPDATE_COLOUR,
						components: [
							{
								type: ComponentType.Section,
								accessory: {
									type: ComponentType.Button,
									style: ButtonStyle.Link,
									url: `${REDDIT_BASE_URL}${comment.permalink}`,
									label: "View",
								},
								components: [
									{
										type: ComponentType.TextDisplay,
										content: `[u/${author.name}](${author.url}) updated their comment on [${post.title}](${REDDIT_BASE_URL}${post.permalink})`,
									},
								],
							},
							{
								type: ComponentType.TextDisplay,
								content: `### Old\n\n${previousBody}`,
							},
							{
								type: ComponentType.TextDisplay,
								content: `### New\n\n${comment.body}`,
							},
							{
								type: ComponentType.Separator,
								divider: true,
								spacing: SeparatorSpacingSize.Small,
							},
							{
								type: ComponentType.TextDisplay,
								// lastModifiedAt always seems to be -1.
								content: `-# <t:${Math.floor(Date.now() / 1000)}:R> | Karma: ${author.karma.toLocaleString()} | Reports: ${comment.numReports.toLocaleString()}`,
							},
						],
					},
				],
				flags: MessageFlags.IsComponentsV2,
			}),
		}),
	]);
}
