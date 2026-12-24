import { ActionButton } from "~/components/ActionButton.js";
import { PlusIcon, TrashIcon } from "~/components/InterfaceIcons.js";
import { SurveyEditorRow } from "~/components/surveys/SurveyEditorRow.js";
import { SurveyPageHeader } from "~/components/surveys/SurveyPageHeader.js";
import {
	type SurveyEditorQuestion,
	SurveyQuestionEditor,
} from "~/components/surveys/SurveyQuestionEditor.js";
import { PASSWORD_MANAGER_IGNORE_ATTRIBUTES } from "~/utility/password-manager.js";
import { SECTION_CARD_CLASS, textFieldClass } from "~/utility/styles.js";
import {
	SURVEY_MAXIMUM_DESCRIPTION_LENGTH,
	SURVEY_MAXIMUM_TITLE_LENGTH,
	type SurveyDraftPage,
} from "~/utility/surveys.js";

const FIELD_LABEL_CLASS = "text-sm font-semibold text-gray-600 dark:text-gray-400" as const;

export interface SurveyEditorPage {
	description: string;
	key: string;
	questions: readonly SurveyEditorQuestion[];
	title: string;
}

export function SurveyPageEditor({
	deletable,
	disabled,
	draft,
	hasNextPage,
	hasPreviousPage,
	onAddQuestion,
	onChange,
	onDelete,
	onMoveQuestion,
	page,
	pageNumber,
}: {
	deletable: boolean;
	disabled: boolean;
	draft: SurveyDraftPage;
	hasNextPage: boolean;
	hasPreviousPage: boolean;
	onAddQuestion: () => void;
	onChange: (page: SurveyEditorPage) => void;
	onDelete: () => void;
	onMoveQuestion: (questionIndex: number, direction: -1 | 1) => void;
	page: SurveyEditorPage;
	pageNumber: number;
}) {
	const editorId = `editor-${page.key}`;
	const lastQuestionIndex = page.questions.length - 1;

	return (
		<section className={SECTION_CARD_CLASS}>
			<SurveyEditorRow
				preview={<SurveyPageHeader description={draft.description} title={draft.title} />}
			>
				<div className="flex items-center justify-between gap-2">
					<h3 className="text-sm font-medium text-gray-900 dark:text-gray-100">
						Page {pageNumber}
					</h3>
					<ActionButton disabled={disabled || !deletable} onClick={onDelete} variant="secondary">
						<TrashIcon className="h-4 w-4" />
						<span>Delete page</span>
					</ActionButton>
				</div>

				<div className="flex flex-col gap-1">
					<label className={FIELD_LABEL_CLASS} htmlFor={`${editorId}-title`}>
						Title
					</label>
					<input
						className={textFieldClass(false, "small")}
						disabled={disabled}
						id={`${editorId}-title`}
						maxLength={SURVEY_MAXIMUM_TITLE_LENGTH}
						onChange={(event) => onChange({ ...page, title: event.currentTarget.value })}
						type="text"
						value={page.title}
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
						maxLength={SURVEY_MAXIMUM_DESCRIPTION_LENGTH}
						onChange={(event) => onChange({ ...page, description: event.currentTarget.value })}
						rows={3}
						value={page.description}
						{...PASSWORD_MANAGER_IGNORE_ATTRIBUTES}
					/>
				</div>
			</SurveyEditorRow>

			{page.questions.length > 0 && (
				<div className="flex flex-col gap-6">
					{page.questions.map((question, questionIndex) => (
						<SurveyQuestionEditor
							canMoveDown={hasNextPage || questionIndex < lastQuestionIndex}
							canMoveUp={hasPreviousPage || questionIndex > 0}
							content={draft.questions[questionIndex]!}
							disabled={disabled}
							key={question.key}
							onChange={(changedQuestion) =>
								onChange({
									...page,
									questions: page.questions.with(questionIndex, changedQuestion),
								})
							}
							onDelete={() =>
								onChange({ ...page, questions: page.questions.toSpliced(questionIndex, 1) })
							}
							onMoveDown={() => onMoveQuestion(questionIndex, 1)}
							onMoveUp={() => onMoveQuestion(questionIndex, -1)}
							question={question}
							questionNumber={questionIndex + 1}
						/>
					))}
				</div>
			)}

			<ActionButton
				className="sm:w-fit"
				disabled={disabled}
				onClick={onAddQuestion}
				variant="secondary"
			>
				<PlusIcon className="h-4 w-4" />
				<span>Add question</span>
			</ActionButton>
		</section>
	);
}
