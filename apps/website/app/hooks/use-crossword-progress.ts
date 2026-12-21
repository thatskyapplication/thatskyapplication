import { useLayoutEffect, useState } from "react";
import type { Crossword } from "~/utility/crosswords.js";

function crosswordStorageKey(crossword: Crossword) {
	return `crossword-${crossword.id}`;
}

function storedLetters(crossword: Crossword): ReadonlyMap<string, string> {
	const letters = new Map<string, string>();

	try {
		const parsed: unknown = JSON.parse(
			localStorage.getItem(crosswordStorageKey(crossword)) ?? "{}",
		);

		if (typeof parsed === "object" && parsed !== null && !Array.isArray(parsed)) {
			for (const [cellKey, letter] of Object.entries(parsed)) {
				if (crossword.cells.has(cellKey) && typeof letter === "string" && /^[A-Z]$/.test(letter)) {
					letters.set(cellKey, letter);
				}
			}
		}
	} catch {}

	return letters;
}

function saveLetters(crossword: Crossword, letters: ReadonlyMap<string, string>) {
	try {
		localStorage.setItem(
			crosswordStorageKey(crossword),
			JSON.stringify(Object.fromEntries(letters)),
		);
	} catch {}
}

export function useCrosswordProgress(crossword: Crossword) {
	const [letters, setLetters] = useState<ReadonlyMap<string, string>>(() => new Map());

	useLayoutEffect(() => {
		function restore() {
			setLetters(storedLetters(crossword));
		}

		restore();
		window.addEventListener("pageshow", restore);
		window.addEventListener("storage", restore);

		return () => {
			window.removeEventListener("pageshow", restore);
			window.removeEventListener("storage", restore);
		};
	}, [crossword]);

	function update(next: ReadonlyMap<string, string>) {
		setLetters(next);
		saveLetters(crossword, next);
	}

	return [letters, update] as const;
}
