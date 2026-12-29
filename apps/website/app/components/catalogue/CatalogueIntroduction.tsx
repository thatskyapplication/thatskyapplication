import { clsx } from "clsx";
import { useTranslation } from "react-i18next";
import { useFetcher } from "react-router";
import { InfoIcon } from "~/components/InterfaceIcons.js";
import { Sparkles } from "~/components/Sparkles.js";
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
				{showSparkles && <Sparkles />}
			</button>
		</Toggletip>
	);
}
