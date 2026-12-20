import { sameWordSearchCell, type WordSearchCell } from "~/utility/word-search.js";

const WORD_SEARCH_MARK_WIDTH = 0.78 as const;

const WORD_SEARCH_MARK_OPACITY = 0.8 as const;

const WORD_SEARCH_PREVIEW_OPACITY = 0.4 as const;

interface WordSearchMarkProps {
	end: WordSearchCell;
	faded?: boolean;
	start: WordSearchCell;
}

export function WordSearchMark({ end, faded = false, start }: WordSearchMarkProps) {
	const opacity = faded ? WORD_SEARCH_PREVIEW_OPACITY : WORD_SEARCH_MARK_OPACITY;

	if (sameWordSearchCell(start, end)) {
		return (
			<circle
				className="fill-sky-300 dark:fill-sky-700"
				cx={start.column + 0.5}
				cy={start.row + 0.5}
				fillOpacity={opacity}
				r={WORD_SEARCH_MARK_WIDTH / 2}
			/>
		);
	}

	return (
		<line
			className="stroke-sky-300 dark:stroke-sky-700"
			strokeLinecap="round"
			strokeOpacity={opacity}
			strokeWidth={WORD_SEARCH_MARK_WIDTH}
			x1={start.column + 0.5}
			x2={end.column + 0.5}
			y1={start.row + 0.5}
			y2={end.row + 0.5}
		/>
	);
}
