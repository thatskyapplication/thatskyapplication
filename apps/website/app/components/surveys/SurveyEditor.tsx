import { useRef, useState } from "react";
import { Form, useNavigation } from "react-router";
import { ActionButton } from "~/components/ActionButton.js";
import { CheckIcon, PencilIcon, PlusIcon, SaveIcon } from "~/components/InterfaceIcons.js";
import { type SurveyEditorPage, SurveyPageEditor } from "~/components/surveys/SurveyPageEditor.js";
import { SURVEY_DEFAULT_MAXIMUM_LENGTHS } from "~/components/surveys/SurveyQuestionEditor.js";
import { SurveyQuestionsPreview } from "~/components/surveys/SurveyQuestionsPreview.js";
import { useIsSaving } from "~/hooks/use-is-saving.js";
import {
	FIELD_ERROR_CLASS,
	FORM_ERROR_BANNER_CLASS,
	SUCCESS_BANNER_CLASS,
} from "~/utility/styles.js";
import {
	type SurveyDraftPage,
	type SurveyPage,
	SurveyQuestionType,
	surveyDraftProblem,
} from "~/utility/surveys.js";

const SAVE_BAR_CLASS =
	"sticky bottom-4 z-10 flex flex-col gap-2 rounded-lg border border-gray-200 bg-white p-3 shadow-lg dark:border-gray-700 dark:bg-gray-800" as const;

function editorPages(pages: readonly SurveyPage[]): SurveyEditorPage[] {
	return pages.map((page, pageIndex) => ({
		description: page.description ?? "",
		key: `page-${pageIndex}`,
		questions: page.questions.map((question) => ({
			description: question.description ?? "",
			key: `question-${question.id}`,
			label: question.label,
			maximumLength: question.maximumLength,
			options: question.options,
			otherOption: question.otherOption ?? "",
			required: question.required,
			type: question.type,
		})),
		title: page.title ?? "",
	}));
}

function draftPages(pages: readonly SurveyEditorPage[]): SurveyDraftPage[] {
	return pages.map((page) => ({
		description: page.description.trim() || null,
		questions: page.questions.map((question) => {
			const multipleChoice = question.type === SurveyQuestionType.MultipleChoice;

			return {
				description: question.description.trim() || null,
				label: question.label.trim(),
				maximumLength: multipleChoice ? null : question.maximumLength,
				options: multipleChoice ? question.options.map((option) => option.trim()) : [],
				otherOption: multipleChoice ? question.otherOption.trim() || null : null,
				required: question.required,
				type: question.type,
			};
		}),
		title: page.title.trim() || null,
	}));
}

export function SurveyEditor({
	error,
	pages: loadedPages,
	saved,
}: {
	error: string | null;
	pages: readonly SurveyPage[];
	saved: boolean;
}) {
	const isSaving = useIsSaving();
	const navigation = useNavigation();
	const saving = navigation.formData?.get("intent") === "questions";
	const [editing, setEditing] = useState(false);
	const [previousSaving, setPreviousSaving] = useState(saving);
	const [resultDismissed, setResultDismissed] = useState(false);
	const [pages, setPages] = useState(() => editorPages(loadedPages));
	const nextKey = useRef(0);
	const draft = draftPages(pages);
	const draftJSON = JSON.stringify(draft);
	const problem = surveyDraftProblem(draft);
	const unsaved = draftJSON !== JSON.stringify(draftPages(editorPages(loadedPages)));

	if (saving !== previousSaving) {
		setPreviousSaving(saving);

		if (saving) {
			setResultDismissed(false);
		} else if (saved) {
			setEditing(false);
		}
	}

	function createKey() {
		nextKey.current += 1;
		return `new-${nextKey.current}`;
	}

	function changePage(pageIndex: number, page: SurveyEditorPage) {
		setPages((previous) => previous.with(pageIndex, page));
	}

	function deletePage(pageIndex: number) {
		setPages((previous) => previous.toSpliced(pageIndex, 1));
	}

	function addPage() {
		const key = createKey();
		setPages((previous) => [...previous, { description: "", key, questions: [], title: "" }]);
	}

	function addQuestion(pageIndex: number) {
		const key = createKey();

		setPages((previous) => {
			const page = previous[pageIndex]!;

			return previous.with(pageIndex, {
				...page,
				questions: [
					...page.questions,
					{
						description: "",
						key,
						label: "",
						maximumLength: SURVEY_DEFAULT_MAXIMUM_LENGTHS[SurveyQuestionType.FreeForm],
						options: [],
						otherOption: "",
						required: true,
						type: SurveyQuestionType.FreeForm,
					},
				],
			});
		});
	}

	function moveQuestion(pageIndex: number, questionIndex: number, direction: -1 | 1) {
		setPages((previous) => {
			const page = previous[pageIndex]!;
			const question = page.questions[questionIndex]!;
			const neighbourIndex = questionIndex + direction;
			const neighbour = page.questions[neighbourIndex];

			if (neighbour) {
				return previous.with(pageIndex, {
					...page,
					questions: page.questions.with(questionIndex, neighbour).with(neighbourIndex, question),
				});
			}

			const targetPageIndex = pageIndex + direction;
			const targetPage = previous[targetPageIndex];

			if (!targetPage) {
				return previous;
			}

			return previous
				.with(pageIndex, { ...page, questions: page.questions.toSpliced(questionIndex, 1) })
				.with(targetPageIndex, {
					...targetPage,
					questions:
						direction === -1
							? [...targetPage.questions, question]
							: [question, ...targetPage.questions],
				});
		});
	}

	function startEditing() {
		setPages(editorPages(loadedPages));
		setEditing(true);
	}

	function stopEditing() {
		setPages(editorPages(loadedPages));
		setEditing(false);
		setResultDismissed(true);
	}

	if (!editing) {
		return (
			<div className="flex flex-col gap-4">
				<SurveyQuestionsPreview pages={loadedPages} />

				<div className={SAVE_BAR_CLASS}>
					<ActionButton
						className="sm:w-fit"
						disabled={isSaving}
						onClick={startEditing}
						variant="secondary"
					>
						<PencilIcon className="h-4 w-4" />
						<span>Edit questions</span>
					</ActionButton>

					{saved && !resultDismissed && (
						<div className={SUCCESS_BANNER_CLASS}>
							<CheckIcon className="h-5 w-5 shrink-0" />
							<p>Questions saved.</p>
						</div>
					)}
				</div>
			</div>
		);
	}

	return (
		<div className="flex flex-col gap-4">
			{pages.map((page, pageIndex) => (
				<SurveyPageEditor
					deletable={pages.length > 1}
					disabled={saving}
					draft={draft[pageIndex]!}
					hasNextPage={pageIndex < pages.length - 1}
					hasPreviousPage={pageIndex > 0}
					key={page.key}
					onAddQuestion={() => addQuestion(pageIndex)}
					onChange={(changedPage) => changePage(pageIndex, changedPage)}
					onDelete={() => deletePage(pageIndex)}
					onMoveQuestion={(questionIndex, direction) =>
						moveQuestion(pageIndex, questionIndex, direction)
					}
					page={page}
					pageNumber={pageIndex + 1}
				/>
			))}

			<ActionButton className="sm:w-fit" disabled={saving} onClick={addPage} variant="secondary">
				<PlusIcon className="h-4 w-4" />
				<span>Add page</span>
			</ActionButton>

			<Form className={SAVE_BAR_CLASS} method="post">
				<input name="intent" type="hidden" value="questions" />
				<input name="pages" type="hidden" value={draftJSON} />

				<div className="flex flex-wrap items-center gap-x-3 gap-y-2">
					<ActionButton
						disabled={isSaving || problem !== null || !unsaved}
						type="submit"
						variant="primary"
					>
						<SaveIcon className="h-4 w-4" />
						<span>{saving ? "Saving..." : "Save questions"}</span>
					</ActionButton>

					<ActionButton disabled={isSaving} onClick={stopEditing} variant="secondary">
						Cancel
					</ActionButton>

					{unsaved && (
						<span className="text-sm font-medium text-amber-700 dark:text-amber-300">
							Unsaved changes.
						</span>
					)}
				</div>

				{problem && <p className={FIELD_ERROR_CLASS}>{problem}</p>}

				{error && !resultDismissed && <div className={FORM_ERROR_BANNER_CLASS}>{error}</div>}
			</Form>
		</div>
	);
}
