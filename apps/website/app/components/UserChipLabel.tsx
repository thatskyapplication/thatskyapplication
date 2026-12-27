import { clsx } from "clsx";
import type { UserChipUser } from "./UserChip.js";

export function UserChipLabel({ user }: { user: UserChipUser }) {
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
