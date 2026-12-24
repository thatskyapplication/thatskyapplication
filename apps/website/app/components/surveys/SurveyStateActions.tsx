import { clsx } from "clsx";
import { Form, Link, useNavigation } from "react-router";
import { ActionButton } from "~/components/ActionButton.js";
import { ArrowUpRightIcon, LockIcon, UnlockIcon, PlayIcon } from "~/components/InterfaceIcons.js";
import { SurveyDates } from "~/components/surveys/SurveyDates.js";
import { SurveyDeleteButton } from "~/components/surveys/SurveyDeleteButton.js";
import { useIsSaving } from "~/hooks/use-is-saving.js";
import type { SkyIcon } from "~/utility/create-sky-icon.js";
import { FORM_ERROR_BANNER_CLASS, ICON_LINK_CLASS } from "~/utility/styles.js";
import type { SurveyState } from "~/utility/surveys.js";

const SURVEY_STATE_ACTIONS = {
	closed: { icon: UnlockIcon, intent: "reopen", label: "Reopen", pendingLabel: "Reopening..." },
	draft: { icon: PlayIcon, intent: "open", label: "Open", pendingLabel: "Opening..." },
	open: { icon: LockIcon, intent: "close", label: "Close", pendingLabel: "Closing..." },
} as const satisfies Readonly<
	Record<SurveyState, { icon: SkyIcon; intent: string; label: string; pendingLabel: string }>
>;

export function SurveyStateActions({
	closedLabel,
	error,
	hasResponses,
	openedLabel,
	state,
	surveyId,
	timeZoneEstimated,
	title,
}: {
	closedLabel: string | null;
	error: string | null;
	hasResponses: boolean;
	openedLabel: string | null;
	state: SurveyState;
	surveyId: number;
	timeZoneEstimated: boolean;
	title: string;
}) {
	const isSaving = useIsSaving();
	const navigation = useNavigation();
	const { icon: Icon, intent, label, pendingLabel } = SURVEY_STATE_ACTIONS[state];
	const pending = navigation.formData?.get("intent") === intent;

	return (
		<div className="flex flex-col gap-3">
			{openedLabel !== null && (
				<div className="flex flex-wrap gap-x-3 gap-y-1 text-sm text-gray-600 dark:text-gray-400">
					<SurveyDates
						closedLabel={closedLabel}
						openedLabel={openedLabel}
						timeZoneEstimated={timeZoneEstimated}
					/>
				</div>
			)}

			<div className="flex flex-wrap items-center gap-2">
				<Form method="post">
					<input name="intent" type="hidden" value={intent} />
					<ActionButton
						disabled={isSaving}
						type="submit"
						variant={state === "draft" ? "primary" : "secondary"}
					>
						<Icon className="h-4 w-4" />
						<span>{pending ? pendingLabel : label}</span>
					</ActionButton>
				</Form>

				{!hasResponses && <SurveyDeleteButton disabled={isSaving} title={title} />}

				{state !== "draft" && (
					<Link className={clsx(ICON_LINK_CLASS, "text-sm")} to={`/surveys/${surveyId}`}>
						<span>Public page</span>
						<ArrowUpRightIcon className="h-4 w-4" />
					</Link>
				)}
			</div>

			{error && <div className={FORM_ERROR_BANNER_CLASS}>{error}</div>}
		</div>
	);
}
