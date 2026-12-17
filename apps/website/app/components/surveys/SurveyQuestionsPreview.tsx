import { SurveyPageHeader } from "~/components/surveys/SurveyPageHeader.js";
import { SurveyQuestionField } from "~/components/surveys/SurveyQuestionField.js";
import { NOTE_CLASS, SECTION_CARD_CLASS } from "~/utility/styles.js";
import type { SurveyPage } from "~/utility/surveys.js";

export function SurveyQuestionsPreview({ pages }: { pages: readonly SurveyPage[] }) {
	return (
		<div className="flex flex-col gap-4">
			{pages.map((page, pageIndex) => (
				<section className="flex flex-col gap-2" key={pageIndex}>
					<h3 className="text-sm font-medium text-gray-600 dark:text-gray-400">
						Page {pageIndex + 1}
					</h3>
					<SurveyPageHeader description={page.description} title={page.title} />
					<div className={SECTION_CARD_CLASS}>
						{page.questions.length > 0 ? (
							<div className="flex flex-col gap-6" inert>
								{page.questions.map((question) => (
									<SurveyQuestionField
										error={null}
										inputId={`survey-preview-${question.id}`}
										key={question.id}
										name={`survey-preview-${question.id}`}
										question={question}
									/>
								))}
							</div>
						) : (
							<p className={NOTE_CLASS}>No questions yet.</p>
						)}
					</div>
				</section>
			))}
		</div>
	);
}
