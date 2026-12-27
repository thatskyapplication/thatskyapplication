import { parseCookie } from "cookie";
import type { Packet } from "@thatskyapplication/utility";
import { APPLICATION_ID } from "~/config.server.js";
import database from "~/database.server.js";
import pino from "~/pino.js";
import {
	isSurveyQuestionType,
	type SurveyAnswer,
	type SurveyQuestion,
	type SurveyPage,
	surveyCookieName,
} from "~/utility/surveys.js";

function toSurveyQuestion(packet: Packet<"survey_questions">): SurveyQuestion {
	if (!isSurveyQuestionType(packet.type)) {
		throw new Error(`Unknown survey question type ${packet.type} on question ${packet.id}.`);
	}

	return {
		description: packet.description,
		id: packet.id,
		label: packet.label,
		maximumLength: packet.maximum_length,
		options: packet.options ?? [],
		otherOption: packet.other_option,
		required: packet.required,
		type: packet.type,
	};
}

export function parseSurveyId(value: string | undefined) {
	return value !== undefined && /^\d{1,9}$/.test(value) ? Number(value) : null;
}

export async function fetchSurvey(surveyId: number) {
	const survey = await database
		.selectFrom("surveys")
		.selectAll()
		.where("id", "=", surveyId)
		.executeTakeFirst();

	if (!survey) {
		return null;
	}

	const [pagePackets, questionPackets] = await Promise.all([
		database
			.selectFrom("survey_pages")
			.selectAll()
			.where("survey_id", "=", surveyId)
			.orderBy("position")
			.execute(),
		database
			.selectFrom("survey_questions")
			.selectAll()
			.where("survey_id", "=", surveyId)
			.orderBy("page")
			.orderBy("position")
			.execute(),
	]);

	const pages = new Map<number, SurveyPage & { questions: SurveyQuestion[] }>();

	for (const packet of pagePackets) {
		pages.set(packet.position, {
			description: packet.description,
			questions: [],
			title: packet.title,
		});
	}

	for (const packet of questionPackets) {
		pages.get(packet.page)!.questions.push(toSurveyQuestion(packet));
	}

	return { pages: [...pages.values()], survey };
}

export async function fetchSurveyBanner(
	pathname: string,
	cookieHeader: string | null,
	userId: string | null,
) {
	const now = new Date();

	const packets = await database
		.selectFrom("surveys")
		.select(["id", "title"])
		.where((eb) => eb(eb.val(pathname), "=", eb.fn.any("banner_paths")))
		.where("opened_at", "<=", now)
		.where((eb) => eb.or([eb("closed_at", "is", null), eb("closed_at", ">", now)]))
		.$if(userId !== null, (query) =>
			query.where((eb) =>
				eb.not(
					eb.exists(
						eb
							.selectFrom("survey_responses")
							.select("survey_responses.id")
							.whereRef("survey_responses.survey_id", "=", "surveys.id")
							.where("survey_responses.user_id", "=", userId),
					),
				),
			),
		)
		.orderBy("id", "desc")
		.execute()
		.catch((error: unknown) => {
			pino.error(error, "Failed to fetch the survey banner.");
			return [];
		});

	if (packets.length === 0) {
		return null;
	}

	const cookies = parseCookie(cookieHeader ?? "");
	return packets.find((packet) => cookies[surveyCookieName(packet.id)] === undefined) ?? null;
}

export async function hasNamedSurveyResponse(surveyId: number, userId: string) {
	const packet = await database
		.selectFrom("survey_responses")
		.select("id")
		.where("survey_id", "=", surveyId)
		.where("user_id", "=", userId)
		.executeTakeFirst();

	return packet !== undefined;
}

export async function saveSurveyResponse(
	surveyId: number,
	userId: string | null,
	answers: readonly SurveyAnswer[],
	heartReward: number,
) {
	return database.transaction().execute(async (transaction) => {
		const response = await transaction
			.insertInto("survey_responses")
			.values({ survey_id: surveyId, user_id: userId })
			.onConflict((oc) => oc.columns(["survey_id", "user_id"]).doNothing())
			.returning("id")
			.executeTakeFirst();

		if (!response) {
			return 0;
		}

		if (answers.length > 0) {
			await transaction
				.insertInto("survey_answers")
				.values(
					answers.map((answer) => ({
						content: answer.content,
						option_index: answer.optionIndex,
						question_id: answer.questionId,
						response_id: response.id,
					})),
				)
				.execute();
		}

		if (userId !== null && heartReward > 0) {
			await transaction
				.insertInto("hearts")
				.values({
					count: heartReward,
					giftee_id: userId,
					timestamp: new Date(),
					user_id: APPLICATION_ID,
				})
				.execute();

			return heartReward;
		}

		return 0;
	});
}
