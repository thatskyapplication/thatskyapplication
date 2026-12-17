import { clsx } from "clsx";
import type { SurveyState } from "~/utility/surveys.js";

const SURVEY_STATE_BADGES = {
	closed: {
		className: "bg-gray-200 text-gray-700 dark:bg-gray-700 dark:text-gray-300",
		label: "Closed",
	},
	draft: {
		className: "bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-300",
		label: "Draft",
	},
	open: {
		className: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300",
		label: "Open",
	},
} as const satisfies Readonly<Record<SurveyState, { className: string; label: string }>>;

export function SurveyStateBadge({ state }: { state: SurveyState }) {
	const { className, label } = SURVEY_STATE_BADGES[state];

	return (
		<span className={clsx("shrink-0 rounded-sm px-1.5 py-0.5 text-xs font-medium", className)}>
			{label}
		</span>
	);
}
