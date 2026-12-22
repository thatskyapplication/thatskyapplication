import { clsx } from "clsx";
import { useTranslation } from "react-i18next";
import { SkeletonText } from "~/components/SkeletonText.js";
import type { ShardWindow } from "~/utility/shard-eruptions.server.js";

export function ShardWindows({
	windows,
	current,
	now,
	estimated,
}: {
	windows: readonly ShardWindow[];
	current: ShardWindow | undefined;
	now: number;
	estimated: boolean;
}) {
	const { t } = useTranslation();
	return (
		<ol
			aria-label={t("shard-eruption.local-windows", { ns: "features" })}
			className="flex flex-wrap gap-1.5 text-[0.8125rem] tabular-nums max-sm:tracking-tight sm:text-sm"
		>
			{windows.map((window) => {
				const { start, end } = window;
				const highlight = current === window;
				const active = highlight && start.timestamp <= now;
				const past = end.timestamp <= now;
				const range = t("time-range", {
					ns: "general",
					start: start.weekday ? `${start.weekday} ${start.label}` : start.label,
					end:
						end.weekday && end.weekday !== start.weekday
							? `${end.weekday} ${end.label}`
							: end.label,
				});

				return (
					<li
						aria-current={active ? "time" : undefined}
						className={clsx(
							"flex min-h-8 max-w-full min-w-[calc(50%-0.1875rem)] flex-auto items-center justify-center rounded-lg px-1 py-1.5 text-center",
							highlight
								? active
									? "bg-emerald-100 font-semibold text-emerald-900 ring-1 ring-emerald-500/50 ring-inset dark:bg-emerald-400/15 dark:text-emerald-200"
									: "bg-blue-50 font-semibold text-blue-800 ring-1 ring-blue-500/50 ring-inset dark:bg-blue-400/15 dark:text-blue-200"
								: past
									? "text-gray-500 line-through dark:text-gray-400"
									: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-200",
						)}
						key={start.timestamp}
					>
						{estimated ? <SkeletonText>{range}</SkeletonText> : range}
						{highlight && (
							<span className="sr-only">
								{t(active ? "schedule.overview-active" : "shard-eruption.next-window", {
									ns: "features",
								})}
							</span>
						)}
					</li>
				);
			})}
		</ol>
	);
}
