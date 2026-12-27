import { EXCLUDE_TOP_BAR_AND_FOOTER, PUBLIC_PATHS } from "~/utility/constants.js";

export const SurveyQuestionType = {
	FreeForm: 0,
	OneLine: 1,
	MultipleChoice: 2,
} as const;

export type SurveyQuestionTypes = (typeof SurveyQuestionType)[keyof typeof SurveyQuestionType];

const SURVEY_QUESTION_TYPE_VALUES = Object.values(SurveyQuestionType);
export const SURVEY_MAXIMUM_ANSWER_LENGTH = 4000 as const;
export const SURVEY_MAXIMUM_TITLE_LENGTH = 256 as const;
export const SURVEY_MAXIMUM_DESCRIPTION_LENGTH = 4096 as const;
export const SURVEY_MAXIMUM_QUESTION_LABEL_LENGTH = 256 as const;
export const SURVEY_MAXIMUM_QUESTION_DESCRIPTION_LENGTH = 2048 as const;
export const SURVEY_MAXIMUM_OPTION_LENGTH = 256 as const;
export const SURVEY_MAXIMUM_OTHER_ANSWER_LENGTH = 100 as const;
export const SURVEY_MINIMUM_OPTIONS = 2 as const;
export const SURVEY_MAXIMUM_HEART_REWARD = 5 as const;
export const SURVEY_COOKIE_MAX_AGE = 31536000 as const;
export const SURVEY_DISMISSED_COOKIE_VALUE = "dismissed" as const;
export const SURVEY_RESPONDED_COOKIE_VALUE = "responded" as const;
export const SURVEY_PAGE_PARAMETER = "page" as const;
export const SURVEY_OTHER_OPTION_VALUE = "other" as const;
export const SURVEY_RESPONDENT_PARAMETER = "respondent" as const;
export const SURVEY_QUESTIONS_FIELD_NAME = "questions" as const;
export const SURVEY_ANONYMOUS_FIELD_NAME = "anonymous" as const;

export const SURVEY_BANNER_PATHS = PUBLIC_PATHS.filter(
	(path) => !(EXCLUDE_TOP_BAR_AND_FOOTER as readonly string[]).includes(path),
);

export type SurveyState = "closed" | "draft" | "open";

export type SurveyAnswerError = "invalid-option" | "other-required" | "required" | "too-long";

export interface SurveyQuestionContent {
	description: string | null;
	label: string;
	maximumLength: number | null;
	options: readonly string[];
	otherOption: string | null;
	required: boolean;
	type: SurveyQuestionTypes;
}

export interface SurveyQuestion extends SurveyQuestionContent {
	id: number;
}

export interface SurveyPage {
	description: string | null;
	questions: readonly SurveyQuestion[];
	title: string | null;
}

export interface SurveyAnswer {
	content: string | null;
	optionIndex: number | null;
	questionId: number;
}

export interface SurveyDraftPage {
	description: string | null;
	questions: readonly SurveyQuestionContent[];
	title: string | null;
}

export function isSurveyQuestionType(value: unknown): value is SurveyQuestionTypes {
	return (SURVEY_QUESTION_TYPE_VALUES as readonly unknown[]).includes(value);
}

export function surveyCookieName(surveyId: number) {
	return `survey_${surveyId}`;
}

export function surveyQuestionFieldName(questionId: number) {
	return `question-${questionId}`;
}

export function surveyOtherAnswerFieldName(questionFieldName: string) {
	return `${questionFieldName}-other`;
}

export function surveyQuestionIds(pages: readonly SurveyPage[]) {
	return pages.flatMap((page) => page.questions.map((question) => question.id)).join(",");
}

export function surveyState(openedAt: Date | null, closedAt: Date | null, now: Date): SurveyState {
	if (openedAt === null || openedAt > now) {
		return "draft";
	}

	return closedAt !== null && closedAt <= now ? "closed" : "open";
}

export function surveyDraftProblem(pages: readonly SurveyDraftPage[]) {
	if (pages.length === 0) {
		return "A survey needs at least one page.";
	}

	for (const [pageIndex, page] of pages.entries()) {
		const pageName = `Page ${pageIndex + 1}`;

		if (page.title !== null && page.title.length > SURVEY_MAXIMUM_TITLE_LENGTH) {
			return `${pageName} has a title longer than ${SURVEY_MAXIMUM_TITLE_LENGTH} characters.`;
		}

		if (page.description !== null && page.description.length > SURVEY_MAXIMUM_DESCRIPTION_LENGTH) {
			return `${pageName} has a description longer than ${SURVEY_MAXIMUM_DESCRIPTION_LENGTH} characters.`;
		}

		for (const [questionIndex, question] of page.questions.entries()) {
			const name = `${pageName}, question ${questionIndex + 1}`;

			if (question.label.trim() === "") {
				return `${name} needs a label.`;
			}

			if (question.label.length > SURVEY_MAXIMUM_QUESTION_LABEL_LENGTH) {
				return `${name} has a label longer than ${SURVEY_MAXIMUM_QUESTION_LABEL_LENGTH} characters.`;
			}

			if (
				question.description !== null &&
				question.description.length > SURVEY_MAXIMUM_QUESTION_DESCRIPTION_LENGTH
			) {
				return `${name} has a description longer than ${SURVEY_MAXIMUM_QUESTION_DESCRIPTION_LENGTH} characters.`;
			}

			if (question.type === SurveyQuestionType.MultipleChoice) {
				const options = question.options.map((option) => option.trim());

				if (options.length < SURVEY_MINIMUM_OPTIONS) {
					return `${name} needs at least ${SURVEY_MINIMUM_OPTIONS} options.`;
				}

				if (options.includes("")) {
					return `${name} has an empty option.`;
				}

				const choices =
					question.otherOption === null ? options : [...options, question.otherOption];

				if (choices.some((option) => option.length > SURVEY_MAXIMUM_OPTION_LENGTH)) {
					return `${name} has an option longer than ${SURVEY_MAXIMUM_OPTION_LENGTH} characters.`;
				}

				if (new Set(choices).size !== choices.length) {
					return `${name} has the same option twice.`;
				}

				continue;
			}

			if (
				question.maximumLength === null ||
				!Number.isInteger(question.maximumLength) ||
				question.maximumLength < 1 ||
				question.maximumLength > SURVEY_MAXIMUM_ANSWER_LENGTH
			) {
				return `${name} needs a character limit from 1 to ${SURVEY_MAXIMUM_ANSWER_LENGTH}.`;
			}
		}
	}

	return null;
}

function surveyFieldText(formData: FormData, name: string) {
	const value = formData.get(name);
	return typeof value === "string" ? value.replaceAll("\r\n", "\n").trim() : "";
}

export function parseSurveyAnswers(pages: readonly SurveyPage[], formData: FormData) {
	const answers: SurveyAnswer[] = [];
	const errors: Record<number, SurveyAnswerError> = {};

	for (const page of pages) {
		for (const question of page.questions) {
			const name = surveyQuestionFieldName(question.id);
			const text = surveyFieldText(formData, name);

			if (text === "") {
				if (question.required) {
					errors[question.id] = "required";
				}

				continue;
			}

			if (question.type === SurveyQuestionType.MultipleChoice) {
				if (question.otherOption !== null && text === SURVEY_OTHER_OPTION_VALUE) {
					const otherAnswer = surveyFieldText(formData, surveyOtherAnswerFieldName(name));

					if (otherAnswer === "") {
						errors[question.id] = "other-required";
						continue;
					}

					if (otherAnswer.length > SURVEY_MAXIMUM_OTHER_ANSWER_LENGTH) {
						errors[question.id] = "too-long";
						continue;
					}

					answers.push({ content: otherAnswer, optionIndex: null, questionId: question.id });
					continue;
				}

				const optionIndex = /^\d+$/.test(text) ? Number(text) : -1;

				if (optionIndex < 0 || optionIndex >= question.options.length) {
					errors[question.id] = "invalid-option";
					continue;
				}

				answers.push({ content: null, optionIndex, questionId: question.id });
				continue;
			}

			if (text.length > (question.maximumLength ?? SURVEY_MAXIMUM_ANSWER_LENGTH)) {
				errors[question.id] = "too-long";
				continue;
			}

			answers.push({ content: text, optionIndex: null, questionId: question.id });
		}
	}

	return { answers, errors };
}
