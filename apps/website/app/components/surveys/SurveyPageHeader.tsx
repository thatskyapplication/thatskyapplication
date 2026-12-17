import { SECTION_HEADING_CLASS } from "~/utility/styles.js";

export function SurveyPageHeader({
	description,
	divider,
	title,
}: {
	description: string | null;
	divider?: boolean;
	title: string | null;
}) {
	if (!title && !description) {
		return null;
	}

	return (
		<>
			{divider && <hr />}
			<div className="flex flex-col gap-1">
				{title && <h2 className={SECTION_HEADING_CLASS}>{title}</h2>}
				{description && (
					<p className="text-sm whitespace-pre-line text-gray-600 dark:text-gray-400">
						{description}
					</p>
				)}
			</div>
		</>
	);
}
