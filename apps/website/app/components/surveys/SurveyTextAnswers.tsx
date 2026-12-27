import type { Snowflake } from "@discordjs/core/http-only";
import { clsx } from "clsx";
import { SkeletonText } from "~/components/SkeletonText.js";
import { UserChip, type UserChipUser } from "~/components/UserChip.js";
import { SKELETON_CLASS } from "~/utility/styles.js";

export interface SurveyTextAnswer {
	content: string;
	respondentId: Snowflake | null;
	responseId: number;
	submittedLabel: string;
}

export function SurveyTextAnswers({
	answers,
	loadingRespondentIds,
	respondents,
	timeZoneEstimated,
}: {
	answers: readonly SurveyTextAnswer[];
	loadingRespondentIds: ReadonlySet<Snowflake>;
	respondents: ReadonlyMap<Snowflake, UserChipUser>;
	timeZoneEstimated: boolean;
}) {
	return (
		<ul className="m-0 flex list-none flex-col gap-2 p-0">
			{answers.map((answer) => (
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
	);
}
