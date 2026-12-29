import { clsx } from "clsx";
import { SparkleIcon } from "~/components/InterfaceIcons.js";

export function Sparkles({ className }: { className?: string }) {
	return (
		<span
			className={clsx(
				"pointer-events-none absolute inset-0 text-amber-500 dark:text-amber-300",
				className,
			)}
		>
			<SparkleIcon className="absolute -end-0.5 top-0 size-3.5 motion-safe:animate-twinkle" />
			<SparkleIcon className="absolute start-0 bottom-0.5 size-2.5 motion-safe:animate-twinkle motion-safe:[animation-delay:-0.8s]" />
			<SparkleIcon className="absolute end-0.5 bottom-1 size-2 motion-safe:animate-twinkle motion-safe:[animation-delay:-1.6s]" />
		</span>
	);
}
