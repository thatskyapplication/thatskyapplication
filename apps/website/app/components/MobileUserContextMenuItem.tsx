import { clsx } from "clsx";
import type { ReactNode } from "react";
import { Link } from "react-router";
import type { SkyIcon } from "~/utility/create-sky-icon.js";
import { SparkleIcon } from "./InterfaceIcons.js";

interface MobileUserContextMenuItemProps {
	children: ReactNode;
	current?: "page" | "location" | undefined;
	danger?: boolean;
	icon: SkyIcon;
	onClick: () => void;
	to: string;
}

export function MobileUserContextMenuItem({
	children,
	current,
	danger = false,
	icon: Icon,
	onClick,
	to,
}: MobileUserContextMenuItemProps) {
	return (
		<Link
			aria-current={current}
			className={clsx(
				"button-focus flex w-full items-center rounded-lg text-sm transition-colors",
				danger
					? "gap-3 px-4 py-2 text-left text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20"
					: current
						? "gap-2 bg-amber-100 px-3 py-2 text-amber-900 dark:bg-candlelight-300/15 dark:text-candlelight-200"
						: "gap-2 bg-gray-200 px-3 py-2 hover:bg-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600",
			)}
			onClick={onClick}
			to={to}
		>
			<Icon className="h-4 w-4 shrink-0" />
			<span className="min-w-0">{children}</span>
			{current && <SparkleIcon className="ms-auto size-4 shrink-0" />}
		</Link>
	);
}
