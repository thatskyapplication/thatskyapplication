import { NotebookPen } from "lucide-react";
import { useTranslation } from "react-i18next";
import { ErrorPageButtons } from "~/components/ErrorPageButtons.js";
import { CentredSitePage } from "~/components/PageLayout";

export function SurveyNotFound() {
	const { t } = useTranslation();
	const title = t("surveys.not-found-title", { ns: "features" });

	return (
		<CentredSitePage>
			<title>{title}</title>
			<div className="flex flex-col items-center gap-6 py-12 text-center">
				<h1 className="text-3xl font-bold text-balance sm:text-4xl lg:text-5xl">{title}</h1>
				<NotebookPen
					aria-hidden
					className="h-32 w-32 text-gray-400 dark:text-gray-500"
					strokeWidth={1.25}
				/>
				<p className="text-lg text-gray-600 dark:text-gray-400">
					{t("surveys.not-found-description", { ns: "features" })}
				</p>
				<ErrorPageButtons className="mt-2" />
			</div>
		</CentredSitePage>
	);
}
