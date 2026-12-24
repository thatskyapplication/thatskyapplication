import type { Snowflake } from "@discordjs/core/http-only";
import { clsx } from "clsx";
import { Link } from "react-router";
import { useCopyToClipboard } from "~/hooks/use-copy-to-clipboard.js";
import { CheckIcon, CopyIcon, WarningIcon } from "./InterfaceIcons.js";

export interface UserChipUser {
	iconURL: string;
	id: Snowflake;
	name: string | null;
	skyProfile: boolean;
}

const USER_CHIP_CLASS =
	"inline-flex max-w-full cursor-pointer items-center gap-1.5 rounded-full border border-gray-300 bg-white py-0.5 pr-2 pl-0.5 text-xs text-gray-700 no-underline transition-colors hover:border-blue-500 hover:text-gray-900 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-300 dark:hover:border-blue-400 dark:hover:text-gray-100" as const;

const CHIP_ICON_CLASS = "h-3 w-3 shrink-0 text-gray-500 dark:text-gray-400" as const;

function UserChipLabel({ user }: { user: UserChipUser }) {
	return (
		<>
			<img
				alt=""
				className="h-5 w-5 shrink-0 rounded-full"
				height={20}
				loading="lazy"
				src={user.iconURL}
				width={20}
			/>
			<span className={clsx("truncate", user.name === null && "font-mono")}>
				{user.name ?? user.id}
			</span>
		</>
	);
}

export function UserChip({ user }: { user: UserChipUser }) {
	const { copy, status } = useCopyToClipboard();
	const label = user.name ?? user.id;

	if (user.skyProfile) {
		return (
			<Link className={USER_CHIP_CLASS} to={`/sky-profiles/${user.id}`}>
				<UserChipLabel user={user} />
			</Link>
		);
	}

	return (
		<>
			<button className={USER_CHIP_CLASS} onClick={() => copy(user.id)} type="button">
				<UserChipLabel user={user} />
				{status === "copied" ? (
					<CheckIcon
						aria-hidden="true"
						className="h-3 w-3 shrink-0 text-green-600 dark:text-green-400"
					/>
				) : status === "error" ? (
					<WarningIcon
						aria-hidden="true"
						className="h-3 w-3 shrink-0 text-red-600 dark:text-red-400"
					/>
				) : (
					<CopyIcon aria-hidden="true" className={CHIP_ICON_CLASS} />
				)}
			</button>
			<span className="sr-only" role="status">
				{status === "error"
					? `Could not copy the user id for ${label}.`
					: status === "copied"
						? `Copied the user id for ${label}.`
						: ""}
			</span>
		</>
	);
}
