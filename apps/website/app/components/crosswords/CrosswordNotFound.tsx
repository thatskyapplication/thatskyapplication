import { Grid3x3 } from "lucide-react";
import { ErrorPageButtons } from "~/components/ErrorPageButtons.js";
import { CentredSitePage } from "~/components/PageLayout";

const CROSSWORD_NOT_FOUND_TITLE = "Unknown crossword" as const;

export function CrosswordNotFound() {
	return (
		<CentredSitePage>
			<title>{CROSSWORD_NOT_FOUND_TITLE}</title>
			<div className="flex flex-col items-center gap-6 py-12 text-center">
				<h1 className="text-3xl font-bold text-balance sm:text-4xl lg:text-5xl">
					{CROSSWORD_NOT_FOUND_TITLE}
				</h1>
				<Grid3x3
					aria-hidden
					className="h-32 w-32 text-gray-400 dark:text-gray-500"
					strokeWidth={1.25}
				/>
				<p className="text-lg text-gray-600 dark:text-gray-400">There is no crossword here.</p>
				<ErrorPageButtons className="mt-2" />
			</div>
		</CentredSitePage>
	);
}
