import { clsx } from "clsx";
import { useTranslation } from "react-i18next";
import { useFetcher } from "react-router";
import { InfoIcon, SparkleIcon } from "~/components/InterfaceIcons.js";
import { Toggletip } from "~/components/Toggletip.js";

export function CatalogueIntroduction({ highlight }: { highlight: boolean }) {
	const { t } = useTranslation();
	const fetcher = useFetcher();
	const showSparkles = highlight && fetcher.state === "idle";

	const dismiss = () => {
		void fetcher.submit(
			{ intent: "hide-introduction" },
			{ method: "post", preventScrollReset: true },
		);
	};

	return (
		<Toggletip content={t("catalogue.introduction", { ns: "features" })}>
			<button
				aria-label={t("catalogue.about", { ns: "features" })}
				className={clsx(
					"relative rounded-full p-2 transition-colors",
					showSparkles
						? "text-amber-700 hover:text-amber-800 dark:text-amber-200 dark:hover:text-amber-100"
						: "text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100",
				)}
				onClick={showSparkles ? dismiss : undefined}
				type="button"
			>
				<InfoIcon className="size-5" />
				{showSparkles && (
					<span className="pointer-events-none absolute inset-0 text-amber-500 dark:text-amber-300">
						<SparkleIcon className="absolute -end-0.5 top-0 size-3.5 motion-safe:animate-twinkle" />
						<SparkleIcon className="absolute start-0 bottom-0.5 size-2.5 motion-safe:animate-twinkle motion-safe:[animation-delay:-0.8s]" />
						<SparkleIcon className="absolute end-0.5 bottom-1 size-2 motion-safe:animate-twinkle motion-safe:[animation-delay:-1.6s]" />
					</span>
				)}
			</button>
		</Toggletip>
	);
}
