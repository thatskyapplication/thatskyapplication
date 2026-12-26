import { clsx } from "clsx";

export function EmojiImage({
	className,
	label,
	url,
}: {
	className?: string | undefined;
	label?: string | undefined;
	url: string;
}) {
	const resolvedClassName = clsx("discord-emoji", className ?? "h-4 w-4");
	const style = { backgroundImage: `url(${url})` };

	return label ? (
		<div aria-label={label} className={resolvedClassName} role="img" style={style} />
	) : (
		<div aria-hidden="true" className={resolvedClassName} style={style} />
	);
}
