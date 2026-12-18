import type { APIUser, Snowflake } from "@discordjs/core/http-only";
import { CDN, calculateUserDefaultAvatarIndex, type ImageURLOptions } from "@discordjs/rest";
import { isAnimatedHash } from "@thatskyapplication/utility";

const cdn = new CDN();

export function avatarURL(
	user: Pick<APIUser, "id" | "avatar" | "discriminator">,
	options?: Readonly<ImageURLOptions>,
) {
	const index =
		user.discriminator === "0"
			? calculateUserDefaultAvatarIndex(user.id)
			: Number(user.discriminator) % 5;

	return user.avatar
		? cdn.avatar(user.id, user.avatar, {
				extension: isAnimatedHash(user.avatar) ? "avif" : "webp",
				...options,
			})
		: cdn.defaultAvatar(index);
}

export function defaultAvatarURL(userId: Snowflake) {
	return cdn.defaultAvatar(calculateUserDefaultAvatarIndex(userId));
}

export function guildIconURL(guildId: string, icon: string) {
	return cdn.icon(guildId, icon, { extension: isAnimatedHash(icon) ? "avif" : "webp", size: 4096 });
}

export async function writeToClipboard(text: string) {
	if (!navigator.clipboard) {
		throw new Error("Clipboard API is unavailable.");
	}

	await navigator.clipboard.writeText(text);
}

export function isAbortError(error: unknown) {
	return (
		typeof error === "object" && error !== null && "name" in error && error.name === "AbortError"
	);
}

export function hexColour(colour: number) {
	return `#${colour.toString(16).padStart(6, "0")}`;
}

export function parsePage(searchParams: URLSearchParams) {
	const page = Number(searchParams.get("page") ?? 1);
	return Number.isSafeInteger(page) && page > 0 ? page : 1;
}
