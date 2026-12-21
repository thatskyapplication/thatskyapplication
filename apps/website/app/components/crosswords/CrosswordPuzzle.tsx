import { type KeyboardEvent, useEffect, useRef, useState } from "react";
import { CrosswordClueBar } from "~/components/crosswords/CrosswordClueBar.js";
import { CrosswordClues } from "~/components/crosswords/CrosswordClues.js";
import { CrosswordGrid } from "~/components/crosswords/CrosswordGrid.js";
import { CrosswordKeyboard } from "~/components/crosswords/CrosswordKeyboard.js";
import { CrosswordStatus } from "~/components/crosswords/CrosswordStatus.js";
import {
	type Crossword,
	type CrosswordDirection,
	type CrosswordEntry,
	crosswordCellKey,
	lockedCrosswordCells,
	solvedCrosswordEntries,
} from "~/utility/crosswords.js";

const CROSSWORD_LETTER_PATTERN = /^[a-z]$/i;
const CROSSWORD_ANY_LETTER_PATTERN = /^[\p{L}\p{M}]$/u;
const CROSSWORD_LETTER_KEY_CODE_PATTERN = /^Key([A-Z])$/;
const CROSSWORD_SELECTION_SCROLL_MARGIN = 8 as const;

interface CrosswordSelection {
	cellKey: string;
	direction: CrosswordDirection;
}

interface CrosswordPuzzleProps {
	crossword: Crossword;
	letters: ReadonlyMap<string, string>;
	onComplete: () => void;
	onLettersChange: (letters: ReadonlyMap<string, string>) => void;
	signedIn: boolean;
}

function otherDirection(direction: CrosswordDirection): CrosswordDirection {
	return direction === "across" ? "down" : "across";
}

function activeCrosswordEntry(crossword: Crossword, selection: CrosswordSelection | null) {
	if (!selection) {
		return null;
	}

	const entryId = crossword.cells.get(selection.cellKey)?.[selection.direction] ?? null;
	return crossword.entries.find(({ id }) => id === entryId) ?? null;
}

function openCrosswordSelection(
	entry: CrosswordEntry,
	letters: ReadonlyMap<string, string>,
	locked: ReadonlySet<string>,
): CrosswordSelection {
	const firstEmpty = entry.cellKeys.findIndex((cellKey) => !letters.has(cellKey));

	const start =
		entry.cellKeys
			.slice(0, Math.max(firstEmpty, 0))
			.findLastIndex((cellKey) => !locked.has(cellKey)) + 1;

	return { cellKey: entry.cellKeys[start] ?? "", direction: entry.direction };
}

function unsolvedCrosswordEntry(
	crossword: Crossword,
	from: CrosswordEntry | null,
	solved: ReadonlySet<string>,
	step: number,
) {
	const count = crossword.entries.length;
	const start = from ? crossword.entries.indexOf(from) : step > 0 ? -1 : count;

	for (let offset = 1; offset <= count; offset++) {
		const entry = crossword.entries[(((start + step * offset) % count) + count) % count];

		if (entry && !solved.has(entry.id)) {
			return entry;
		}
	}

	return null;
}

function typedCrosswordLetter({ code, key }: KeyboardEvent<HTMLDivElement>) {
	if (CROSSWORD_LETTER_PATTERN.test(key)) {
		return key.toUpperCase();
	}

	return CROSSWORD_ANY_LETTER_PATTERN.test(key)
		? (CROSSWORD_LETTER_KEY_CODE_PATTERN.exec(code)?.[1] ?? null)
		: null;
}

export function CrosswordPuzzle({
	crossword,
	letters,
	onComplete,
	onLettersChange,
	signedIn,
}: CrosswordPuzzleProps) {
	const [selection, setSelection] = useState<CrosswordSelection | null>(null);
	const clueBarRef = useRef<HTMLDivElement>(null);
	const gridRef = useRef<HTMLDivElement>(null);
	const keyboardRef = useRef<HTMLDivElement>(null);
	const solved = solvedCrosswordEntries(crossword, letters);
	const locked = lockedCrosswordCells(crossword, solved);
	const playing = solved.size < crossword.entries.length;
	const activeEntry = activeCrosswordEntry(crossword, selection);
	const selectedCellKey = selection?.cellKey ?? null;

	useEffect(() => {
		const clueBar = clueBarRef.current;

		const cellBox =
			selection === null
				? undefined
				: gridRef.current
						?.querySelector(`[data-cell-key="${selection.cellKey}"]`)
						?.getBoundingClientRect();

		if (!clueBar || cellBox === undefined) {
			return;
		}

		const visibleTop = Number.parseFloat(getComputedStyle(clueBar).top) + clueBar.offsetHeight;
		const visibleBottom = window.innerHeight - (keyboardRef.current?.offsetHeight ?? 0);

		if (cellBox.top < visibleTop) {
			window.scrollBy({ top: cellBox.top - visibleTop - CROSSWORD_SELECTION_SCROLL_MARGIN });
		} else if (cellBox.bottom > visibleBottom) {
			window.scrollBy({ top: cellBox.bottom - visibleBottom + CROSSWORD_SELECTION_SCROLL_MARGIN });
		}
	}, [selection]);

	function firstSelection() {
		const entry = unsolvedCrosswordEntry(crossword, null, solved, 1);
		return entry ? openCrosswordSelection(entry, letters, locked) : null;
	}

	function selectCell(cellKey: string) {
		const cell = crossword.cells.get(cellKey);

		if (!cell) {
			return;
		}

		gridRef.current?.focus({ preventScroll: true });

		if (selection?.cellKey === cellKey) {
			const direction = otherDirection(selection.direction);

			if (cell[direction] !== null) {
				setSelection({ cellKey, direction });
			}

			return;
		}

		const preferred = selection?.direction ?? "across";
		const preferredEntryId = cell[preferred];
		const otherEntryId = cell[otherDirection(preferred)];

		setSelection({
			cellKey,
			direction:
				preferredEntryId === null ||
				(solved.has(preferredEntryId) && otherEntryId !== null && !solved.has(otherEntryId))
					? otherDirection(preferred)
					: preferred,
		});
	}

	function selectEntry(entry: CrosswordEntry) {
		gridRef.current?.focus({ preventScroll: true });
		setSelection(openCrosswordSelection(entry, letters, locked));
	}

	function cycle(step: number) {
		gridRef.current?.focus({ preventScroll: true });
		const entry = unsolvedCrosswordEntry(crossword, activeEntry, solved, step);

		if (entry) {
			setSelection(openCrosswordSelection(entry, letters, locked));
		}
	}

	function typeLetter(letter: string) {
		const current = selection ?? firstSelection();
		const entry = activeCrosswordEntry(crossword, current);

		if (!current || !entry) {
			return;
		}

		const target =
			locked.has(current.cellKey) && crossword.cells.get(current.cellKey)?.solution !== letter
				? entry.cellKeys
						.slice(entry.cellKeys.indexOf(current.cellKey) + 1)
						.find((cellKey) => !locked.has(cellKey))
				: current.cellKey;

		if (target === undefined) {
			return;
		}

		const nextLetters = locked.has(target) ? letters : new Map([...letters, [target, letter]]);

		if (nextLetters !== letters) {
			onLettersChange(nextLetters);
		}

		const nextSolved = solvedCrosswordEntries(crossword, nextLetters);

		if (nextSolved.size === crossword.entries.length) {
			setSelection(null);
			onComplete();
			return;
		}

		const followingCellKey = entry.cellKeys[entry.cellKeys.indexOf(target) + 1];

		if (followingCellKey !== undefined) {
			setSelection({ cellKey: followingCellKey, direction: current.direction });
			return;
		}

		const nextEntry = nextSolved.has(entry.id)
			? unsolvedCrosswordEntry(crossword, entry, nextSolved, 1)
			: null;

		setSelection(
			nextEntry
				? openCrosswordSelection(
						nextEntry,
						nextLetters,
						lockedCrosswordCells(crossword, nextSolved),
					)
				: { cellKey: target, direction: current.direction },
		);
	}

	function erase() {
		const entry = activeCrosswordEntry(crossword, selection);

		if (!selection || !entry) {
			return;
		}

		if (!locked.has(selection.cellKey) && letters.has(selection.cellKey)) {
			const updated = new Map(letters);
			updated.delete(selection.cellKey);
			onLettersChange(updated);
			return;
		}

		const index = entry.cellKeys.indexOf(selection.cellKey);
		const previous = entry.cellKeys.slice(0, index).findLast((cellKey) => !locked.has(cellKey));

		if (previous === undefined) {
			return;
		}

		setSelection({ cellKey: previous, direction: selection.direction });

		if (letters.has(previous)) {
			const updated = new Map(letters);
			updated.delete(previous);
			onLettersChange(updated);
		}
	}

	function clear() {
		if (selection && !locked.has(selection.cellKey) && letters.has(selection.cellKey)) {
			const updated = new Map(letters);
			updated.delete(selection.cellKey);
			onLettersChange(updated);
		}
	}

	function move(rowStep: number, columnStep: number) {
		const cell = selection ? crossword.cells.get(selection.cellKey) : undefined;

		if (!selection || !cell) {
			setSelection(firstSelection());
			return;
		}

		const axis = rowStep === 0 ? "across" : "down";

		if (axis !== selection.direction && cell[axis] !== null) {
			setSelection({ cellKey: selection.cellKey, direction: axis });
			return;
		}

		for (let step = 1; step < Math.max(crossword.rows, crossword.columns); step++) {
			const target = crossword.cells.get(
				crosswordCellKey(cell.row + rowStep * step, cell.column + columnStep * step),
			);

			if (target) {
				setSelection({
					cellKey: target.key,
					direction:
						target[selection.direction] === null
							? otherDirection(selection.direction)
							: selection.direction,
				});

				return;
			}
		}
	}

	function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
		if (!playing || event.altKey || event.ctrlKey || event.metaKey) {
			return;
		}

		const letter = typedCrosswordLetter(event);

		if (letter !== null) {
			event.preventDefault();
			typeLetter(letter);
			return;
		}

		switch (event.key) {
			case "Backspace":
				event.preventDefault();
				erase();
				break;
			case "Delete":
				event.preventDefault();
				clear();
				break;
			case "ArrowUp":
				event.preventDefault();
				move(-1, 0);
				break;
			case "ArrowDown":
				event.preventDefault();
				move(1, 0);
				break;
			case "ArrowLeft":
				event.preventDefault();
				move(0, -1);
				break;
			case "ArrowRight":
				event.preventDefault();
				move(0, 1);
				break;
			case "Tab":
				if (selection) {
					event.preventDefault();
					cycle(event.shiftKey ? -1 : 1);
				}

				break;
			case "Escape":
				setSelection(null);
				break;
			case " ":
				event.preventDefault();
				break;
		}
	}

	return (
		<div className="flex flex-col items-center gap-6 lg:flex-row lg:items-start">
			<div
				className="flex w-full shrink-0 flex-col gap-3"
				style={{ maxWidth: `${crossword.columns * 1.75 + 1.5}rem` }}
			>
				{playing && (
					<CrosswordClueBar
						entry={activeEntry}
						onNext={() => cycle(1)}
						onPrevious={() => cycle(-1)}
						ref={clueBarRef}
					/>
				)}
				<div className="rounded-xl border border-gray-200 bg-gray-100 p-2 shadow-sm sm:p-3 dark:border-gray-700 dark:bg-gray-900">
					<div
						aria-label={`${crossword.title} crossword`}
						className="outline-none"
						dir="ltr"
						onKeyDown={handleKeyDown}
						ref={gridRef}
						role="grid"
						tabIndex={0}
						translate="no"
					>
						<CrosswordGrid
							activeCellKeys={new Set(activeEntry?.cellKeys)}
							crossword={crossword}
							letters={letters}
							lockedCellKeys={locked}
							onSelect={selectCell}
							selectedCellKey={selectedCellKey}
							solved={solved}
						/>
					</div>
				</div>
				{playing && <CrosswordKeyboard onErase={erase} onLetter={typeLetter} ref={keyboardRef} />}
				<div className="lg:hidden">
					<CrosswordStatus solved={solved.size} total={crossword.entries.length} />
				</div>
			</div>
			<CrosswordClues
				activeEntryId={activeEntry?.id ?? null}
				crossword={crossword}
				onSelect={selectEntry}
				signedIn={signedIn}
				solved={solved}
			/>
		</div>
	);
}
