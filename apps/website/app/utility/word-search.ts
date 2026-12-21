import { type Emoji, EventId, SeasonId, skyEvents } from "@thatskyapplication/utility";
import { EventIdToEventTicketEmoji, SeasonIdToSeasonalEmoji } from "~/utility/emojis.js";

const WORD_SEARCH_GRID = [
	"CPPGVTKZBMISCHIEFXVF",
	"QFHWIRGHQQFBGEARLSMB",
	"UPAKPVNXUVOLQSGHEBLO",
	"REDSZLIVAAFLRJTCRHQX",
	"VANZMIDNZDQQXZABGWNF",
	"SRRCWDNOGXEIXREOLIHK",
	"QLSSMSEEMQOENCGZJOHF",
	"CFGUHPMERLIISNHQIJOF",
	"STJNJGTETKVJAQWUVVOM",
	"SSULXOHFDAMVXRLUHGTS",
	"PAZINAGWLURLMZUAPHTF",
	"HEJGIMIYFAWRBZYOGYBU",
	"MFAHKNLGEZJXMEXILSRY",
	"XAWTOZIDFQATCELEVOYL",
	"MMRCJOGUAFRVPNETNRCX",
	"DUTREASUREHYOEJVDXPP",
	"DAGIOFJXYWLOKPNXOGUU",
	"ZBTREGAANBMORMXOFLMN",
	"ERUTANKCMYWZBOZHSYZF",
	"WZGDSIBJZUENUTROFPIQ",
] as const;

export const WORD_SEARCHES_TITLE = "Word searches" as const;

export const WORD_SEARCHES_DESCRIPTION = "How much of Sky can you spot?" as const;

export const WORD_SEARCH_TITLE = "2026 in Sky" as const;

export const WORD_SEARCH_DOCUMENT_TITLE = `${WORD_SEARCH_TITLE} word search` as const;

export const WORD_SEARCH_PATH = "/puzzles/word-searches/0" as const;

export const WORD_SEARCH_DESCRIPTION =
	"Find every season and event of 2026 hidden in the grid!" as const;

export const WORD_SEARCH_SIZE = WORD_SEARCH_GRID.length;

const SEASON_WORDS = [
	{ emoji: SeasonIdToSeasonalEmoji[SeasonId.Lightmending], label: "Lightmending" },
	{ emoji: SeasonIdToSeasonalEmoji[SeasonId.Carnival], label: "Carnival" },
	{ emoji: SeasonIdToSeasonalEmoji[SeasonId.DearVanGogh], label: "Dear Van Gogh" },
	{ emoji: SeasonIdToSeasonalEmoji[SeasonId.Pearl], label: "Pearl" },
] as const;

const EVENT_WORDS = [
	{ emoji: EventIdToEventTicketEmoji[EventId.DaysOfLove2026], label: "Love" },
	{ emoji: EventIdToEventTicketEmoji[EventId.DaysOfFortune2026], label: "Fortune" },
	{ emoji: EventIdToEventTicketEmoji[EventId.DaysOfBloom2026], label: "Bloom" },
	{ emoji: EventIdToEventTicketEmoji[EventId.DaysOfNature2026], label: "Nature" },
	{ emoji: EventIdToEventTicketEmoji[EventId.DaysOfTreasure2026], label: "Treasure" },
	{ emoji: EventIdToEventTicketEmoji[EventId.DaysOfColour2026], label: "Colour" },
	{ emoji: EventIdToEventTicketEmoji[EventId.DaysOfSunlight2026], label: "Sunlight" },
	{ emoji: EventIdToEventTicketEmoji[EventId.DaysOfMoonlight2026], label: "Moonlight" },
	{ emoji: EventIdToEventTicketEmoji[EventId.DaysOfMischief2026], label: "Mischief" },
	{ emoji: EventIdToEventTicketEmoji[EventId.DaysOfStyle2026], label: "Style" },
	{ emoji: EventIdToEventTicketEmoji[EventId.DaysOfGiving2026], label: "Giving" },
	{ emoji: EventIdToEventTicketEmoji[EventId.DaysOfFeast2026], label: "Feast" },
] as const;

const DIRECTIONS = [
	[0, 1],
	[1, 0],
	[1, 1],
	[-1, 1],
	[0, -1],
	[-1, 0],
	[-1, -1],
	[1, -1],
] as const;

export interface WordSearchCell {
	column: number;
	row: number;
}

interface WordSearchLetter extends WordSearchCell {
	letter: string;
}

interface WordSearchWordDefinition {
	emoji: Emoji | null;
	label: string;
}

interface WordSearchWord extends WordSearchWordDefinition {
	end: WordSearchCell;
	start: WordSearchCell;
}

function wordSearchLetters() {
	const letters: WordSearchLetter[] = [];

	for (const [row, line] of WORD_SEARCH_GRID.entries()) {
		for (let column = 0; column < line.length; column++) {
			letters.push({ column, letter: line.charAt(column), row });
		}
	}

	return letters;
}

export const WORD_SEARCH_LETTERS = wordSearchLetters();

function spellsAt(
	letters: string,
	row: number,
	column: number,
	rowStep: number,
	columnStep: number,
) {
	for (let offset = 0; offset < letters.length; offset++) {
		if (
			WORD_SEARCH_GRID[row + rowStep * offset]?.charAt(column + columnStep * offset) !==
			letters.charAt(offset)
		) {
			return false;
		}
	}

	return true;
}

function placeWord({ emoji, label }: WordSearchWordDefinition): WordSearchWord {
	const letters = label.toUpperCase().replaceAll(" ", "");
	const lastOffset = letters.length - 1;

	for (let row = 0; row < WORD_SEARCH_SIZE; row++) {
		for (let column = 0; column < WORD_SEARCH_SIZE; column++) {
			for (const [rowStep, columnStep] of DIRECTIONS) {
				if (spellsAt(letters, row, column, rowStep, columnStep)) {
					return {
						emoji,
						end: { column: column + columnStep * lastOffset, row: row + rowStep * lastOffset },
						label,
						start: { column, row },
					};
				}
			}
		}
	}

	throw new Error(`${label} is not in the word search grid.`);
}

export const WORD_SEARCH_SEASONS = SEASON_WORDS.map((word) => placeWord(word));

export const WORD_SEARCH_EVENTS = EVENT_WORDS.map((word) => placeWord(word));

export const WORD_SEARCH_WORDS = [...WORD_SEARCH_SEASONS, ...WORD_SEARCH_EVENTS];

export function sameWordSearchCell(first: WordSearchCell, second: WordSearchCell) {
	return first.column === second.column && first.row === second.row;
}

export function wordSearchAvailable(date: Temporal.ZonedDateTime) {
	return skyEvents(date).has(EventId.DaysOfFeast2026);
}
