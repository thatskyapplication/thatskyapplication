import { Field } from "@base-ui/react/field";
import { Switch } from "@base-ui/react/switch";
import { type SyntheticEvent, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Form, useSearchParams } from "react-router";
import { ActionButton, ActionLink } from "~/components/ActionButton";
import { EmojiIcon } from "~/components/EmojiIcon.js";
import { LogInIcon } from "~/components/InterfaceIcons.js";
import { SurveyPageHeader } from "~/components/surveys/SurveyPageHeader";
import { SurveyQuestionField } from "~/components/surveys/SurveyQuestionField";
import { useIsSaving } from "~/hooks/use-is-saving.js";
import { EMOTE_EMOJIS, MISCELLANEOUS_EMOJIS } from "~/utility/emojis.js";
import {
	FORM_ERROR_BANNER_CLASS,
	NOTE_CLASS,
	SECTION_CARD_CLASS,
	SWITCH_CLASS,
	SWITCH_THUMB_CLASS,
} from "~/utility/styles.js";
import {
	parseSurveyAnswers,
	SURVEY_ANONYMOUS_FIELD_NAME,
	SURVEY_MAXIMUM_OTHER_ANSWER_LENGTH,
	SURVEY_PAGE_PARAMETER,
	SURVEY_QUESTIONS_FIELD_NAME,
	type SurveyAnswerError,
	type SurveyPage,
	type SurveyQuestion,
	SurveyQuestionType,
	surveyOtherAnswerFieldName,
	surveyQuestionFieldName,
	surveyQuestionIds,
} from "~/utility/surveys.js";

const SURVEY_ANSWER_ERROR_KEYS = {
	"invalid-option": "surveys.error-invalid-option",
	"other-required": "surveys.error-other-required",
	required: "surveys.error-required",
	"too-long": "surveys.error-too-long",
} as const satisfies Readonly<Record<SurveyAnswerError, string>>;

type SurveyAnswerErrors = Readonly<Partial<Record<number, SurveyAnswerError>>>;

function questionInputId(questionId: number) {
	return `survey-question-${questionId}`;
}

function focusQuestion(questionId: number) {
	const name = surveyQuestionFieldName(questionId);

	(
		document.querySelector<HTMLElement>(`[name="${surveyOtherAnswerFieldName(name)}"]`) ??
		document.querySelector<HTMLElement>(`[name="${name}"]`)
	)?.focus();
}

export function SurveyForm({
	changed,
	description,
	errors: serverErrors,
	heartReward,
	pages,
	signInURL,
	userDisplayName,
}: {
	changed: boolean;
	description: string | null;
	errors: SurveyAnswerErrors | null;
	heartReward: number;
	pages: readonly SurveyPage[];
	signInURL: string | null;
	userDisplayName: string | null;
}) {
	const { t } = useTranslation();
	const [searchParams, setSearchParams] = useSearchParams();
	const isSaving = useIsSaving();
	const formReference = useRef<HTMLFormElement>(null);
	const pendingFocusReference = useRef<number | null>(null);
	const [errors, setErrors] = useState(serverErrors);
	const [previousServerErrors, setPreviousServerErrors] = useState(serverErrors);

	if (serverErrors !== previousServerErrors) {
		setPreviousServerErrors(serverErrors);
		setErrors(serverErrors);
	}

	const lastPage = pages.length - 1;

	const heartRewardText =
		heartReward > 0 ? t("surveys.heart-reward", { count: heartReward, ns: "features" }) : null;
	const requestedPage = Number(searchParams.get(SURVEY_PAGE_PARAMETER));

	const currentPage =
		Number.isInteger(requestedPage) && requestedPage > 0 ? Math.min(requestedPage, lastPage) : 0;

	useEffect(() => {
		const questionId = pendingFocusReference.current;

		if (questionId === null) {
			return;
		}

		pendingFocusReference.current = null;
		focusQuestion(questionId);
	}, [currentPage]);

	const showPage = (page: number) => {
		setSearchParams(page === 0 ? {} : { [SURVEY_PAGE_PARAMETER]: String(page) });
	};

	const showFirstError = (
		checkedPages: readonly SurveyPage[],
		answerErrors: SurveyAnswerErrors,
	) => {
		setErrors(answerErrors);

		for (const page of checkedPages) {
			const question = page.questions.find(({ id }) => answerErrors[id] !== undefined);

			if (!question) {
				continue;
			}

			const pageIndex = pages.indexOf(page);

			if (pageIndex === currentPage) {
				focusQuestion(question.id);
			} else {
				pendingFocusReference.current = question.id;
				showPage(pageIndex);
			}

			return true;
		}

		return false;
	};

	const showNextPage = () => {
		const form = formReference.current;
		const page = pages[currentPage];

		if (!form || !page) {
			return;
		}

		const { errors: answerErrors } = parseSurveyAnswers([page], new FormData(form));

		if (!showFirstError([page], answerErrors)) {
			showPage(currentPage + 1);
		}
	};

	const submit = (event: SyntheticEvent<HTMLFormElement, SubmitEvent>) => {
		if (isSaving) {
			event.preventDefault();
			return;
		}

		const { errors: answerErrors } = parseSurveyAnswers(pages, new FormData(event.currentTarget));

		if (showFirstError(pages, answerErrors)) {
			event.preventDefault();
		}
	};

	const errorMessage = (question: SurveyQuestion) => {
		const error = errors?.[question.id];

		return error === undefined
			? null
			: t(SURVEY_ANSWER_ERROR_KEYS[error], {
					maximum:
						question.type === SurveyQuestionType.MultipleChoice
							? SURVEY_MAXIMUM_OTHER_ANSWER_LENGTH
							: question.maximumLength,
					ns: "features",
				});
	};

	return (
		<Form
			className="flex flex-col gap-4"
			data-sentry-block
			method="post"
			noValidate
			onKeyDown={(event) => {
				if (event.key === "Enter" && event.target instanceof HTMLInputElement) {
					event.preventDefault();
				}
			}}
			onSubmit={submit}
			ref={formReference}
		>
			<input name={SURVEY_QUESTIONS_FIELD_NAME} type="hidden" value={surveyQuestionIds(pages)} />
			{description && (
				<p
					className="text-sm wrap-break-word whitespace-pre-line text-gray-800 dark:text-gray-200"
					hidden={currentPage !== 0}
				>
					{description}
				</p>
			)}
			{signInURL !== null && (
				<div
					className="flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-white px-4 py-3 dark:bg-gray-800"
					hidden={currentPage !== 0}
				>
					<div className="min-w-0 flex-1 text-sm text-gray-700 dark:text-gray-300">
						{t("surveys.sign-in-prompt", { ns: "features" })}
						{heartRewardText && (
							<>
								{` ${heartRewardText} `}
								<EmojiIcon
									className="inline-block h-4 w-4 align-text-bottom"
									emoji={MISCELLANEOUS_EMOJIS.Heart}
								/>
								<EmojiIcon
									className="inline-block h-4 w-4 align-text-bottom"
									emoji={EMOTE_EMOJIS.Grateful}
								/>
							</>
						)}
					</div>
					<ActionLink to={signInURL} variant="secondary">
						<LogInIcon aria-hidden="true" className="h-4 w-4" />
						{t("sign-in", { ns: "general" })}
					</ActionLink>
				</div>
			)}
			{pages.map((page, pageIndex) => (
				<section className="flex flex-col gap-4" hidden={pageIndex !== currentPage} key={pageIndex}>
					<SurveyPageHeader description={page.description} divider title={page.title} />
					<div className={SECTION_CARD_CLASS}>
						<div className="flex flex-col gap-6">
							{page.questions.map((question) => (
								<SurveyQuestionField
									disabled={isSaving}
									error={errorMessage(question)}
									inputId={questionInputId(question.id)}
									key={question.id}
									name={surveyQuestionFieldName(question.id)}
									question={question}
								/>
							))}
						</div>
					</div>
				</section>
			))}
			{userDisplayName !== null && (
				<div className="flex flex-col gap-2" hidden={currentPage !== lastPage}>
					<p className="text-sm text-gray-700 dark:text-gray-300">
						{t("surveys.answering-as", { name: userDisplayName, ns: "features" })}
					</p>
					<Field.Root className="flex items-start gap-3">
						<Switch.Root
							className={SWITCH_CLASS}
							disabled={isSaving}
							name={SURVEY_ANONYMOUS_FIELD_NAME}
							value="true"
						>
							<Switch.Thumb className={SWITCH_THUMB_CLASS} />
						</Switch.Root>
						<div className="flex flex-col gap-0.5">
							<Field.Label className="cursor-pointer text-sm font-medium text-gray-900 dark:text-gray-100">
								{t("surveys.anonymous", { ns: "features" })}
							</Field.Label>
							<Field.Description className={NOTE_CLASS}>
								{t(
									heartReward > 0
										? "surveys.anonymous-description-heart-reward"
										: "surveys.anonymous-description",
									{ ns: "features" },
								)}
							</Field.Description>
						</div>
					</Field.Root>
				</div>
			)}
			{changed && (
				<p className={FORM_ERROR_BANNER_CLASS} role="alert">
					{t("surveys.error-changed", { ns: "features" })}
				</p>
			)}
			<div className="flex flex-wrap items-center justify-between gap-3">
				<span className="text-sm text-gray-600 dark:text-gray-400">
					{pages.length > 1 &&
						t("surveys.page-of", { ns: "features", page: currentPage + 1, total: pages.length })}
				</span>
				<div className="flex gap-2">
					{currentPage > 0 && (
						<ActionButton
							disabled={isSaving}
							onClick={() => showPage(currentPage - 1)}
							variant="secondary"
						>
							{t("navigation-back", { ns: "general" })}
						</ActionButton>
					)}
					{currentPage < lastPage ? (
						<ActionButton key="next" onClick={showNextPage} variant="primary">
							{t("navigation-next", { ns: "general" })}
						</ActionButton>
					) : (
						<ActionButton aria-disabled={isSaving} key="submit" type="submit" variant="primary">
							{isSaving
								? t("surveys.submitting", { ns: "features" })
								: t("surveys.submit", { ns: "features" })}
						</ActionButton>
					)}
				</div>
			</div>
		</Form>
	);
}
