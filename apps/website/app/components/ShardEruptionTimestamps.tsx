import { clsx } from "clsx";
import { useTranslation } from "react-i18next";
import { SkeletonText } from "~/components/SkeletonText";

interface ShardEruptionTimestampsProps {
	className?: string;
	currentUnix: number;
	timeZoneEstimated: boolean;
	timestamps: readonly {
		end: { format: string; unix: number };
		start: { format: string; unix: number };
		weekday: string | null;
	}[];
}

export function ShardEruptionTimestamps({
	className,
	currentUnix,
	timeZoneEstimated,
	timestamps,
}: ShardEruptionTimestampsProps) {
	const { t } = useTranslation();

	return (
		<div className={clsx("grid grid-cols-[auto_auto]", className)}>
			{timestamps.map(({ end, start, weekday }) => {
				const isPast = currentUnix >= end.unix;
				const isActive = !isPast && currentUnix >= start.unix;
				const range = t("time-range", { ns: "general", start: start.format, end: end.format });
				const timestampClassName = clsx(
					"text-xs",
					isPast
						? "text-gray-400 line-through dark:text-gray-500"
						: isActive
							? "bg-green-100 font-semibold text-green-800 dark:bg-green-900 dark:text-green-300"
							: "text-gray-600 dark:text-gray-300",
				);

				return (
					<span
						aria-current={isActive ? "time" : undefined}
						className="col-span-2 grid grid-cols-subgrid"
						key={start.unix}
					>
						<span className="text-right">
							{weekday && (
								<span className="inline-flex">
									<code className={clsx(timestampClassName, "rounded-r-none")}>
										{timeZoneEstimated ? <SkeletonText>{weekday}</SkeletonText> : weekday}
									</code>
								</span>
							)}
						</span>
						<span className="text-left">
							<span className="inline-flex">
								<code
									className={clsx(timestampClassName, weekday && "-ml-px rounded-l-none pl-1.25")}
								>
									{timeZoneEstimated ? <SkeletonText>{range}</SkeletonText> : range}
								</code>
							</span>
						</span>
					</span>
				);
			})}
		</div>
	);
}
