import { useLayoutEffect, useState } from "react";
import { WORD_SEARCH_WORDS } from "~/utility/word-search.js";

const WORD_SEARCH_STORAGE_KEY = "word-search-2026" as const;

const WORD_SEARCH_LABELS: ReadonlySet<string> = new Set(
	WORD_SEARCH_WORDS.map(({ label }) => label),
);

function storedProgress(): readonly string[] {
	try {
		const parsed: unknown = JSON.parse(localStorage.getItem(WORD_SEARCH_STORAGE_KEY) ?? "[]");

		return Array.isArray(parsed)
			? parsed.filter(
					(label): label is string => typeof label === "string" && WORD_SEARCH_LABELS.has(label),
				)
			: [];
	} catch {
		return [];
	}
}

function saveProgress(found: ReadonlySet<string>) {
	try {
		localStorage.setItem(WORD_SEARCH_STORAGE_KEY, JSON.stringify([...found]));
	} catch {}
}

export function useWordSearchProgress() {
	const [found, setFound] = useState<ReadonlySet<string>>(() => new Set());

	useLayoutEffect(() => {
		function restore() {
			setFound((previous) => new Set([...previous, ...storedProgress()]));
		}

		restore();
		window.addEventListener("storage", restore);

		return () => window.removeEventListener("storage", restore);
	}, []);

	function find(label: string) {
		const next = new Set([...found, ...storedProgress(), label]);
		setFound(next);
		saveProgress(next);

		return next.size === WORD_SEARCH_WORDS.length;
	}

	return [found, find] as const;
}
