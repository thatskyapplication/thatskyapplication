import type { ComponentProps } from "react";

export type SkyIcon = ReturnType<typeof createSkyIcon>;

/* @__NO_SIDE_EFFECTS__ */
export function createSkyIcon(name: string, ...contours: string[]) {
	const path = contours.join(" ");

	function Icon(props: ComponentProps<"svg">) {
		return (
			<svg
				aria-hidden={props["aria-label"] || props["aria-labelledby"] ? undefined : true}
				fill="currentColor"
				height={24}
				viewBox="0 0 24 24"
				width={24}
				{...props}
			>
				<path d={path} fillRule="evenodd" />
			</svg>
		);
	}

	Icon.displayName = name;
	return Icon;
}
