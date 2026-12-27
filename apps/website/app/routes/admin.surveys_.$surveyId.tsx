import { clsx } from "clsx";
import { data, redirect } from "react-router";
import type { Packet } from "@thatskyapplication/utility";
import { Breadcrumb } from "~/components/Breadcrumb";
import { LockIcon } from "~/components/InterfaceIcons.js";
import { SitePage } from "~/components/PageLayout";
import { SurveyEditor } from "~/components/surveys/SurveyEditor.js";
import { SurveyResults } from "~/components/surveys/SurveyResults.js";
import { SurveySettingsForm } from "~/components/surveys/SurveySettingsForm.js";
import { SurveyStateActions } from "~/components/surveys/SurveyStateActions.js";
import { SurveyStateBadge } from "~/components/surveys/SurveyStateBadge.js";
import database from "~/database.server.js";
import { requireAdminAccess } from "~/utility/functions.server.js";
import { SECTION_HEADING_CLASS } from "~/utility/styles.js";
import {
	deleteSurvey,
	fetchCaelusCommands,
	fetchSurveyResponseCounts,
	fetchSurveyResults,
	parseSurveyDraft,
	saveSurveyDraft,
	surveyDateLabels,
} from "~/utility/survey-administration.server.js";
import {
	SURVEY_BANNER_PATHS,
	SURVEY_MAXIMUM_DESCRIPTION_LENGTH,
	SURVEY_MAXIMUM_HEART_REWARD,
	SURVEY_MAXIMUM_TITLE_LENGTH,
	SURVEY_RESPONDENT_PARAMETER,
	type SurveyPage,
	surveyDraftProblem,
	surveyQuestionIds,
	surveyState,
} from "~/utility/surveys.js";
import { fetchSurvey, parseSurveyId } from "~/utility/surveys.server.js";
import { dateTimeFormatter } from "~/utility/time.js";
import { getTimePreferences } from "~/utility/time.server.js";
import type { Route } from "./+types/admin.surveys_.$surveyId.js";

const SURVEY_BANNER_PATH_SET = new Set<string>(SURVEY_BANNER_PATHS);

function failure<Intent extends string>(intent: Intent, error: string, status: number) {
	return data({ error, intent, ok: false } as const, { status });
}

async function requireSurvey(value: string) {
	const surveyId = parseSurveyId(value);
	const survey = surveyId === null ? null : await fetchSurvey(surveyId);

	if (!survey) {
		throw data(null, { status: 404 });
	}

	return survey;
}

async function saveSettings(survey: Packet<"surveys">, formData: FormData) {
	const rawTitle = formData.get("title");
	const title = typeof rawTitle === "string" ? rawTitle.trim() : "";

	if (!title) {
		return failure("settings", "A title is required.", 422);
	}

	if (title.length > SURVEY_MAXIMUM_TITLE_LENGTH) {
		return failure(
			"settings",
			`The title can be up to ${SURVEY_MAXIMUM_TITLE_LENGTH} characters.`,
			422,
		);
	}

	const rawDescription = formData.get("description");

	const description =
		typeof rawDescription === "string"
			? rawDescription.replaceAll("\r\n", "\n").trim() || null
			: null;

	if (description !== null && description.length > SURVEY_MAXIMUM_DESCRIPTION_LENGTH) {
		return failure(
			"settings",
			`The description can be up to ${SURVEY_MAXIMUM_DESCRIPTION_LENGTH} characters.`,
			422,
		);
	}

	const rawHeartReward = formData.get("heart_reward");

	const heartReward =
		typeof rawHeartReward === "string" && /^\d+$/.test(rawHeartReward.trim())
			? Number(rawHeartReward.trim())
			: Number.NaN;

	if (Number.isNaN(heartReward) || heartReward > SURVEY_MAXIMUM_HEART_REWARD) {
		return failure(
			"settings",
			`The heart reward must be a whole number from 0 to ${SURVEY_MAXIMUM_HEART_REWARD}.`,
			422,
		);
	}

	const bannerPaths = new Set<string>();

	for (const path of formData.getAll("banner_path")) {
		if (typeof path !== "string" || !SURVEY_BANNER_PATH_SET.has(path)) {
			return failure("settings", "Banners can only show on the listed paths.", 422);
		}

		bannerPaths.add(path);
	}

	const caelusCommands = await fetchCaelusCommands();
	const allowedCaelusCommandIds = new Set(survey.caelus_upsell_command_ids);

	for (const { id } of caelusCommands ?? []) {
		allowedCaelusCommandIds.add(id);
	}

	const caelusUpsellCommandIds = new Set<string>();

	for (const commandId of formData.getAll("caelus_upsell_command_id")) {
		if (typeof commandId !== "string" || !allowedCaelusCommandIds.has(commandId)) {
			return failure("settings", "The Caelus upsell can only follow Caelus's commands.", 422);
		}

		caelusUpsellCommandIds.add(commandId);
	}

	await database
		.updateTable("surveys")
		.set({
			banner_paths: SURVEY_BANNER_PATHS.filter((path) => bannerPaths.has(path)),
			caelus_upsell: formData.has("caelus_upsell"),
			caelus_upsell_command_ids: [...caelusUpsellCommandIds],
			description,
			heart_reward: heartReward,
			title,
		})
		.where("id", "=", survey.id)
		.execute();

	return data({ intent: "settings", ok: true } as const);
}

async function openSurvey(survey: Packet<"surveys">, pages: readonly SurveyPage[]) {
	const now = new Date();

	if (surveyState(survey.opened_at, survey.closed_at, now) !== "draft") {
		return failure("open", "Only a draft can be opened.", 409);
	}

	if (pages.every((page) => page.questions.length === 0)) {
		return failure("open", "Add a question before opening the survey.", 422);
	}

	await database
		.updateTable("surveys")
		.set({ opened_at: now })
		.where("id", "=", survey.id)
		.execute();

	return data({ intent: "open", ok: true } as const);
}

async function closeSurvey(survey: Packet<"surveys">) {
	const now = new Date();

	if (surveyState(survey.opened_at, survey.closed_at, now) !== "open") {
		return failure("close", "Only an open survey can be closed.", 409);
	}

	await database
		.updateTable("surveys")
		.set({ closed_at: now })
		.where("id", "=", survey.id)
		.execute();

	return data({ intent: "close", ok: true } as const);
}

async function reopenSurvey(survey: Packet<"surveys">) {
	if (surveyState(survey.opened_at, survey.closed_at, new Date()) !== "closed") {
		return failure("reopen", "Only a closed survey can be reopened.", 409);
	}

	await database
		.updateTable("surveys")
		.set({ closed_at: null })
		.where("id", "=", survey.id)
		.execute();

	return data({ intent: "reopen", ok: true } as const);
}

async function saveQuestions(surveyId: number, formData: FormData) {
	const pages = parseSurveyDraft(formData.get("pages"));

	if (!pages) {
		return failure("questions", "Invalid request.", 400);
	}

	const problem = surveyDraftProblem(pages);

	if (problem) {
		return failure("questions", problem, 422);
	}

	const result = await saveSurveyDraft(surveyId, pages);

	if (result === "missing") {
		throw data(null, { status: 404 });
	}

	if (result === "responded") {
		return failure(
			"questions",
			"Someone has answered the survey, so its questions are locked. Reload the page to see the results.",
			409,
		);
	}

	return data({ intent: "questions", ok: true } as const);
}

export const loader = async ({ context, params, request, url }: Route.LoaderArgs) => {
	await requireAdminAccess({ context, request, url });
	const { pages, survey } = await requireSurvey(params.surveyId);
	const preferences = getTimePreferences(request, context);

	const [responses, caelusCommands] = await Promise.all([
		fetchSurveyResponseCounts(survey.id),
		fetchCaelusCommands(),
	]);

	const knownCaelusCommandIds = new Set(caelusCommands?.map(({ id }) => id));
	const state = surveyState(survey.opened_at, survey.closed_at, new Date());
	const dateTimeFormat = dateTimeFormatter(preferences);
	const { closedLabel, openedLabel } = surveyDateLabels(survey, state, dateTimeFormat);

	const results =
		responses.total === 0
			? null
			: await fetchSurveyResults(
					survey.id,
					pages,
					preferences,
					url.searchParams.getAll(SURVEY_RESPONDENT_PARAMETER),
				);

	return {
		bannerPaths: survey.banner_paths,
		caelusCommands: (caelusCommands ?? []).concat(
			survey.caelus_upsell_command_ids
				.filter((commandId) => !knownCaelusCommandIds.has(commandId))
				.map((commandId) => ({ id: commandId, label: commandId })),
		),
		caelusCommandsUnavailable: caelusCommands === null,
		caelusUpsell: survey.caelus_upsell,
		caelusUpsellCommandIds: survey.caelus_upsell_command_ids,
		closedLabel,
		description: survey.description,
		heartReward: survey.heart_reward,
		id: survey.id,
		named: responses.named,
		openedLabel,
		pages,
		responses: responses.total,
		results,
		state,
		timeZoneEstimated: preferences.timeZoneEstimated,
		title: survey.title,
	};
};

export const action = async ({ context, params, request, url }: Route.ActionArgs) => {
	await requireAdminAccess({ context, request, url });
	const { pages, survey } = await requireSurvey(params.surveyId);
	const formData = await request.formData();
	const intent = formData.get("intent");

	if (intent === "settings") {
		return saveSettings(survey, formData);
	}

	if (intent === "open") {
		return openSurvey(survey, pages);
	}

	if (intent === "close") {
		return closeSurvey(survey);
	}

	if (intent === "reopen") {
		return reopenSurvey(survey);
	}

	if (intent === "questions") {
		return saveQuestions(survey.id, formData);
	}

	if (intent === "delete") {
		const result = await deleteSurvey(survey.id);

		if (result === "responded") {
			return failure("delete", "Someone has answered the survey, so it can't be deleted.", 409);
		}

		return redirect("/admin/surveys");
	}

	throw new Response(null, { status: 400 });
};

export default function AdminSurvey({ actionData, loaderData }: Route.ComponentProps) {
	const {
		bannerPaths,
		caelusCommands,
		caelusCommandsUnavailable,
		caelusUpsell,
		caelusUpsellCommandIds,
		closedLabel,
		description,
		heartReward,
		id,
		named,
		openedLabel,
		pages,
		responses,
		results,
		state,
		timeZoneEstimated,
		title,
	} = loaderData;

	const failedIntent = actionData?.ok === false ? actionData.intent : null;
	const failedError = actionData?.ok === false ? actionData.error : null;
	const savedIntent = actionData?.ok === true ? actionData.intent : null;

	const stateError =
		failedIntent === "open" || failedIntent === "close" || failedIntent === "reopen"
			? failedError
			: null;

	return (
		<SitePage>
			<div className="mx-auto flex w-full max-w-6xl flex-col gap-5">
				<Breadcrumb
					current={title}
					trail={[
						{ label: "Admin", to: "/admin" },
						{ label: "Surveys", to: "/admin/surveys" },
					]}
				/>

				<div className="flex flex-col gap-3">
					<div className="flex flex-wrap items-center gap-x-3 gap-y-2">
						<h1 className="text-4xl font-bold wrap-break-word">{title}</h1>
						<SurveyStateBadge state={state} />
					</div>

					<SurveyStateActions
						closedLabel={closedLabel}
						error={stateError}
						hasResponses={responses > 0}
						openedLabel={openedLabel}
						state={state}
						surveyId={id}
						timeZoneEstimated={timeZoneEstimated}
						title={title}
					/>
				</div>

				<SurveySettingsForm
					bannerPaths={bannerPaths}
					caelusCommands={caelusCommands}
					caelusCommandsUnavailable={caelusCommandsUnavailable}
					caelusUpsell={caelusUpsell}
					caelusUpsellCommandIds={caelusUpsellCommandIds}
					description={description}
					error={failedIntent === "settings" ? failedError : null}
					heartReward={heartReward}
					key={id}
					saved={savedIntent === "settings"}
					title={title}
				/>

				{results === null ? (
					<div className="flex flex-col gap-3">
						<h2 className={SECTION_HEADING_CLASS}>Questions</h2>
						<p className="text-sm text-gray-600 dark:text-gray-400">
							Questions lock after the first response.
						</p>
						<SurveyEditor
							error={failedIntent === "questions" ? failedError : null}
							key={`${id}:${surveyQuestionIds(pages)}`}
							pages={pages}
							saved={savedIntent === "questions"}
						/>
					</div>
				) : (
					<div className="flex flex-col gap-3">
						<h2 className={clsx(SECTION_HEADING_CLASS, "flex items-center gap-2")}>
							Results
							<LockIcon
								aria-label="Questions are locked"
								className="h-4 w-4 shrink-0 text-gray-500 dark:text-gray-400"
								role="img"
							/>
						</h2>
						<SurveyResults
							named={named}
							pages={results.pages}
							pendingRespondentIds={results.pendingRespondentIds}
							selectedRespondentIds={results.selectedRespondentIds}
							respondents={results.respondents}
							timeZoneEstimated={timeZoneEstimated}
							total={responses}
						/>
					</div>
				)}
			</div>
		</SitePage>
	);
}
