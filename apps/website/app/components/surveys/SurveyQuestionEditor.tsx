import { ActionButton } from "~/components/ActionButton.js";
import { ArrowDownIcon, ArrowUpIcon, TrashIcon } from "~/components/InterfaceIcons.js";
import Select from "~/components/Select";
import { SurveyEditorRow } from "~/components/surveys/SurveyEditorRow.js";
import { SurveyQuestionField } from "~/components/surveys/SurveyQuestionField.js";
import { SurveyQuestionOptionsEditor } from "~/components/surveys/SurveyQuestionOptionsEditor.js";
import { PASSWORD_MANAGER_IGNORE_ATTRIBUTES } from "~/utility/password-manager.js";
import {
	CHECKBOX_CLASS,
	CHECKBOX_LABEL_CLASS,
	NOTE_CLASS,
	textFieldClass,
} from "~/utility/styles.js";
import {
	isSurveyQuestionType,
	SURVEY_MAXIMUM_ANSWER_LENGTH,
	SURVEY_MAXIMUM_OPTION_LENGTH,
	SURVEY_MAXIMUM_OTHER_ANSWER_LENGTH,
	SURVEY_MAXIMUM_QUESTION_DESCRIPTION_LENGTH,
	SURVEY_MAXIMUM_QUESTION_LABEL_LENGTH,
	SURVEY_MINIMUM_OPTIONS,
	type SurveyQuestionContent,
	SurveyQuestionType,
	type SurveyQuestionTypes,
} from "~/utility/surveys.js";

export const SURVEY_DEFAULT_MAXIMUM_LENGTHS = {
	[SurveyQuestionType.FreeForm]: 1000,
	[SurveyQuestionType.OneLine]: 100,
} as const;

const QUESTION_TYPE_OPTIONS = [
	{ label: "Free-form", value: String(SurveyQuestionType.FreeForm) },
	{ label: "One line", value: String(SurveyQuestionType.OneLine) },
	{ label: "Multiple choice", value: String(SurveyQuestionType.MultipleChoice) },
] as const;

const FIELD_LABEL_CLASS = "text-sm font-semibold text-gray-600 dark:text-gray-400" as const;

export interface SurveyEditorQuestion {
	description: string;
	key: string;
	label: string;
	maximumLength: number | null;
	options: readonly string[];
	otherOption: string;
	required: boolean;
	type: SurveyQuestionTypes;
}

export function SurveyQuestionEditor({
	canMoveDown,
	canMoveUp,
	content,
	disabled,
	onChange,
	onDelete,
	onMoveDown,
	onMoveUp,
	question,
	questionNumber,
}: {
	canMoveDown: boolean;
	canMoveUp: boolean;
	content: SurveyQuestionContent;
	disabled: boolean;
	onChange: (question: SurveyEditorQuestion) => void;
	onDelete: () => void;
	onMoveDown: () => void;
	onMoveUp: () => void;
	question: SurveyEditorQuestion;
	questionNumber: number;
}) {
	const previewId = `preview-${question.key}`;
	const editorId = `editor-${question.key}`;

	function changeType(value: string) {
		const type = Number(value);

		if (!isSurveyQuestionType(type) || type === question.type) {
			return;
		}

		if (type === SurveyQuestionType.MultipleChoice) {
			onChange({
				...question,
				maximumLength: null,
				options:
					question.options.length > 0
						? question.options
						: Array.from({ length: SURVEY_MINIMUM_OPTIONS }, () => ""),
				type,
			});

			return;
		}

		onChange({ ...question, maximumLength: SURVEY_DEFAULT_MAXIMUM_LENGTHS[type], type });
	}

	return (
		<SurveyEditorRow
			preview={
				<SurveyQuestionField error={null} inputId={previewId} name={previewId} question={content} />
			}
		>
			<div className="flex items-center justify-between gap-2">
				<h4 className="text-sm font-medium text-gray-900 dark:text-gray-100">
					Question {questionNumber}
				</h4>
				<div className="flex gap-2">
					<ActionButton
						aria-label={`Move question ${questionNumber} up.`}
						disabled={disabled || !canMoveUp}
						onClick={onMoveUp}
						size="icon"
						variant="secondary"
					>
						<ArrowUpIcon className="h-4 w-4" />
					</ActionButton>
					<ActionButton
						aria-label={`Move question ${questionNumber} down.`}
						disabled={disabled || !canMoveDown}
						onClick={onMoveDown}
						size="icon"
						variant="secondary"
					>
						<ArrowDownIcon className="h-4 w-4" />
					</ActionButton>
					<ActionButton
						aria-label={`Delete question ${questionNumber}.`}
						disabled={disabled}
						onClick={onDelete}
						size="icon"
						variant="secondary"
					>
						<TrashIcon className="h-4 w-4" />
					</ActionButton>
				</div>
			</div>

			<div className="grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
				<Select
					disabled={disabled}
					label="Type"
					onChange={changeType}
					options={QUESTION_TYPE_OPTIONS}
					value={String(question.type)}
				/>
				<label className={`${CHECKBOX_LABEL_CLASS} sm:min-h-10`}>
					<input
						checked={question.required}
						className={CHECKBOX_CLASS}
						disabled={disabled}
						onChange={(event) => onChange({ ...question, required: event.currentTarget.checked })}
						type="checkbox"
					/>
					<span>Required</span>
				</label>
			</div>

			<div className="flex flex-col gap-1">
				<label className={FIELD_LABEL_CLASS} htmlFor={`${editorId}-label`}>
					Label
				</label>
				<input
					className={textFieldClass(false, "small")}
					disabled={disabled}
					id={`${editorId}-label`}
					maxLength={SURVEY_MAXIMUM_QUESTION_LABEL_LENGTH}
					onChange={(event) => onChange({ ...question, label: event.currentTarget.value })}
					type="text"
					value={question.label}
					{...PASSWORD_MANAGER_IGNORE_ATTRIBUTES}
				/>
			</div>

			<div className="flex flex-col gap-1">
				<label className={FIELD_LABEL_CLASS} htmlFor={`${editorId}-description`}>
					Description
				</label>
				<textarea
					className={textFieldClass(false, "small")}
					disabled={disabled}
					id={`${editorId}-description`}
					maxLength={SURVEY_MAXIMUM_QUESTION_DESCRIPTION_LENGTH}
					onChange={(event) => onChange({ ...question, description: event.currentTarget.value })}
					rows={2}
					value={question.description}
					{...PASSWORD_MANAGER_IGNORE_ATTRIBUTES}
				/>
			</div>

			{question.type === SurveyQuestionType.MultipleChoice ? (
				<>
					<SurveyQuestionOptionsEditor
						disabled={disabled}
						onChange={(options) => onChange({ ...question, options })}
						options={question.options}
					/>
					<div className="flex flex-col gap-1">
						<label className={FIELD_LABEL_CLASS} htmlFor={`${editorId}-other-option`}>
							Other option
						</label>
						<input
							className={textFieldClass(false, "small")}
							disabled={disabled}
							id={`${editorId}-other-option`}
							maxLength={SURVEY_MAXIMUM_OPTION_LENGTH}
							onChange={(event) =>
								onChange({ ...question, otherOption: event.currentTarget.value })
							}
							type="text"
							value={question.otherOption}
							{...PASSWORD_MANAGER_IGNORE_ATTRIBUTES}
						/>
						<p className={NOTE_CLASS}>
							Shown last. Choosing it opens a box that must be filled in, up to{" "}
							{SURVEY_MAXIMUM_OTHER_ANSWER_LENGTH} characters. Leave it empty for no other option.
						</p>
					</div>
				</>
			) : (
				<div className="flex flex-col gap-1">
					<label className={FIELD_LABEL_CLASS} htmlFor={`${editorId}-maximum-length`}>
						Character limit
					</label>
					<input
						className={textFieldClass(false, "small")}
						disabled={disabled}
						id={`${editorId}-maximum-length`}
						max={SURVEY_MAXIMUM_ANSWER_LENGTH}
						min={1}
						onChange={(event) => {
							const maximumLength = event.currentTarget.valueAsNumber;
							onChange({
								...question,
								maximumLength: Number.isNaN(maximumLength) ? null : maximumLength,
							});
						}}
						type="number"
						value={question.maximumLength ?? ""}
						{...PASSWORD_MANAGER_IGNORE_ATTRIBUTES}
					/>
				</div>
			)}
		</SurveyEditorRow>
	);
}
