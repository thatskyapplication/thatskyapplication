import { ApplicationCommandType, type Snowflake } from "@discordjs/core/http-only";
import type { Transaction } from "kysely";
import type { DB } from "@thatskyapplication/utility";
import { applicationCommandCache } from "~/cache.server.js";
import type {
	SurveyOptionResult,
	SurveyQuestionResult,
} from "~/components/surveys/SurveyQuestionResults.js";
import type { SurveyResultsPage } from "~/components/surveys/SurveyResults.js";
import type { SurveyTextAnswer } from "~/components/surveys/SurveyTextAnswers.js";
import type { UserChipUser } from "~/components/UserChip.js";
import { APPLICATION_ID } from "~/config.server.js";
import database from "~/database.server.js";
import discord from "~/discord.js";
import pino from "~/pino.js";
import {
	isSurveyQuestionType,
	type SurveyDraftPage,
	type SurveyPage,
	type SurveyQuestion,
	type SurveyQuestionContent,
	SurveyQuestionType,
	type SurveyState,
} from "~/utility/surveys.js";
import { dateTimeFormatter, type TimePreferences } from "~/utility/time.js";
import { resolveCachedUserChips } from "~/utility/users.server.js";

type SurveyAnswerRow = Awaited<ReturnType<typeof fetchSurveyAnswers>>[number];

const APPLICATION_COMMAND_CACHE_TIME_TO_LIVE_MINUTES = 5 as const;

function isRecord(value: unknown): value is Record<string, unknown> {
	return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parseJSON(value: string): unknown {
	try {
		return JSON.parse(value) as unknown;
	} catch {
		return null;
	}
}

function parseSurveyDraftQuestion(value: unknown): SurveyQuestionContent | null {
	if (!isRecord(value)) {
		return null;
	}

	const { description, label, maximumLength, options, otherOption, required, type } = value;

	if (
		(description !== null && typeof description !== "string") ||
		typeof label !== "string" ||
		(maximumLength !== null && typeof maximumLength !== "number") ||
		!Array.isArray(options) ||
		(otherOption !== null && typeof otherOption !== "string") ||
		typeof required !== "boolean" ||
		!isSurveyQuestionType(type)
	) {
		return null;
	}

	const trimmedOptions: string[] = [];

	for (const option of options as unknown[]) {
		if (typeof option !== "string") {
			return null;
		}

		trimmedOptions.push(option.trim());
	}

	const multipleChoice = type === SurveyQuestionType.MultipleChoice;

	return {
		description: description?.trim() || null,
		label: label.trim(),
		maximumLength: multipleChoice ? null : maximumLength,
		options: multipleChoice ? trimmedOptions : [],
		otherOption: multipleChoice ? otherOption?.trim() || null : null,
		required,
		type,
	};
}

function parseSurveyDraftPage(value: unknown): SurveyDraftPage | null {
	if (!isRecord(value)) {
		return null;
	}

	const { description, questions, title } = value;

	if (
		(description !== null && typeof description !== "string") ||
		(title !== null && typeof title !== "string") ||
		!Array.isArray(questions)
	) {
		return null;
	}

	const parsedQuestions: SurveyQuestionContent[] = [];

	for (const question of questions as unknown[]) {
		const parsedQuestion = parseSurveyDraftQuestion(question);

		if (!parsedQuestion) {
			return null;
		}

		parsedQuestions.push(parsedQuestion);
	}

	return {
		description: description?.trim() || null,
		questions: parsedQuestions,
		title: title?.trim() || null,
	};
}

export function parseSurveyDraft(value: FormDataEntryValue | null) {
	const parsed = typeof value === "string" ? parseJSON(value) : null;

	if (!Array.isArray(parsed)) {
		return null;
	}

	const pages: SurveyDraftPage[] = [];

	for (const page of parsed as unknown[]) {
		const parsedPage = parseSurveyDraftPage(page);

		if (!parsedPage) {
			return null;
		}

		pages.push(parsedPage);
	}

	return pages;
}

async function lockSurvey(transaction: Transaction<DB>, surveyId: number) {
	const survey = await transaction
		.selectFrom("surveys")
		.select("id")
		.where("id", "=", surveyId)
		.forUpdate()
		.executeTakeFirst();

	if (!survey) {
		return "missing";
	}

	const response = await transaction
		.selectFrom("survey_responses")
		.select("id")
		.where("survey_id", "=", surveyId)
		.limit(1)
		.executeTakeFirst();

	return response ? "responded" : "unanswered";
}

export function surveyDateLabels(
	survey: { closed_at: Date | null; opened_at: Date | null },
	state: SurveyState,
	dateTimeFormat: Intl.DateTimeFormat,
) {
	return {
		closedLabel:
			state === "closed" && survey.closed_at !== null
				? dateTimeFormat.format(survey.closed_at)
				: null,
		openedLabel:
			state !== "draft" && survey.opened_at !== null
				? dateTimeFormat.format(survey.opened_at)
				: null,
	};
}

export async function fetchSurveySummaries() {
	return database
		.selectFrom("surveys")
		.leftJoin("survey_responses", "survey_responses.survey_id", "surveys.id")
		.select((eb) => [
			"surveys.banner_paths",
			"surveys.closed_at",
			"surveys.id",
			"surveys.opened_at",
			"surveys.title",
			eb.fn.count<string>("survey_responses.id").as("responses"),
		])
		.groupBy("surveys.id")
		.orderBy("surveys.id", "desc")
		.execute();
}

export async function createSurvey(title: string) {
	return database.transaction().execute(async (transaction) => {
		const survey = await transaction
			.insertInto("surveys")
			.values({ title })
			.returning("id")
			.executeTakeFirstOrThrow();

		await transaction
			.insertInto("survey_pages")
			.values({ position: 0, survey_id: survey.id })
			.execute();

		return survey.id;
	});
}

export async function saveSurveyDraft(surveyId: number, pages: readonly SurveyDraftPage[]) {
	return database.transaction().execute(async (transaction) => {
		const lock = await lockSurvey(transaction, surveyId);

		if (lock !== "unanswered") {
			return lock;
		}

		await transaction.deleteFrom("survey_pages").where("survey_id", "=", surveyId).execute();

		await transaction
			.insertInto("survey_pages")
			.values(
				pages.map((page, position) => ({
					description: page.description,
					position,
					survey_id: surveyId,
					title: page.title,
				})),
			)
			.execute();

		const questions = pages.flatMap((page, pageIndex) =>
			page.questions.map((question, position) => {
				const multipleChoice = question.type === SurveyQuestionType.MultipleChoice;

				return {
					description: question.description,
					label: question.label,
					maximum_length: multipleChoice ? null : question.maximumLength,
					options: multipleChoice ? [...question.options] : null,
					other_option: multipleChoice ? question.otherOption : null,
					page: pageIndex,
					position,
					required: question.required,
					survey_id: surveyId,
					type: question.type,
				};
			}),
		);

		if (questions.length > 0) {
			await transaction.insertInto("survey_questions").values(questions).execute();
		}

		return "saved";
	});
}

export async function deleteSurvey(surveyId: number) {
	return database.transaction().execute(async (transaction) => {
		const lock = await lockSurvey(transaction, surveyId);

		if (lock !== "unanswered") {
			return lock;
		}

		await transaction.deleteFrom("surveys").where("id", "=", surveyId).execute();
		return "deleted";
	});
}

export async function fetchCaelusCommands() {
	let applicationCommands = applicationCommandCache.get(APPLICATION_ID);

	if (!applicationCommands) {
		try {
			applicationCommands = await discord.applicationCommands.getGlobalCommands(
				APPLICATION_ID,
				{},
				{ signal: AbortSignal.timeout(5_000) },
			);
		} catch (error) {
			pino.error(error, "Failed to fetch Caelus's commands.");
			return null;
		}

		applicationCommandCache.set(
			APPLICATION_ID,
			applicationCommands,
			APPLICATION_COMMAND_CACHE_TIME_TO_LIVE_MINUTES,
		);
	}

	return applicationCommands
		.filter(
			({ name, type }) =>
				(type === ApplicationCommandType.ChatInput && name !== "data") ||
				type === ApplicationCommandType.User,
		)
		.sort((a, b) => a.type - b.type || a.name.localeCompare(b.name))
		.map(({ id, name, type }) => ({
			id,
			label: type === ApplicationCommandType.ChatInput ? `/${name}` : `${name} (user command)`,
		}));
}

export async function fetchSurveyResponseCounts(surveyId: number) {
	const counts = await database
		.selectFrom("survey_responses")
		.select((eb) => [
			eb.fn.countAll<string>().as("total"),
			eb.fn.count<string>("user_id").as("named"),
		])
		.where("survey_id", "=", surveyId)
		.executeTakeFirstOrThrow();

	return { named: Number(counts.named), total: Number(counts.total) };
}

async function fetchSurveyRespondentIds(surveyId: number) {
	const responses = await database
		.selectFrom("survey_responses")
		.select("user_id")
		.where("survey_id", "=", surveyId)
		.where("user_id", "is not", null)
		.$narrowType<{ user_id: Snowflake }>()
		.orderBy("submitted_at", "desc")
		.orderBy("id", "desc")
		.execute();

	return responses.map(({ user_id }) => user_id);
}

async function fetchSurveyAnswers(surveyId: number, respondentIds: readonly Snowflake[]) {
	const query = database
		.selectFrom("survey_answers")
		.innerJoin("survey_responses", "survey_responses.id", "survey_answers.response_id")
		.select([
			"survey_answers.content",
			"survey_answers.option_index",
			"survey_answers.question_id",
			"survey_answers.response_id",
			"survey_responses.submitted_at",
			"survey_responses.user_id",
		])
		.where("survey_responses.survey_id", "=", surveyId)
		.orderBy("survey_responses.submitted_at", "desc")
		.orderBy("survey_responses.id", "desc");

	return (
		respondentIds.length === 0
			? query
			: query.where("survey_responses.user_id", "in", respondentIds)
	).execute();
}

function surveyQuestionResult(
	question: SurveyQuestion,
	answers: readonly SurveyAnswerRow[],
	dateTimeFormat: Intl.DateTimeFormat,
	includeRespondentIds: boolean,
): SurveyQuestionResult {
	const textAnswers: SurveyTextAnswer[] = [];

	for (const answer of answers) {
		if (answer.content === null) {
			continue;
		}

		textAnswers.push({
			content: answer.content,
			respondentId: answer.user_id,
			responseId: answer.response_id,
			submittedLabel: dateTimeFormat.format(answer.submitted_at),
		});
	}

	if (question.type === SurveyQuestionType.MultipleChoice) {
		const options: SurveyOptionResult[] = question.options.map((label, index) => ({
			answers: [],
			count: 0,
			label,
			respondentIds: includeRespondentIds
				? answers.flatMap((answer) =>
						answer.option_index === index && answer.user_id !== null ? [answer.user_id] : [],
					)
				: [],
		}));

		let answered = 0;

		for (const answer of answers) {
			const option = answer.option_index === null ? undefined : options[answer.option_index];

			if (option) {
				option.count += 1;
				answered += 1;
			}
		}

		if (question.otherOption !== null) {
			options.push({
				answers: textAnswers,
				count: textAnswers.length,
				label: question.otherOption,
				respondentIds: [],
			});
			answered += textAnswers.length;
		}

		return {
			answered,
			description: question.description,
			id: question.id,
			label: question.label,
			options,
			type: SurveyQuestionType.MultipleChoice,
		};
	}

	return {
		answers: textAnswers,
		description: question.description,
		id: question.id,
		label: question.label,
		type: question.type,
	};
}

export async function fetchSurveyResults(
	surveyId: number,
	pages: readonly SurveyPage[],
	preferences: TimePreferences,
	requestedRespondentIds: readonly string[],
): Promise<{
	pages: SurveyResultsPage[];
	pendingRespondentIds: Snowflake[];
	respondents: UserChipUser[];
	selectedRespondentIds: Snowflake[];
}> {
	const respondentIds = await fetchSurveyRespondentIds(surveyId);
	const respondentIdSet = new Set(respondentIds);

	const selectedRespondentIds = [...new Set(requestedRespondentIds)].filter((respondentId) =>
		respondentIdSet.has(respondentId),
	);

	const [answers, { uncachedUserIds, userChips }] = await Promise.all([
		fetchSurveyAnswers(surveyId, selectedRespondentIds),
		resolveCachedUserChips(respondentIds),
	]);

	const answersByQuestion = new Map<number, SurveyAnswerRow[]>();

	for (const answer of answers) {
		const questionAnswers = answersByQuestion.get(answer.question_id);

		if (questionAnswers) {
			questionAnswers.push(answer);
		} else {
			answersByQuestion.set(answer.question_id, [answer]);
		}
	}

	const dateTimeFormat = dateTimeFormatter(preferences);

	return {
		pages: pages.map((page) => ({
			description: page.description,
			questions: page.questions.map((question) =>
				surveyQuestionResult(
					question,
					answersByQuestion.get(question.id) ?? [],
					dateTimeFormat,
					selectedRespondentIds.length > 0,
				),
			),
			title: page.title,
		})),
		pendingRespondentIds: uncachedUserIds,
		respondents: userChips,
		selectedRespondentIds,
	};
}
