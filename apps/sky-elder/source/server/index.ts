import { createServer, getServerPort, type TaskResponse } from "@devvit/web/server";
import type { TriggerResponse } from "@devvit/web/shared";
import { serve } from "@hono/node-server";
import { type Context, Hono } from "hono";
import { postMenuMegathreadFriendCodes } from "./routes/menu/friend-codes.js";
import { postSchedulerMegathreadFriendCodes } from "./routes/scheduler/megathread-friend-codes.js";
import { postSettingsDiscordWebhookCommentsURL } from "./routes/settings/discord-webhook-comments-url.js";
import { postSettingsDiscordWebhookPostLinkFlairsURL } from "./routes/settings/discord-webhook-post-link-flairs-url.js";
import { postSettingsDiscordWebhookPostsURL } from "./routes/settings/discord-webhook-posts-url.js";
import { postSettingsDiscordWebhookUserLinkFlairsURL } from "./routes/settings/discord-webhook-user-link-flairs-url.js";
import { postSettingsDuplicateRemovalReasonId } from "./routes/settings/duplicate-removal-reason-id.js";
import { postSettingsMegathreadFriendCodesPostFlairId } from "./routes/settings/megathread-friend-codes-post-flair-id.js";
import { postSettingsMegathreadFriendCodesText } from "./routes/settings/megathread-friend-codes-text.js";
import { postSettingsMegathreadFriendCodesTitle } from "./routes/settings/megathread-friend-codes-title.js";
import { postTriggersCommentDelete } from "./routes/triggers/comment-delete.js";
import { postTriggersCommentSubmit } from "./routes/triggers/comment-submit.js";
import { postTriggersCommentUpdate } from "./routes/triggers/comment-update.js";
import { postTriggersPostCreate } from "./routes/triggers/post-create.js";
import { postTriggersPostDelete } from "./routes/triggers/post-delete.js";
import { postTriggersPostFlairUpdate } from "./routes/triggers/post-flair-update.js";
import { postTriggersPostSubmit } from "./routes/triggers/post-submit.js";
import { postTriggersPostUpdate } from "./routes/triggers/post-update.js";

const app = new Hono();

function acknowledge(handler: (req: Context["req"]) => Promise<void>) {
	return async (c: Context) => {
		await handler(c.req);
		return c.json({} satisfies TaskResponse & TriggerResponse);
	};
}

app.post("/internal/menu/megathread-friend-codes", postMenuMegathreadFriendCodes);

app.post(
	"/internal/scheduler/megathread-friend-codes",
	acknowledge(postSchedulerMegathreadFriendCodes),
);

app.post("/internal/settings/discord-webhook-comments-url", postSettingsDiscordWebhookCommentsURL);

app.post(
	"/internal/settings/discord-webhook-post-link-flairs-url",
	postSettingsDiscordWebhookPostLinkFlairsURL,
);

app.post("/internal/settings/discord-webhook-posts-url", postSettingsDiscordWebhookPostsURL);

app.post(
	"/internal/settings/discord-webhook-user-link-flairs-url",
	postSettingsDiscordWebhookUserLinkFlairsURL,
);

app.post("/internal/settings/duplicate-removal-reason-id", postSettingsDuplicateRemovalReasonId);

app.post(
	"/internal/settings/megathread-friend-codes-post-flair-id",
	postSettingsMegathreadFriendCodesPostFlairId,
);

app.post("/internal/settings/megathread-friend-codes-text", postSettingsMegathreadFriendCodesText);

app.post(
	"/internal/settings/megathread-friend-codes-title",
	postSettingsMegathreadFriendCodesTitle,
);

app.post("/internal/triggers/on-comment-delete", acknowledge(postTriggersCommentDelete));
app.post("/internal/triggers/on-comment-submit", acknowledge(postTriggersCommentSubmit));
app.post("/internal/triggers/on-comment-update", acknowledge(postTriggersCommentUpdate));
app.post("/internal/triggers/on-post-create", acknowledge(postTriggersPostCreate));
app.post("/internal/triggers/on-post-delete", acknowledge(postTriggersPostDelete));
app.post("/internal/triggers/on-post-flair-update", acknowledge(postTriggersPostFlairUpdate));
app.post("/internal/triggers/on-post-submit", acknowledge(postTriggersPostSubmit));
app.post("/internal/triggers/on-post-update", acknowledge(postTriggersPostUpdate));

app.onError((error, c) => {
	console.error(error);
	return c.json({ message: error.message }, 500);
});

const server = serve({ fetch: app.fetch, createServer, port: getServerPort() });
server.on("error", (error) => console.error(error));
