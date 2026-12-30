import { clsx } from "clsx";
import type { ReactNode } from "react";

export function ShardFilterToggle({
	children,
	selected,
	onToggle,
}: {
	children: ReactNode;
	selected: boolean;
	onToggle: () => void;
}) {
	return (
		<button
			aria-pressed={selected}
			className={clsx(
				"button-focus inline-flex min-h-8 items-center justify-center gap-1.5 rounded-full border px-2.5 text-sm font-medium transition-colors max-[384px]:gap-1 max-[384px]:px-2 max-[360px]:px-1.5 max-[360px]:text-xs",
				selected
					? "candlelight-button"
					: "border-slate-500/90 bg-white text-gray-700 hover:border-candlelight-700 hover:bg-amber-50 dark:border-slate-400/75 dark:bg-gray-900 dark:text-gray-200 dark:hover:border-candlelight-300 dark:hover:bg-gray-800",
			)}
			onClick={onToggle}
			type="button"
		>
			{children}
		</button>
	);
}
