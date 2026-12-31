import { Buffer } from "node:buffer";
import { AppBskyRichtextFacet, type Facet, RichText } from "@atproto/api";
import type { APIMessage, APIUser } from "discord-api-types/v10";
import { CHANNEL_NAMES } from "./channels.js";

const TIME_ZONE = "America/Los_Angeles" as const;
const ESCAPED_CHARACTER_OFFSET = 0xe000 as const;

// The SDK keeps closing marks and emoji directly after a link as part of its address.
const TRAILING_SYMBOLS =
	/(?:["'“”‘’«»<>*.,;:!?\]|~]|\p{Extended_Pictographic}|\p{Emoji_Modifier}|\u200D|\uFE0F)+$/u;

export interface MessageText extends Pick<APIMessage, "content"> {
	mentions: Pick<APIUser, "id" | "username">[];
}

export interface PostText {
	text: string;
	facets: Facet[];
}

function timestamp(seconds: string, style = "f") {
	const date = new Date(Number(seconds) * 1_000);
	const options: Intl.DateTimeFormatOptions = { timeZone: TIME_ZONE };

	if (style !== "t" && style !== "T") {
		options.dateStyle = style === "F" ? "full" : "long";
	}

	if (style !== "d" && style !== "D") {
		options.timeStyle = style === "T" || style === "S" ? "medium" : "short";
	}

	const formatted = date.toLocaleString("en-GB", options);
	return options.timeStyle ? `${formatted} PT` : formatted;
}

function removeEmphasis(text: string) {
	let current = text;
	let previous: string;

	do {
		previous = current;

		current = current
			.replaceAll(
				/https?:\/\/\S+|(\*{2,3}|`{1,2})((?:(?!\n\n)[^])+?)\1|\*(?=\S)((?:\*\*|\s+(?:[^\s*]|\*\*)|[^\s*])+?)\*(?!\*)/gi,
				(match, _, long: string | undefined, short: string | undefined) => long ?? short ?? match,
			)
			.replaceAll(
				/https?:\/\/\S+|@[\w.]+|(?<![\w/])(_{1,3})(?!_)(.+?)(?<!_)\1(?!\w)/gi,
				(match, _, inner: string | undefined) => inner ?? match,
			);
	} while (current !== previous);

	return current;
}

function cleanText({ content, mentions }: MessageText, guildId: string) {
	const unknownChannels = new Set<string>();

	const text = content
		.replaceAll(/[\u200B\u2060\u2063\u2800\uFEFF]/g, "")
		.replaceAll(/\r\n?/g, "\n")
		.replaceAll(/```(?:[\w+-]+\n)?([^]+?)```/g, (_, code: string) => code.trim())
		.replaceAll(/\\([!-/:-@[-`{-~])/g, (_, character: string) =>
			String.fromCharCode(ESCAPED_CHARACTER_OFFSET + character.charCodeAt(0)),
		)
		.replaceAll(/ *(?:<a?:\w+:\d+> *)+(?=\))/g, "")
		.replaceAll(/<a?:\w+:\d+>|<@&\d+>|(?<![\w/])@(?:everyone|here)\b/g, " ")
		.replaceAll(/^ *(?:#{1,3}|-#|>{1,3}) +/gm, "")
		.replaceAll(/<(https?:\/\/[^<>\s]+)>/gi, "$1");

	const cleaned = removeEmphasis(text)
		.replaceAll("<id:customize>", "Channels & Roles")
		.replaceAll("<id:guide>", "Server Guide")
		.replaceAll("<id:browse>", "Browse Channels")
		.replaceAll(/<@!?(\d+)>/g, (_, id: string) => {
			const user = mentions.find((mention) => mention.id === id);
			return `@${user?.username ?? "user"}`;
		})
		.replaceAll(/<#(\d+)>/g, (mention, id: string) => {
			const name = CHANNEL_NAMES.get(id);

			if (!name) {
				unknownChannels.add(`${mention} (${id})`);
			}

			return `[#${name}](https://discord.com/channels/${guildId}/${id})`;
		})
		.replaceAll(/(<t:(\d+)(?::[fF])?>)\s*(?:\/{1,2}|[|(])\s*<t:\2:R>\)?/g, "$1")
		.replaceAll(/<t:(\d{1,11})(?::([tTdDfFRsS]))?>/g, (_, seconds: string, style?: string) =>
			timestamp(seconds, style),
		)
		.replaceAll(/[^\S\n]+/g, " ")
		.replaceAll(/ *\n */g, "\n")
		.replaceAll(/\n{3,}/g, "\n\n")
		.replaceAll(/ +([,.;:!?])(?=\s|$)/g, "$1")
		.replaceAll(/[\uE021-\uE07E]/g, (character) =>
			String.fromCharCode(character.charCodeAt(0) - ESCAPED_CHARACTER_OFFSET),
		)
		.trim();

	if (unknownChannels.size > 0) {
		throw new Error(
			`Unknown channels: ${[...unknownChannels].join(", ")}. Add them to channels.ts.`,
		);
	}

	return cleaned;
}

function addAutomaticFacets(text: string, facets: Facet[], offset: number) {
	const richText = new RichText({ text });
	richText.detectFacetsWithoutResolution();

	for (const facet of richText.facets ?? []) {
		if (facet.features.some((feature) => AppBskyRichtextFacet.isMention(feature))) {
			continue;
		}

		const byteStart = offset + facet.index.byteStart;
		let byteEnd = offset + facet.index.byteEnd;
		let { features } = facet;
		const link = features.find((feature) => AppBskyRichtextFacet.isLink(feature));
		const trailing = link?.uri.match(TRAILING_SYMBOLS)?.[0];

		if (link && trailing) {
			byteEnd -= Buffer.byteLength(trailing);
			features = [{ ...link, uri: link.uri.slice(0, -trailing.length) }];
		}

		if (!facets.some(({ index }) => byteStart < index.byteEnd && index.byteStart < byteEnd)) {
			facets.push({ index: { byteStart, byteEnd }, features });
		}
	}
}

export function formatText(message: MessageText, guildId: string): PostText {
	const source = cleanText(message, guildId);
	const facets: Facet[] = [];
	let text = "";
	let cursor = 0;

	for (const match of source.matchAll(
		/\[((?:[^[\]\n]|\[[^[\]\n]*\])*)\]\((https?:\/\/(?:[^()\s]|\([^()\s]*\))+)\)/gi,
	)) {
		const uri = match[2]!;
		const label = match[1]!.trim() || uri;

		text += source.slice(cursor, match.index);
		const byteStart = Buffer.byteLength(text);
		text += label;

		facets.push({
			index: { byteStart, byteEnd: Buffer.byteLength(text) },
			features: [{ $type: "app.bsky.richtext.facet#link", uri }],
		});

		cursor = match.index + match[0].length;
	}

	text += source.slice(cursor);
	addAutomaticFacets(text, facets, 0);

	// The SDK misses links immediately after emoji or punctuation.
	for (const match of text.matchAll(/(?<=[^\s(])https?:\/\/[^\s<>]+/gi)) {
		addAutomaticFacets(match[0], facets, Buffer.byteLength(text.slice(0, match.index)));
	}

	facets.sort((a, b) => a.index.byteStart - b.index.byteStart);

	return {
		text,
		facets: facets.filter((facet) => AppBskyRichtextFacet.validateMain(facet).success),
	};
}
