import { inspect } from "node:util";
import { reddit, settings } from "@devvit/web/server";
import { type OnPostCreateRequest, T3 } from "@devvit/web/shared";
import {
	type APIComponentInContainer,
	ButtonStyle,
	ComponentType,
	MessageFlags,
	SeparatorSpacingSize,
} from "discord-api-types/v10";
import type { HonoRequest } from "hono";
import { duplicateCheck } from "../../features/duplicate-check.js";
import { redditVideoWithAudio } from "../../features/reddit-video.js";
import { userFlairsCheckFlair } from "../../features/user-flairs.js";
import {
	MAXIMUM_CHARACTER_LIMIT,
	POST_CREATE_COLOUR,
	REDDIT_BASE_URL,
	SETTINGS_POSTS_WEBHOOK_URL,
	SUBREDDIT_SKY_CHILDREN_OF_LIGHT,
} from "../../utility/constants.js";
import { withTimeout } from "../../utility/functions.js";

const UPLOAD_TIMEOUT = 15_000 as const;

function postCreateBody(
	components: APIComponentInContainer[],
	urls: string[],
	footer: string,
	isSpoiler: boolean,
) {
	const containerComponents = [...components];

	// Reddit has a maximum of 20 assets. Discord has a maximum of 10.
	for (let index = 0; index < urls.length; index += 10) {
		const chunk = urls.slice(index, index + 10);

		containerComponents.push({
			type: ComponentType.MediaGallery,
			items: chunk.map((url) => ({ media: { url } })),
		});
	}

	containerComponents.push({
		type: ComponentType.TextDisplay,
		content: footer,
	});

	return JSON.stringify({
		allowed_mentions: { parse: [] },
		components: [
			{
				type: ComponentType.Container,
				accent_color: POST_CREATE_COLOUR,
				components: containerComponents,
				spoiler: isSpoiler,
			},
		],
		flags: MessageFlags.IsComponentsV2,
	});
}

export async function postTriggersPostCreate(req: HonoRequest) {
	const { subreddit, post, author } = await req.json<OnPostCreateRequest>();

	if (!(subreddit && post && author)) {
		throw new Error("Subreddit, post, or author is missing from the request body.");
	}

	if (subreddit.name !== SUBREDDIT_SKY_CHILDREN_OF_LIGHT) {
		return;
	}

	const settled = await Promise.allSettled([userFlairsCheckFlair(author), duplicateCheck(post)]);

	for (const result of settled) {
		if (result.status === "rejected") {
			console.error(result.reason);
		}
	}

	if (post.nsfw) {
		return;
	}

	const discordWebhookURL = await settings.get(SETTINGS_POSTS_WEBHOOK_URL);

	if (typeof discordWebhookURL !== "string") {
		console.warn("Discord webhook URL is not set.");
		return;
	}

	const title = `## ${post.title.replaceAll(/^#+/g, (match) => match.replaceAll("#", String.raw`\#`))}`;
	let authorText = `[u/${author.name}](${author.url}) in [r/${subreddit.name}](${REDDIT_BASE_URL}${subreddit.permalink})`;
	let footer = `-# <t:${Math.floor(post.createdAt / 1000)}:R>`;

	if (post.linkFlair?.text) {
		footer += ` | ${post.linkFlair.text}`;
	}

	const postV2 = await reddit.getPostById(T3(post.id));
	const resolvedPost = postV2.crosspostParentId
		? await reddit.getPostById(postV2.crosspostParentId)
		: postV2;

	if (postV2.crosspostParentId) {
		authorText +=
			author.name === resolvedPost.authorName
				? ` reposted their own post from [r/${resolvedPost.subredditName}](${REDDIT_BASE_URL}/r/${resolvedPost.subredditName})`
				: ` reposted from [r/${resolvedPost.subredditName}](${REDDIT_BASE_URL}/r/${resolvedPost.subredditName}) by [u/${resolvedPost.authorName}](${REDDIT_BASE_URL}/user/${resolvedPost.authorName})`;
	}

	const containerComponents: APIComponentInContainer[] = [
		{
			type: ComponentType.Section,
			accessory: {
				type: ComponentType.Button,
				style: ButtonStyle.Link,
				url: `${REDDIT_BASE_URL}${post.permalink}`,
				label: "View",
			},
			components: [
				{
					type: ComponentType.TextDisplay,
					content: title,
				},
			],
		},
		{
			type: ComponentType.Separator,
			divider: true,
			spacing: SeparatorSpacingSize.Small,
		},
		{
			type: ComponentType.TextDisplay,
			content: authorText,
		},
	];

	const limit = MAXIMUM_CHARACTER_LIMIT - title.length - authorText.length - footer.length;

	// Text may be only new lines which Discord's API trims.
	let text = resolvedPost.body;

	if (text && text.trim().length > 0) {
		if (text.length > limit) {
			text = `${text.slice(0, limit - 3)}...`;
		}

		containerComponents.push({ type: ComponentType.TextDisplay, content: text });
	}

	const urls = [];

	if (resolvedPost.secureMedia?.redditVideo?.fallbackUrl) {
		urls.push(resolvedPost.secureMedia.redditVideo.fallbackUrl);
	} else {
		// This handles single images and galleries.
		for (const galleryMedia of resolvedPost.gallery) {
			urls.push(galleryMedia.url);
		}
	}

	const url = `${discordWebhookURL}?wait=true&with_components=true`;

	try {
		const video = await redditVideoWithAudio(resolvedPost.secureMedia?.redditVideo);

		if (video) {
			const formData = new FormData();

			formData.set(
				"payload_json",
				postCreateBody(containerComponents, ["attachment://video.mp4"], footer, post.isSpoiler),
			);

			formData.set("files[0]", new Blob([video], { type: "video/mp4" }), "video.mp4");

			const response = await withTimeout(
				fetch(url, { method: "POST", body: formData }),
				UPLOAD_TIMEOUT,
				"Uploading the video to Discord took too long.",
			);

			if (!response.ok) {
				throw new Error(
					`Failed to post the video with audio: ${response.status} ${await response.text()}`,
				);
			}

			return;
		}
	} catch (error) {
		console.error(inspect(error).replaceAll(discordWebhookURL, "[webhook]"));
	}

	const response = await fetch(url, {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
		},
		body: postCreateBody(containerComponents, urls, footer, post.isSpoiler),
	});

	if (!response.ok) {
		console.error(`Failed to post to Discord: ${response.status} ${await response.text()}`);
	}
}
