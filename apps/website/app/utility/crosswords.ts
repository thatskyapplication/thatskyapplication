import { AchievementId } from "@thatskyapplication/utility";

export const CROSSWORDS_TITLE = "Crosswords" as const;

export const CROSSWORDS_DESCRIPTION = "How much do you remember about Sky?" as const;

export type CrosswordDirection = "across" | "down";

interface CrosswordEntryDefinition {
	answer: string;
	clue: string;
	column: number;
	direction: CrosswordDirection;
	row: number;
}

interface CrosswordDefinition {
	achievementId: number;
	description: string;
	entries: readonly CrosswordEntryDefinition[];
	title: string;
}

const CROSSWORD_DEFINITIONS = [
	{
		achievementId: AchievementId.Crossword2026,
		description: "How well do you remember Sky in 2026?",
		entries: [
			{
				answer: "Lightmending",
				clue: "First season of 2026",
				column: 2,
				direction: "down",
				row: 2,
			},
			{
				answer: "Ascetic Monk",
				clue: "First travelling spirit of 2026",
				column: 2,
				direction: "across",
				row: 21,
			},
			{
				answer: "Kizuna AI",
				clue: "Unannounced collaboration Sky kids expected but didn't happen",
				column: 2,
				direction: "down",
				row: 15,
			},
			{
				answer: "Horse",
				clue: "Lunar New Year animal of Days of Fortune 2026",
				column: 8,
				direction: "across",
				row: 4,
			},
			{
				answer: "Assembly",
				clue: "Season of the first returning spirits of 2026",
				column: 13,
				direction: "down",
				row: 5,
			},
			{
				answer: "Hug",
				clue: "Friendship action behind community challenges in Days of Bloom and Days of Mischief",
				column: 2,
				direction: "across",
				row: 5,
			},
			{
				answer: "Ocean Cleanup",
				clue: "The ___, the charity Days of Nature 2026 supported",
				column: 3,
				direction: "across",
				row: 0,
			},
			{
				answer: "Wandering Carnival",
				clue: "Area where the second season of 2026 took place",
				column: 0,
				direction: "down",
				row: 6,
			},
			{
				answer: "Spring Clover Sprout",
				clue: "Web store item that was withdrawn, then came back in October",
				column: 6,
				direction: "down",
				row: 4,
			},
			{
				answer: "Duet Bow",
				clue: "Only friendship action remaining that can be purchased from a spirit",
				column: 10,
				direction: "down",
				row: 16,
			},
			{
				answer: "Talented Builder",
				clue: "Travelling spirit Sky kids voted for during the 2026 anniversary",
				column: 0,
				direction: "across",
				row: 2,
			},
			{
				answer: "Moments Guide",
				clue: "Anniversary's camera upgrade once the celebration ended is offered by this spirit",
				column: 8,
				direction: "down",
				row: 6,
			},
			{
				answer: "Hidden Forest",
				clue: "Realm whose social space was brightened just before Days of Sunlight",
				column: 16,
				direction: "down",
				row: 11,
			},
			{
				answer: "Arles",
				clue: "Nest location added in 2026",
				column: 11,
				direction: "down",
				row: 0,
			},
			{
				answer: "Dancing Performer",
				clue: "Spirit that returned after community backlash",
				column: 0,
				direction: "across",
				row: 9,
			},
			{
				answer: "Cinnamoroll",
				clue: "Collaboration that was postponed",
				column: 4,
				direction: "down",
				row: 8,
			},
			{
				answer: "Loyalty",
				clue: "Currency exclusive to the web store",
				column: 5,
				direction: "across",
				row: 19,
			},
			{
				answer: "Onion Sky",
				clue: "Controversial Best Cosplay winner at the 2026 Creator Awards",
				column: 8,
				direction: "across",
				row: 7,
			},
			{
				answer: "Bobo",
				clue: "Fortune-telling ghost of Days of Mischief 2026",
				column: 13,
				direction: "across",
				row: 18,
			},
			{
				answer: "Tail",
				clue: "35.6 resolved a certain kind of cosmetic that disappeared from the wardrobe",
				column: 8,
				direction: "across",
				row: 11,
			},
			{
				answer: "Hopeful Steward",
				clue: "Spirit who had a quest removed yet again in 2026",
				column: 3,
				direction: "across",
				row: 14,
			},
		],
		title: "2026 in Sky",
	},
] as const satisfies readonly CrosswordDefinition[];

interface CrosswordCell {
	across: string | null;
	column: number;
	down: string | null;
	key: string;
	number: number | null;
	row: number;
	solution: string;
}

export interface CrosswordEntry {
	answer: string;
	cellKeys: readonly string[];
	clue: string;
	direction: CrosswordDirection;
	enumeration: string;
	id: string;
	number: number;
}

export interface Crossword {
	achievementId: number;
	cells: ReadonlyMap<string, CrosswordCell>;
	columns: number;
	description: string;
	entries: readonly CrosswordEntry[];
	id: number;
	rows: number;
	title: string;
}

export function crosswordCellKey(row: number, column: number) {
	return `${row}-${column}`;
}

function crosswordLetters(answer: string) {
	return answer.toUpperCase().replaceAll(/[^A-Z]/g, "");
}

function crosswordEnumeration(answer: string) {
	return answer
		.split(" ")
		.map((word) => crosswordLetters(word).length)
		.join(", ");
}

function entryCellKeys({ answer, column, direction, row }: CrosswordEntryDefinition) {
	const cellKeys: string[] = [];

	for (let offset = 0; offset < crosswordLetters(answer).length; offset++) {
		cellKeys.push(
			direction === "across"
				? crosswordCellKey(row, column + offset)
				: crosswordCellKey(row + offset, column),
		);
	}

	return cellKeys;
}

function buildCrossword(definition: CrosswordDefinition, id: number): Crossword {
	const solutions = new Map<string, string>();
	const starts = new Set<string>();
	let rows = 0;
	let columns = 0;

	for (const entry of definition.entries) {
		const letters = crosswordLetters(entry.answer);
		starts.add(crosswordCellKey(entry.row, entry.column));

		for (const [offset, cellKey] of entryCellKeys(entry).entries()) {
			const letter = letters.charAt(offset);
			const existing = solutions.get(cellKey);

			if (existing !== undefined && existing !== letter) {
				throw new Error(`${entry.answer} disagrees with another answer at ${cellKey}.`);
			}

			solutions.set(cellKey, letter);
		}

		const lastOffset = letters.length - 1;
		rows = Math.max(rows, entry.row + (entry.direction === "down" ? lastOffset : 0) + 1);
		columns = Math.max(columns, entry.column + (entry.direction === "across" ? lastOffset : 0) + 1);
	}

	const numbers = new Map<string, number>();

	for (let row = 0; row < rows; row++) {
		for (let column = 0; column < columns; column++) {
			const cellKey = crosswordCellKey(row, column);

			if (starts.has(cellKey)) {
				numbers.set(cellKey, numbers.size + 1);
			}
		}
	}

	const entries = definition.entries
		.map((entry) => {
			const number = numbers.get(crosswordCellKey(entry.row, entry.column)) ?? 0;

			return {
				answer: entry.answer,
				cellKeys: entryCellKeys(entry),
				clue: entry.clue,
				direction: entry.direction,
				enumeration: crosswordEnumeration(entry.answer),
				id: `${number}-${entry.direction}`,
				number,
			};
		})
		.sort((first, second) =>
			first.direction === second.direction
				? first.number - second.number
				: first.direction === "across"
					? -1
					: 1,
		);

	const cells = new Map<string, CrosswordCell>();

	for (let row = 0; row < rows; row++) {
		for (let column = 0; column < columns; column++) {
			const cellKey = crosswordCellKey(row, column);
			const solution = solutions.get(cellKey);

			if (solution !== undefined) {
				cells.set(cellKey, {
					across:
						entries.find(
							({ cellKeys, direction }) => direction === "across" && cellKeys.includes(cellKey),
						)?.id ?? null,
					column,
					down:
						entries.find(
							({ cellKeys, direction }) => direction === "down" && cellKeys.includes(cellKey),
						)?.id ?? null,
					key: cellKey,
					number: numbers.get(cellKey) ?? null,
					row,
					solution,
				});
			}
		}
	}

	return {
		achievementId: definition.achievementId,
		cells,
		columns,
		description: definition.description,
		entries,
		id,
		rows,
		title: definition.title,
	};
}

export const CROSSWORDS: readonly Crossword[] = CROSSWORD_DEFINITIONS.map((definition, index) =>
	buildCrossword(definition, index),
);

export function crosswordById(id: number) {
	const crossword = CROSSWORDS[id];

	if (!crossword) {
		throw new Error(`There is no crossword ${id}.`);
	}

	return crossword;
}

export function crosswordPath(crossword: Crossword) {
	return `/puzzles/crosswords/${crossword.id}`;
}

export function crosswordFromParameter(parameter: string | undefined) {
	return parameter !== undefined && /^(?:0|[1-9]\d{0,8})$/.test(parameter)
		? (CROSSWORDS[Number(parameter)] ?? null)
		: null;
}

export function solvedCrosswordEntries(
	crossword: Crossword,
	letters: ReadonlyMap<string, string>,
): ReadonlySet<string> {
	const solved = new Set<string>();

	for (const entry of crossword.entries) {
		if (
			entry.cellKeys.every(
				(cellKey) => letters.get(cellKey) === crossword.cells.get(cellKey)?.solution,
			)
		) {
			solved.add(entry.id);
		}
	}

	return solved;
}

export function lockedCrosswordCells(crossword: Crossword, solved: ReadonlySet<string>) {
	const locked = new Set<string>();

	for (const entry of crossword.entries) {
		if (solved.has(entry.id)) {
			for (const cellKey of entry.cellKeys) {
				locked.add(cellKey);
			}
		}
	}

	return locked;
}
