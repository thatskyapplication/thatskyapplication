import { RouteBases, Routes } from "discord-api-types/v10";

const REPLY_TIMEOUT_MILLISECONDS = 10_000 as const;

export async function editReply(applicationId: string, token: string, content: string) {
	const response = await fetch(
		`${RouteBases.api}${Routes.webhookMessage(applicationId, token, "@original")}`,
		{
			method: "PATCH",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({ content, allowed_mentions: {} }),
			signal: AbortSignal.timeout(REPLY_TIMEOUT_MILLISECONDS),
		},
	);

	if (!response.ok) {
		throw new Error(`Discord reply failed (HTTP ${response.status}): ${await response.text()}`);
	}

	await response.body?.cancel();
}
