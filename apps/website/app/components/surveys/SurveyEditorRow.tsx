import type { ReactNode } from "react";

export function SurveyEditorRow({
	children,
	preview,
}: {
	children: ReactNode;
	preview: ReactNode;
}) {
	return (
		<div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
			<div className="min-w-0" inert>
				{preview}
			</div>
			<div className="flex min-w-0 flex-col gap-3 rounded-lg border border-dashed border-gray-300 p-3 dark:border-gray-600">
				{children}
			</div>
		</div>
	);
}
