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
				"inline-flex min-h-8 items-center justify-center gap-1.5 rounded-full border px-2.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 max-[384px]:gap-1 max-[384px]:px-2 max-[360px]:px-1.5 max-[360px]:text-xs dark:focus-visible:outline-blue-300",
				selected
					? "border-blue-600 bg-blue-600 text-white hover:bg-blue-700 dark:border-blue-300 dark:bg-blue-400/20 dark:text-blue-100 dark:ring-1 dark:ring-blue-300 dark:ring-inset"
					: "border-gray-300 bg-white text-gray-700 hover:border-blue-400 hover:bg-blue-50 dark:border-gray-600 dark:bg-gray-900 dark:text-gray-200 dark:hover:border-blue-400 dark:hover:bg-gray-800",
			)}
			onClick={onToggle}
			type="button"
		>
			{children}
		</button>
	);
}
