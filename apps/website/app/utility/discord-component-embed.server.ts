import {
	type APIComponentEmbedContainer,
	type APIComponentInEmbedContainer,
	type APIContainerComponent,
	type APITextDisplayComponent,
	ComponentType,
} from "@discordjs/core/http-only";
import { WEBSITE_URL } from "@thatskyapplication/utility";
import { discordComponentEmbedPayload } from "~/utility/discord-component-embed.js";

const MAXIMUM_DISCORD_COMPONENT_EMBED_BYTES = 3_000 as const;

export function fitsDiscordComponentEmbed(component: APIContainerComponent) {
	return (
		Buffer.byteLength(discordComponentEmbedPayload(component)) <=
		MAXIMUM_DISCORD_COMPONENT_EMBED_BYTES
	);
}

interface CardContainerOptions {
	colour: number;
	components?: readonly APIComponentInEmbedContainer[];
	description: string;
	icon: string;
	title: string;
	url: string;
}

export function cardContainer({
	colour,
	components = [],
	description,
	icon,
	title,
	url,
}: CardContainerOptions): APIComponentEmbedContainer {
	return {
		type: ComponentType.Container,
		accent_color: colour,
		components: [
			{
				type: ComponentType.Section,
				components: [
					{ type: ComponentType.TextDisplay, content: `## [${title}](${url})` },
					{ type: ComponentType.TextDisplay, content: description },
				],
				accessory: { type: ComponentType.Thumbnail, media: { url: icon } },
			},
			...components,
		],
	};
}

export function linkTextDisplay(
	links: readonly { label: string; to: string }[],
): APITextDisplayComponent {
	return {
		type: ComponentType.TextDisplay,
		content: links
			.map(({ label, to }) => `[${label}](${new URL(to, WEBSITE_URL).href})`)
			.join(" | "),
	};
}
