import type { ComponentPropsWithRef } from "react";
import { ICON_LINK_CLASS } from "~/utility/styles.js";
import { ExternalLinkIcon } from "./InterfaceIcons.js";

export function ExternalLink({
	children,
	className,
	href,
	icon,
	iconClassName,
	...rest
}: Omit<ComponentPropsWithRef<"a">, "href" | "rel" | "target"> & {
	readonly href: string;
	readonly icon?: boolean | undefined;
	readonly iconClassName?: string | undefined;
}) {
	return (
		<a
			{...rest}
			className={className ?? (icon ? ICON_LINK_CLASS : "regular-link")}
			href={href}
			rel="noopener noreferrer"
			target="_blank"
		>
			<span>{children}</span>
			{icon && <ExternalLinkIcon aria-hidden="true" className={iconClassName ?? "h-4 w-4"} />}
		</a>
	);
}
