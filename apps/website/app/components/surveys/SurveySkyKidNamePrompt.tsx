import { useTranslation } from "react-i18next";
import { ActionLink } from "~/components/ActionButton.js";
import { PencilIcon } from "~/components/InterfaceIcons.js";

export function SurveySkyKidNamePrompt() {
	const { t } = useTranslation();

	return (
		<div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-gray-200 bg-white px-4 py-3 dark:border-gray-700 dark:bg-gray-800">
			<p className="min-w-0 flex-1 text-sm text-gray-700 dark:text-gray-300">
				{t("surveys.name-sky-kid-prompt", { ns: "features" })}
			</p>
			<ActionLink to="/me/sky-profile" variant="secondary">
				<PencilIcon aria-hidden="true" className="h-4 w-4" />
				{t("surveys.name-sky-kid", { ns: "features" })}
			</ActionLink>
		</div>
	);
}
