import { useState } from "react";
import { WordSearchMark } from "~/components/word-search/WordSearchMark.js";
import {
	sameWordSearchCell,
	WORD_SEARCH_LETTERS,
	WORD_SEARCH_SIZE,
	WORD_SEARCH_WORDS,
	type WordSearchCell,
} from "~/utility/word-search.js";

interface GridPoint {
	column: number;
	row: number;
}

interface Drag {
	end: WordSearchCell;
	moved: boolean;
	origin: GridPoint;
	pointerId: number;
	start: WordSearchCell;
}

interface WordSearchGridProps {
	found: ReadonlySet<string>;
	onFind: (label: string) => void;
}

const WORD_SEARCH_DRAG_THRESHOLD = 0.5 as const;

function gridPoint(event: React.PointerEvent<HTMLDivElement>): GridPoint {
	const bounds = event.currentTarget.getBoundingClientRect();

	return {
		column: ((event.clientX - bounds.left) / bounds.width) * WORD_SEARCH_SIZE,
		row: ((event.clientY - bounds.top) / bounds.height) * WORD_SEARCH_SIZE,
	};
}

function movedPastDragThreshold(origin: GridPoint, point: GridPoint) {
	return (
		Math.hypot(point.column - origin.column, point.row - origin.row) > WORD_SEARCH_DRAG_THRESHOLD
	);
}

function clampIndex(index: number) {
	return Math.min(Math.max(index, 0), WORD_SEARCH_SIZE - 1);
}

function cellAt({ column, row }: GridPoint): WordSearchCell {
	return { column: clampIndex(Math.floor(column)), row: clampIndex(Math.floor(row)) };
}

function stepsToEdge(index: number, step: number) {
	if (step > 0) {
		return WORD_SEARCH_SIZE - 1 - index;
	}

	return step < 0 ? index : WORD_SEARCH_SIZE;
}

function lineEnd(start: WordSearchCell, point: GridPoint): WordSearchCell {
	const columnDistance = point.column - start.column - 0.5;
	const rowDistance = point.row - start.row - 0.5;
	const steps = Math.round(Math.max(Math.abs(columnDistance), Math.abs(rowDistance)));

	if (steps === 0) {
		return start;
	}

	const angle = Math.round(Math.atan2(rowDistance, columnDistance) / (Math.PI / 4)) * (Math.PI / 4);
	const columnStep = Math.round(Math.cos(angle));
	const rowStep = Math.round(Math.sin(angle));

	const reach = Math.min(
		steps,
		stepsToEdge(start.column, columnStep),
		stepsToEdge(start.row, rowStep),
	);

	return { column: start.column + columnStep * reach, row: start.row + rowStep * reach };
}

export function WordSearchGrid({ found, onFind }: WordSearchGridProps) {
	const [drag, setDrag] = useState<Drag | null>(null);
	const [tapStart, setTapStart] = useState<WordSearchCell | null>(null);
	const [hoverEnd, setHoverEnd] = useState<WordSearchCell | null>(null);

	function select(first: WordSearchCell, second: WordSearchCell) {
		const word = WORD_SEARCH_WORDS.find(
			({ end, label, start }) =>
				!found.has(label) &&
				((sameWordSearchCell(start, first) && sameWordSearchCell(end, second)) ||
					(sameWordSearchCell(start, second) && sameWordSearchCell(end, first))),
		);

		if (word) {
			onFind(word.label);
		}
	}

	function handlePointerDown(event: React.PointerEvent<HTMLDivElement>) {
		if (!event.isPrimary || event.button !== 0) {
			return;
		}

		event.currentTarget.setPointerCapture(event.pointerId);
		const origin = gridPoint(event);
		const cell = cellAt(origin);
		setDrag({ end: cell, moved: false, origin, pointerId: event.pointerId, start: cell });
	}

	function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
		if (drag?.pointerId === event.pointerId) {
			if (event.pointerType === "mouse" && (event.buttons & 1) === 0) {
				setDrag(null);
				return;
			}

			const point = gridPoint(event);

			if (!drag.moved && !movedPastDragThreshold(drag.origin, point)) {
				return;
			}

			const end = lineEnd(drag.start, point);

			if (!drag.moved || !sameWordSearchCell(end, drag.end)) {
				setDrag({
					end,
					moved: true,
					origin: drag.origin,
					pointerId: drag.pointerId,
					start: drag.start,
				});
				setTapStart(null);
				setHoverEnd(null);
			}

			return;
		}

		if (tapStart === null || event.pointerType === "touch") {
			return;
		}

		const end = lineEnd(tapStart, gridPoint(event));

		if (hoverEnd === null || !sameWordSearchCell(end, hoverEnd)) {
			setHoverEnd(end);
		}
	}

	function handlePointerUp(event: React.PointerEvent<HTMLDivElement>) {
		if (drag?.pointerId !== event.pointerId) {
			return;
		}

		setDrag(null);
		const point = gridPoint(event);

		if (drag.moved || movedPastDragThreshold(drag.origin, point)) {
			const end = lineEnd(drag.start, point);
			setTapStart(null);
			setHoverEnd(null);

			if (!sameWordSearchCell(drag.start, end)) {
				select(drag.start, end);
			}

			return;
		}

		if (tapStart === null) {
			setTapStart(drag.start);
			return;
		}

		const end = lineEnd(tapStart, drag.origin);
		setTapStart(null);
		setHoverEnd(null);

		if (!sameWordSearchCell(tapStart, end)) {
			select(tapStart, end);
		}
	}

	function handlePointerCancel(event: React.PointerEvent<HTMLDivElement>) {
		if (drag?.pointerId === event.pointerId) {
			setDrag(null);
		}
	}

	return (
		<div className="w-full max-w-2xl shrink-0 rounded-xl border border-gray-200 bg-white p-2 shadow-sm sm:p-3 dark:border-gray-700 dark:bg-gray-900">
			<div
				className="relative cursor-pointer touch-none select-none"
				dir="ltr"
				onPointerCancel={handlePointerCancel}
				onPointerDown={handlePointerDown}
				onPointerLeave={() => setHoverEnd(null)}
				onPointerMove={handlePointerMove}
				onPointerUp={handlePointerUp}
				translate="no"
			>
				<svg
					aria-hidden="true"
					className="pointer-events-none absolute inset-0 h-full w-full"
					viewBox={`0 0 ${WORD_SEARCH_SIZE} ${WORD_SEARCH_SIZE}`}
				>
					{WORD_SEARCH_WORDS.filter(({ label }) => found.has(label)).map(
						({ end, label, start }) => (
							<WordSearchMark end={end} key={label} start={start} />
						),
					)}
					{tapStart && <WordSearchMark end={hoverEnd ?? tapStart} faded start={tapStart} />}
					{drag && <WordSearchMark end={drag.end} faded start={drag.start} />}
				</svg>
				<div
					className="relative grid text-xs font-semibold text-gray-900 sm:text-base dark:text-gray-100"
					style={{ gridTemplateColumns: `repeat(${WORD_SEARCH_SIZE}, minmax(0, 1fr))` }}
				>
					{WORD_SEARCH_LETTERS.map(({ column, letter, row }) => (
						<span
							className="flex aspect-square min-h-0 items-center justify-center"
							key={`${row}-${column}`}
						>
							{letter}
						</span>
					))}
				</div>
			</div>
		</div>
	);
}
