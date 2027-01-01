import { clsx } from "clsx";
import { type Emoji, formatEmojiURL } from "@thatskyapplication/utility";
import { EmojiImage } from "./EmojiImage.js";

export function EmojiIcon({
	animate = true,
	className,
	emoji,
	label,
}: {
	animate?: boolean;
	className?: string | undefined;
	emoji: Emoji;
	label?: string | undefined;
}) {
	const url = formatEmojiURL(emoji.id);

	if (!animate || !emoji.animated) {
		return <EmojiImage className={className} label={label} url={url} />;
	}

	return (
		<picture className={clsx("inline-block shrink-0", className ?? "size-4")}>
			<source
				media="(prefers-reduced-motion: no-preference)"
				srcSet={formatEmojiURL(emoji.id, true)}
			/>
			<img alt={label ?? ""} className="size-full object-contain" draggable={false} src={url} />
		</picture>
	);
}
