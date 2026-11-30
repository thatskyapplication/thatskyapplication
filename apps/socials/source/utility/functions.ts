import { type Facet, RichText } from "@atproto/api";

export function embedLinksInText(text: string, facets: Facet[]): string {
	let result = "";

	for (const segment of new RichText({ text, facets }).segments()) {
		if (segment.link) {
			result += `[${segment.text}](${segment.link.uri})`;
		} else if (segment.mention) {
			result += `[${segment.text}](https://bsky.app/profile/${segment.mention.did})`;
		} else if (segment.tag) {
			const tagText = segment.text.startsWith("#") ? segment.text.slice(1) : segment.text;
			result += `[${segment.text}](https://bsky.app/search?q=%23${encodeURIComponent(tagText)})`;
		} else {
			result += segment.text;
		}
	}

	return result;
}

export function formatBlueskyImageURL(did: string, id: string) {
	return `https://cdn.bsky.app/img/feed_thumbnail/plain/${did}/${id}`;
}

interface BlueskyProfile {
	handle: string;
	displayName?: string;
	avatar?: string;
}

export async function fetchBlueskyProfile(did: string) {
	const response = await fetch(
		`https://public.api.bsky.app/xrpc/app.bsky.actor.getProfile?actor=${did}`,
		{ method: "GET" },
	);

	if (!response.ok) {
		throw await response.json();
	}

	return (await response.json()) as BlueskyProfile;
}
