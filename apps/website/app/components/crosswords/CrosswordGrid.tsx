import { clsx } from "clsx";
import type { Crossword } from "~/utility/crosswords.js";

interface CrosswordGridProps {
	activeCellKeys: ReadonlySet<string>;
	crossword: Crossword;
	letters: ReadonlyMap<string, string>;
	lockedCellKeys: ReadonlySet<string>;
	onSelect: (cellKey: string) => void;
	selectedCellKey: string | null;
	solved: ReadonlySet<string>;
}

export function CrosswordGrid({
	activeCellKeys,
	crossword,
	letters,
	lockedCellKeys,
	onSelect,
	selectedCellKey,
	solved,
}: CrosswordGridProps) {
	const cells = [...crossword.cells.values()];

	return (
		<svg
			aria-hidden="true"
			className="block h-auto w-full touch-manipulation overflow-visible select-none"
			viewBox={`0 0 ${crossword.columns} ${crossword.rows}`}
		>
			<g>
				{cells.map(({ column, key, row }) => (
					<rect
						className={clsx(
							"cursor-pointer",
							key === selectedCellKey
								? "fill-sky-300 dark:fill-sky-700"
								: activeCellKeys.has(key)
									? "fill-sky-100 dark:fill-sky-900"
									: "fill-white dark:fill-gray-800",
						)}
						data-cell-key={key}
						height={1}
						key={key}
						onClick={() => onSelect(key)}
						width={1}
						x={column}
						y={row}
					/>
				))}
			</g>
			<g className="pointer-events-none fill-none stroke-gray-400 dark:stroke-gray-500">
				{cells.map(({ column, key, row }) => (
					<rect
						height={1}
						key={key}
						strokeWidth={1}
						vectorEffect="non-scaling-stroke"
						width={1}
						x={column}
						y={row}
					/>
				))}
			</g>
			<g className="pointer-events-none">
				{cells.map(({ column, key, number, row }) =>
					number === null ? null : (
						<text
							className={
								crossword.entries
									.filter(({ cellKeys }) => cellKeys[0] === key)
									.every(({ id }) => solved.has(id))
									? "fill-green-600 dark:fill-green-400"
									: "fill-gray-600 dark:fill-gray-400"
							}
							dominantBaseline="hanging"
							fontSize={0.27}
							key={key}
							x={column + 0.05}
							y={row + 0.05}
						>
							{number}
						</text>
					),
				)}
			</g>
			<g className="pointer-events-none font-semibold">
				{cells.map(({ column, key, row }) => {
					const letter = letters.get(key);

					return letter === undefined ? null : (
						<text
							className={
								lockedCellKeys.has(key)
									? "fill-sky-700 dark:fill-sky-300"
									: "fill-gray-900 dark:fill-gray-100"
							}
							fontSize={0.55}
							key={key}
							textAnchor="middle"
							x={column + 0.5}
							y={row + 0.7}
						>
							{letter}
						</text>
					);
				})}
			</g>
		</svg>
	);
}
