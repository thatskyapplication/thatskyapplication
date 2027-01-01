import { clsx } from "clsx";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { PASSWORD_MANAGER_IGNORE_ATTRIBUTES } from "~/utility/password-manager.js";
import {
	characterCountClass,
	FIELD_ERROR_CLASS,
	FIELD_FOOTER_CLASS,
	SELECTABLE_OPTION_CARD_CLASS,
	SUBSECTION_HEADING_CLASS,
	textFieldClass,
	VIEW_LINK_CLASS,
} from "~/utility/styles.js";
import {
	SURVEY_MAXIMUM_ANSWER_LENGTH,
	SURVEY_MAXIMUM_OTHER_ANSWER_LENGTH,
	SURVEY_OTHER_OPTION_VALUE,
	type SurveyQuestionContent,
	SurveyQuestionType,
	surveyOtherAnswerFieldName,
} from "~/utility/surveys.js";

const DESCRIPTION_CLASS = "text-sm whitespace-pre-line text-gray-600 dark:text-gray-400" as const;

export function SurveyQuestionField({
	disabled = false,
	error,
	inputId,
	name,
	question,
}: {
	disabled?: boolean;
	error: string | null;
	inputId: string;
	name: string;
	question: SurveyQuestionContent;
}) {
	const { t } = useTranslation();
	const [length, setLength] = useState(0);
	const [selectedValue, setSelectedValue] = useState<string | null>(null);
	const [otherAnswer, setOtherAnswer] = useState("");
	const descriptionId = `${inputId}-description`;
	const errorId = `${inputId}-error`;

	const describedByIds = [];

	if (question.description) {
		describedByIds.push(descriptionId);
	}

	if (error) {
		describedByIds.push(errorId);
	}

	const describedBy = describedByIds.length > 0 ? describedByIds.join(" ") : undefined;

	const label = (
		<>
			{question.label}
			{!question.required && (
				<span className="ms-2 text-sm font-normal text-gray-500 dark:text-gray-400">
					{t("surveys.optional", { ns: "features" })}
				</span>
			)}
		</>
	);

	const description = question.description && (
		<p className={DESCRIPTION_CLASS} id={descriptionId}>
			{question.description}
		</p>
	);

	if (question.type === SurveyQuestionType.MultipleChoice) {
		const clearable = !question.required && selectedValue !== null;

		const choices = question.options.map((option, index) => ({
			label: option,
			value: String(index),
		}));

		if (question.otherOption !== null) {
			choices.push({ label: question.otherOption, value: SURVEY_OTHER_OPTION_VALUE });
		}

		return (
			<fieldset aria-describedby={describedBy} className="flex flex-col gap-2">
				<legend className={clsx(SUBSECTION_HEADING_CLASS, "mb-1")}>{label}</legend>
				{description}
				<div className="grid gap-2">
					{choices.map((choice) => (
						<label
							className={disabled ? "cursor-not-allowed" : "cursor-pointer"}
							key={`${choice.value}-${choice.label}`}
						>
							<input
								checked={selectedValue === choice.value}
								className="peer sr-only"
								disabled={disabled}
								name={name}
								onChange={() => setSelectedValue(choice.value)}
								required={question.required}
								type="radio"
								value={choice.value}
							/>
							<div
								className={clsx(
									SELECTABLE_OPTION_CARD_CLASS,
									"px-3 py-2 text-sm font-medium wrap-break-word text-gray-900 dark:text-gray-100",
								)}
							>
								{choice.label}
							</div>
						</label>
					))}
					{question.otherOption !== null && selectedValue === SURVEY_OTHER_OPTION_VALUE && (
						<>
							<input
								aria-describedby={error ? errorId : undefined}
								aria-invalid={error ? true : undefined}
								aria-label={question.otherOption}
								className={textFieldClass(Boolean(error), "medium")}
								maxLength={SURVEY_MAXIMUM_OTHER_ANSWER_LENGTH}
								name={surveyOtherAnswerFieldName(name)}
								onChange={(event) => setOtherAnswer(event.target.value)}
								readOnly={disabled}
								required
								type="text"
								value={otherAnswer}
								{...PASSWORD_MANAGER_IGNORE_ATTRIBUTES}
							/>
							<span className={clsx(characterCountClass(false), "justify-self-end")}>
								{`${otherAnswer.length}/${SURVEY_MAXIMUM_OTHER_ANSWER_LENGTH}`}
							</span>
						</>
					)}
				</div>
				{(error || clearable) && (
					<div className={FIELD_FOOTER_CLASS}>
						{error ? (
							<p className={FIELD_ERROR_CLASS} id={errorId}>
								{error}
							</p>
						) : (
							<span />
						)}
						{clearable && (
							<button
								className={clsx(VIEW_LINK_CLASS, "disabled:opacity-60")}
								disabled={disabled}
								onClick={(event) => {
									setSelectedValue(null);
									event.currentTarget.closest("fieldset")?.querySelector("input")?.focus();
								}}
								type="button"
							>
								{t("surveys.clear-selection", { ns: "features" })}
							</button>
						)}
					</div>
				)}
			</fieldset>
		);
	}

	const maximumLength = question.maximumLength ?? SURVEY_MAXIMUM_ANSWER_LENGTH;

	const fieldProps = {
		"aria-describedby": describedBy,
		"aria-invalid": error ? true : undefined,
		className: textFieldClass(Boolean(error), "medium"),
		id: inputId,
		maxLength: maximumLength,
		name,
		readOnly: disabled,
		required: question.required,
		...PASSWORD_MANAGER_IGNORE_ATTRIBUTES,
	};

	return (
		<div className="flex flex-col gap-2">
			<label className={SUBSECTION_HEADING_CLASS} htmlFor={inputId}>
				{label}
			</label>
			{description}
			{question.type === SurveyQuestionType.OneLine ? (
				<input
					{...fieldProps}
					onChange={(event) => setLength(event.currentTarget.value.length)}
					type="text"
				/>
			) : (
				<textarea
					{...fieldProps}
					onChange={(event) => setLength(event.currentTarget.value.length)}
					rows={4}
				/>
			)}
			<div className={FIELD_FOOTER_CLASS}>
				{error ? (
					<p className={FIELD_ERROR_CLASS} id={errorId}>
						{error}
					</p>
				) : (
					<span />
				)}
				<span className={characterCountClass(length > maximumLength)}>
					{`${length}/${maximumLength}`}
				</span>
			</div>
		</div>
	);
}
