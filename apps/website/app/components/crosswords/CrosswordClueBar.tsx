import type { Ref } from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "~/components/InterfaceIcons.js";
import type { CrosswordEntry } from "~/utility/crosswords.js";

const CROSSWORD_CLUE_BAR_BUTTON_CLASS =
	"inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-md text-gray-700 transition-colors hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-800" as const;

interface CrosswordClueBarProps {
	entry: CrosswordEntry | null;
	onNext: () => void;
	onPrevious: () => void;
	ref: Ref<HTMLDivElement>;
}

export function CrosswordClueBar({ entry, onNext, onPrevious, ref }: CrosswordClueBarProps) {
	return (
		<div
			className="sticky z-20 flex items-center gap-1 rounded-xl border border-gray-200 bg-white p-1 text-sm text-gray-900 shadow-sm dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
			ref={ref}
			style={{ top: "calc(var(--site-top-bar-height, 0px) + 0.5rem)" }}
		>
			<button
				aria-label="Previous clue"
				className={CROSSWORD_CLUE_BAR_BUTTON_CLASS}
				onClick={onPrevious}
				type="button"
			>
				<ChevronLeftIcon aria-hidden="true" className="h-5 w-5" />
			</button>
			<p className="min-w-0 flex-1 px-1 py-1.5">
				{entry ? (
					<>
						<span className="font-semibold">
							{entry.number} {entry.direction === "across" ? "Across" : "Down"}
						</span>{" "}
						{entry.clue} ({entry.enumeration})
					</>
				) : (
					"Choose a square or a clue to start."
				)}
			</p>
			<button
				aria-label="Next clue"
				className={CROSSWORD_CLUE_BAR_BUTTON_CLASS}
				onClick={onNext}
				type="button"
			>
				<ChevronRightIcon aria-hidden="true" className="h-5 w-5" />
			</button>
		</div>
	);
}
