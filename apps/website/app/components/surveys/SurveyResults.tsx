import type { Snowflake } from "@discordjs/core/http-only";
import { clsx } from "clsx";
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router";
import {
	type SurveyQuestionResult,
	SurveyQuestionResults,
} from "~/components/surveys/SurveyQuestionResults.js";
import { SurveyRespondentSelect } from "~/components/surveys/SurveyRespondentSelect.js";
import type { UserChipUser } from "~/components/UserChip.js";
import { USER_CHIP_BATCH_SIZE } from "~/utility/constants.js";
import { SECTION_CARD_CLASS, SUBSECTION_HEADING_CLASS } from "~/utility/styles.js";
import { SURVEY_RESPONDENT_PARAMETER } from "~/utility/surveys.js";

const PAGE_DETAIL_CLASS =
	"text-sm whitespace-pre-line wrap-break-word text-gray-600 dark:text-gray-400" as const;

export interface SurveyResultsPage {
	description: string | null;
	questions: readonly SurveyQuestionResult[];
	title: string | null;
}

export function SurveyResults({
	named,
	pages,
	pendingRespondentIds,
	respondents,
	selectedRespondentIds,
	timeZoneEstimated,
	total,
}: {
	named: number;
	pages: readonly SurveyResultsPage[];
	pendingRespondentIds: readonly Snowflake[];
	respondents: readonly UserChipUser[];
	selectedRespondentIds: readonly Snowflake[];
	timeZoneEstimated: boolean;
	total: number;
}) {
	const [loadedRespondents, setLoadedRespondents] = useState<ReadonlyMap<Snowflake, UserChipUser>>(
		() => new Map(),
	);

	const [respondentsUnavailable, setRespondentsUnavailable] = useState(false);
	const [, setSearchParams] = useSearchParams();
	const [shownRespondentIds, setShownRespondentIds] = useState(selectedRespondentIds);
	const [loadedSelectedRespondentIds, setLoadedSelectedRespondentIds] =
		useState(selectedRespondentIds);

	if (loadedSelectedRespondentIds !== selectedRespondentIds) {
		setLoadedSelectedRespondentIds(selectedRespondentIds);
		setShownRespondentIds(selectedRespondentIds);
	}

	useEffect(() => {
		if (pendingRespondentIds.length === 0) {
			return;
		}

		const abortController = new AbortController();

		const loadRespondents = async () => {
			for (let index = 0; index < pendingRespondentIds.length; index += USER_CHIP_BATCH_SIZE) {
				const searchParams = new URLSearchParams();

				for (const respondentId of pendingRespondentIds.slice(
					index,
					index + USER_CHIP_BATCH_SIZE,
				)) {
					searchParams.append("id", respondentId);
				}

				const response = await fetch(`/admin/user-chips?${searchParams}`, {
					signal: abortController.signal,
				});

				if (!response.ok) {
					setRespondentsUnavailable(true);
					return;
				}

				const userChips = (await response.json()) as UserChipUser[];

				setLoadedRespondents((previousRespondents) => {
					const nextRespondents = new Map(previousRespondents);

					for (const userChip of userChips) {
						nextRespondents.set(userChip.id, userChip);
					}

					return nextRespondents;
				});
			}
		};

		loadRespondents().catch(() => {
			if (!abortController.signal.aborted) {
				setRespondentsUnavailable(true);
			}
		});

		return () => abortController.abort();
	}, [pendingRespondentIds]);

	const respondentsById = new Map<Snowflake, UserChipUser>();
	const respondentUsers = [];

	for (const respondent of respondents) {
		const user = loadedRespondents.get(respondent.id) ?? respondent;
		respondentsById.set(respondent.id, user);
		respondentUsers.push(user);
	}

	const chooseRespondents = (respondentIds: Snowflake[]) => {
		setShownRespondentIds(respondentIds);

		setSearchParams(
			(current) => {
				const updated = new URLSearchParams(current);
				updated.delete(SURVEY_RESPONDENT_PARAMETER);

				for (const respondentId of respondentIds) {
					updated.append(SURVEY_RESPONDENT_PARAMETER, respondentId);
				}

				return updated;
			},
			{ preventScrollReset: true, replace: true },
		);
	};

	const loadingRespondentIds = new Set<Snowflake>();

	if (!respondentsUnavailable) {
		for (const respondentId of pendingRespondentIds) {
			if (!loadedRespondents.has(respondentId)) {
				loadingRespondentIds.add(respondentId);
			}
		}
	}

	const statistics = [
		{ label: "Responses", value: total },
		{ label: "Named", value: named },
	];

	return (
		<div className="flex flex-col gap-4">
			<div className="flex flex-wrap gap-3">
				{statistics.map((statistic) => (
					<div className={clsx(SECTION_CARD_CLASS, "min-w-40")} key={statistic.label}>
						<div className="flex flex-col">
							<p className="text-sm text-gray-600 dark:text-gray-400">{statistic.label}</p>
							<p className="text-2xl font-semibold text-gray-900 dark:text-gray-100">
								{statistic.value.toLocaleString("en-GB")}
							</p>
						</div>
					</div>
				))}
			</div>

			{respondentUsers.length > 0 && (
				<SurveyRespondentSelect
					onChange={chooseRespondents}
					respondents={respondentUsers}
					selectedRespondentIds={shownRespondentIds}
				/>
			)}

			{pages.map((page, pageIndex) => (
				<section className="flex flex-col gap-4" key={pageIndex}>
					{(page.title || page.description) && (
						<div className={SECTION_CARD_CLASS}>
							{page.title && (
								<div className="flex flex-col gap-1">
									<h3 className={SUBSECTION_HEADING_CLASS}>Title</h3>
									<p className={PAGE_DETAIL_CLASS}>{page.title}</p>
								</div>
							)}
							{page.description && (
								<div className="flex flex-col gap-1">
									<h3 className={SUBSECTION_HEADING_CLASS}>Description</h3>
									<p className={PAGE_DETAIL_CLASS}>{page.description}</p>
								</div>
							)}
						</div>
					)}
					{page.questions.map((question) => (
						<SurveyQuestionResults
							key={question.id}
							loadingRespondentIds={loadingRespondentIds}
							respondents={respondentsById}
							result={question}
							timeZoneEstimated={timeZoneEstimated}
						/>
					))}
				</section>
			))}
		</div>
	);
}
