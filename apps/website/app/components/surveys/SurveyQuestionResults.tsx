import type { Snowflake } from "@discordjs/core/http-only";
import { clsx } from "clsx";
import { ProgressBar } from "~/components/catalogue/ProgressBar.js";
import { ChevronDownIcon } from "~/components/InterfaceIcons.js";
import { SkeletonText } from "~/components/SkeletonText.js";
import { UserChip, type UserChipUser } from "~/components/UserChip.js";
import {
	NOTE_CLASS,
	SECTION_CARD_CLASS,
	SKELETON_CLASS,
	SUBSECTION_HEADING_CLASS,
} from "~/utility/styles.js";
import { SurveyQuestionType } from "~/utility/surveys.js";

interface SurveyOptionResult {
	count: number;
	label: string;
}

export interface SurveyTextAnswer {
	content: string;
	respondentId: Snowflake | null;
	responseId: number;
	submittedLabel: string;
}

export type SurveyQuestionResult =
	| {
			answered: number;
			description: string | null;
			id: number;
			label: string;
			options: readonly SurveyOptionResult[];
			type: typeof SurveyQuestionType.MultipleChoice;
	  }
	| {
			answers: readonly SurveyTextAnswer[];
			description: string | null;
			id: number;
			label: string;
			type: typeof SurveyQuestionType.FreeForm | typeof SurveyQuestionType.OneLine;
	  };

export function SurveyQuestionResults({
	loadingRespondentIds,
	respondents,
	result,
	timeZoneEstimated,
}: {
	loadingRespondentIds: ReadonlySet<Snowflake>;
	respondents: ReadonlyMap<Snowflake, UserChipUser>;
	result: SurveyQuestionResult;
	timeZoneEstimated: boolean;
}) {
	const answered =
		result.type === SurveyQuestionType.MultipleChoice ? result.answered : result.answers.length;

	return (
		<div className={SECTION_CARD_CLASS}>
			<details className="group">
				<summary className="flex cursor-pointer list-none items-start justify-between gap-3 [&::-webkit-details-marker]:hidden">
					<div className="flex min-w-0 flex-col gap-1">
						<h3 className={SUBSECTION_HEADING_CLASS}>{result.label}</h3>
						<p className={NOTE_CLASS}>{answered} answered</p>
					</div>
					<ChevronDownIcon
						aria-hidden="true"
						className="h-5 w-5 shrink-0 text-gray-500 transition-transform group-open:rotate-180 dark:text-gray-400"
					/>
				</summary>
				<div className="mt-3 flex flex-col gap-3">
					{result.description && (
						<p className="text-sm whitespace-pre-line text-gray-600 dark:text-gray-400">
							{result.description}
						</p>
					)}
					{result.type === SurveyQuestionType.MultipleChoice ? (
						<ul className="m-0 flex list-none flex-col gap-3 p-0">
							{result.options.map((option, index) => {
								const percentage = answered === 0 ? 0 : Math.round((option.count / answered) * 100);

								return (
									<li className="flex flex-col gap-1" key={index}>
										<div className="flex items-baseline justify-between gap-3 text-sm">
											<span className="min-w-0 wrap-break-word text-gray-900 dark:text-gray-100">
												{option.label}
											</span>
											<span className="shrink-0 text-gray-600 tabular-nums dark:text-gray-400">
												{option.count} ({percentage}%)
											</span>
										</div>
										<ProgressBar label={option.label} percentage={percentage} />
									</li>
								);
							})}
						</ul>
					) : (
						<ul className="m-0 flex list-none flex-col gap-2 p-0">
							{result.answers.map((answer) => (
								<li
									className="flex flex-col gap-2 rounded-lg border border-gray-200 bg-white p-3 dark:border-gray-700 dark:bg-gray-800"
									key={answer.responseId}
								>
									<p className="text-sm wrap-break-word whitespace-pre-wrap text-gray-900 dark:text-gray-100">
										{answer.content}
									</p>
									<div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-gray-600 dark:text-gray-400">
										{answer.respondentId === null ? (
											<span>Anonymous</span>
										) : loadingRespondentIds.has(answer.respondentId) ? (
											<span
												aria-hidden="true"
												className={clsx(SKELETON_CLASS, "h-6.5 w-28 rounded-full")}
											/>
										) : (
											<UserChip user={respondents.get(answer.respondentId)!} />
										)}
										<span>
											{timeZoneEstimated ? (
												<SkeletonText>{answer.submittedLabel}</SkeletonText>
											) : (
												answer.submittedLabel
											)}
										</span>
									</div>
								</li>
							))}
						</ul>
					)}
				</div>
			</details>
		</div>
	);
}
