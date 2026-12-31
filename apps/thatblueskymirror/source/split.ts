import { Buffer } from "node:buffer";
import type { PostText } from "./text.js";

const MAXIMUM_POST_GRAPHEMES = 300 as const;
const MAXIMUM_POST_BYTES = 3_000 as const;
const SHORT_POST_GRAPHEMES = 40 as const;
const MAXIMUM_HEADING_LENGTH = 60 as const;

const BREAK_COST = {
	Post: 1_000,
	Line: 50,
	Sentence: 150,
	ShortPost: 200,
	Awkward: 300,
	Word: 1_400,
	Grapheme: 2_000,
} as const;

const ABBREVIATED_MONTH = /\b(?:Jan|Feb|Mar|Apr|Aug|Sept?|Oct|Nov|Dec)\.$/;

const graphemeSegmenter = new Intl.Segmenter("en", { granularity: "grapheme" });
const sentenceSegmenter = new Intl.Segmenter("en", { granularity: "sentence" });

interface Boundary {
	offset: number;
	bytes: number;
}

function isHeading(text: string, offset: number) {
	const lineStart = text.lastIndexOf("\n", offset - 1) + 1;
	const line = text.slice(lineStart, offset).trim();

	if (line.endsWith(":")) {
		return true;
	}

	if (line.length > MAXIMUM_HEADING_LENGTH) {
		return false;
	}

	if (/^(\p{Extended_Pictographic}\S*)\s+.+\s+\1$/u.test(line)) {
		return true;
	}

	return (
		!text.startsWith("\n\n", offset) &&
		(lineStart === 0 || text.startsWith("\n\n", lineStart - 2)) &&
		/[\p{L}\p{N}?]$/u.test(line)
	);
}

function breakCosts(text: string, boundaries: Boundary[], facets: PostText["facets"]) {
	const sentenceEnds = new Set<number>();

	for (const { index, segment } of sentenceSegmenter.segment(text)) {
		sentenceEnds.add(index + segment.trimEnd().length);
	}

	const costs = new Map<number, number>();

	for (const [boundary, { offset, bytes }] of boundaries.entries()) {
		if (
			offset === 0 ||
			offset === text.length ||
			text.startsWith("\n\n", offset - 1) ||
			facets.some(({ index }) => index.byteStart < bytes && bytes < index.byteEnd)
		) {
			continue;
		}

		if (text[offset] === "\n") {
			const cost = text.startsWith("\n\n", offset) ? 0 : BREAK_COST.Line;
			costs.set(boundary, isHeading(text, offset) ? cost + BREAK_COST.Awkward : cost);
			continue;
		}

		const whitespace = /\s/u.test(text[offset]!);

		const sentence =
			sentenceEnds.has(offset) &&
			(whitespace || /[。！？]/u.test(text[offset - 1]!)) &&
			!ABBREVIATED_MONTH.test(text.slice(0, offset));

		if (!whitespace && !sentence) {
			costs.set(boundary, BREAK_COST.Grapheme);
			continue;
		}

		const lineEnd = text.indexOf("\n", offset);
		const before = text.slice(text.lastIndexOf("\n", offset - 1) + 1, offset);
		const after = text.slice(offset, lineEnd === -1 ? text.length : lineEnd);
		const cost = sentence ? BREAK_COST.Sentence : BREAK_COST.Word;
		const awkward = !/\p{L}/u.test(before) || !/[\p{L}\p{N}]/u.test(after);
		costs.set(boundary, awkward ? cost + BREAK_COST.Awkward : cost);
	}

	return costs;
}

export function splitText({ text, facets }: PostText) {
	const boundaries: Boundary[] = [{ offset: 0, bytes: 0 }];
	let bytes = 0;

	for (const { index, segment } of graphemeSegmenter.segment(text)) {
		bytes += Buffer.byteLength(segment);
		boundaries.push({ offset: index + segment.length, bytes });
	}

	const last = boundaries.length - 1;
	const costs = breakCosts(text, boundaries, facets);
	costs.set(last, 0);
	const cheapest = new Map([[0, { cost: 0, previous: 0, end: 0 }]]);

	for (let start = 0; start < last; start++) {
		const current = cheapest.get(start);

		if (!current) {
			continue;
		}

		const ends: number[] = [];
		let lastGrapheme: number | undefined;

		for (let end = start + 1; end <= Math.min(start + MAXIMUM_POST_GRAPHEMES, last); end++) {
			if (boundaries[end]!.bytes - boundaries[start]!.bytes > MAXIMUM_POST_BYTES) {
				break;
			}

			const cost = costs.get(end);

			if (cost === BREAK_COST.Grapheme) {
				lastGrapheme = end;
			} else if (cost !== undefined) {
				ends.push(end);
			}
		}

		if (ends.length === 0 && lastGrapheme !== undefined) {
			ends.push(lastGrapheme);
		}

		for (const end of ends) {
			let next = end;

			while (next < last && /\s/u.test(text[boundaries[next]!.offset]!)) {
				next++;
			}

			let cost = current.cost + BREAK_COST.Post + costs.get(end)!;

			if (
				next - start < SHORT_POST_GRAPHEMES ||
				(next < last && last - next < SHORT_POST_GRAPHEMES)
			) {
				cost += BREAK_COST.ShortPost;
			}

			const known = cheapest.get(next);

			if (!known || cost <= known.cost) {
				cheapest.set(next, { cost, previous: start, end });
			}
		}
	}

	if (!cheapest.has(last)) {
		throw new Error("A single link or character exceeds Bluesky's post limit.");
	}

	const parts: PostText[] = [];
	let position = last;

	while (position > 0) {
		const { previous, end } = cheapest.get(position)!;
		const start = boundaries[previous]!;
		const part = text.slice(start.offset, boundaries[end]!.offset).trimEnd();
		const partEnd = start.bytes + Buffer.byteLength(part);

		parts.push({
			text: part,
			facets: facets
				.filter(({ index }) => index.byteStart >= start.bytes && index.byteEnd <= partEnd)
				.map(({ index, features }) => ({
					index: {
						byteStart: index.byteStart - start.bytes,
						byteEnd: index.byteEnd - start.bytes,
					},
					features,
				})),
		});

		position = previous;
	}

	return parts.reverse();
}
