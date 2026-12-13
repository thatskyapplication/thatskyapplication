import type { Snowflake } from "../types/index.js";

export interface Emoji {
	id: Snowflake;
	name: string;
	animated?: boolean;
}

export function formatEmoji(emoji: Emoji) {
	return emoji.animated ? `<a:${emoji.name}:${emoji.id}>` : `<:${emoji.name}:${emoji.id}>`;
}

/**
 * @remarks WebP is preferred for fetching emojis.
 *
 * @see {@link https://docs.discord.com/developers/reference#image-formatting}
 */
export function formatEmojiURL(id: Snowflake, animated = false) {
	return `https://cdn.discordapp.com/emojis/${id}.webp${animated ? "?animated=true" : ""}`;
}

interface CurrencyEmojiOptions {
	emoji: Emoji;
	amount: number | string;
	includeSpaceInEmoji?: boolean;
}

export function resolveCurrencyEmoji({
	emoji,
	amount,
	includeSpaceInEmoji = false,
}: CurrencyEmojiOptions) {
	return `${amount}${includeSpaceInEmoji ? " " : ""}${formatEmoji(emoji)}`;
}
