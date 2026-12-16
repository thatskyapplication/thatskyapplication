import { clsx } from "clsx";
import { useTranslation } from "react-i18next";
import { SkeletonText } from "~/components/SkeletonText";

const ACTIVE_SHARD_ERUPTION_TIMESTAMP_CLASS =
	"bg-green-100 font-semibold text-green-800 dark:bg-green-900 dark:text-green-300" as const;

const SHARD_ERUPTION_TIMESTAMP_VARIANT_CLASS_NAMES = {
	"daily-guides": {
		base: "text-xs",
		columns: "grid-cols-[auto_auto]",
		past: "text-gray-400 line-through dark:text-gray-500",
		upcoming: "text-gray-600 dark:text-gray-300",
	},
	"shard-eruption": {
		base: "text-xs",
		columns: "w-full grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]",
		past: "bg-inherit text-black/50 line-through dark:text-white/50",
		upcoming: "bg-inherit",
	},
} as const;

type ShardEruptionTimestampVariant = keyof typeof SHARD_ERUPTION_TIMESTAMP_VARIANT_CLASS_NAMES;

interface ShardEruptionTimestampsProps {
	className?: string;
	currentUnix: number;
	timeZoneEstimated: boolean;
	timestamps: readonly {
		end: { format: string; unix: number };
		start: { format: string; unix: number };
		weekday: string | null;
	}[];
	variant: ShardEruptionTimestampVariant;
}

export function ShardEruptionTimestamps({
	className,
	currentUnix,
	timeZoneEstimated,
	timestamps,
	variant,
}: ShardEruptionTimestampsProps) {
	const { t } = useTranslation();
	const { base, columns, past, upcoming } = SHARD_ERUPTION_TIMESTAMP_VARIANT_CLASS_NAMES[variant];

	return (
		<div className={clsx("grid", columns, className)}>
			{timestamps.map(({ end, start, weekday }) => {
				const isPast = currentUnix >= end.unix;
				const isActive = !isPast && currentUnix >= start.unix;
				const range = t("time-range", { ns: "general", start: start.format, end: end.format });
				const timestampClassName = clsx(
					base,
					isPast ? past : isActive ? ACTIVE_SHARD_ERUPTION_TIMESTAMP_CLASS : upcoming,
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
