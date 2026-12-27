import { Meter } from "@base-ui/react/meter";
import { clsx } from "clsx";

export function ProgressBar({
	compact = false,
	label,
	percentage,
}: {
	compact?: boolean;
	label: string;
	percentage: number;
}) {
	return (
		<Meter.Root aria-label={label} className="w-full" value={percentage}>
			<Meter.Track
				className={clsx(
					"w-full overflow-hidden rounded-full bg-gray-200 dark:bg-gray-700",
					compact ? "h-1" : "h-2",
				)}
			>
				<Meter.Indicator className="h-full rounded-full bg-blue-500 transition-all" />
			</Meter.Track>
		</Meter.Root>
	);
}
