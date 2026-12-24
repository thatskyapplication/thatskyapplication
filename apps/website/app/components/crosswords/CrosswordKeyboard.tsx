import type { Ref } from "react";
import { BackspaceIcon } from "~/components/InterfaceIcons.js";

const CROSSWORD_KEYBOARD_KEY_CLASS =
	"flex h-11 max-w-11 min-w-0 flex-1 basis-0 cursor-pointer touch-manipulation items-center justify-center rounded-md bg-white text-lg font-semibold text-gray-900 shadow-sm active:bg-gray-200 dark:bg-gray-600 dark:text-gray-100 dark:active:bg-gray-500" as const;

const CROSSWORD_KEYBOARD_LETTER_ROWS = [
	["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P"],
	["A", "S", "D", "F", "G", "H", "J", "K", "L"],
] as const;

const CROSSWORD_KEYBOARD_LAST_ROW = ["Z", "X", "C", "V", "B", "N", "M"] as const;

interface CrosswordKeyboardProps {
	onErase: () => void;
	onLetter: (letter: string) => void;
	ref: Ref<HTMLDivElement>;
}

export function CrosswordKeyboard({ onErase, onLetter, ref }: CrosswordKeyboardProps) {
	return (
		<div
			className="sticky bottom-0 z-10 -mx-4 hidden flex-col gap-1.5 border-t border-gray-200 bg-gray-100 px-1 pt-1.5 pb-2 dark:border-gray-700 dark:bg-gray-800 pointer-coarse:flex"
			ref={ref}
			translate="no"
		>
			{CROSSWORD_KEYBOARD_LETTER_ROWS.map((row) => (
				<div className="flex justify-center gap-1" key={row.join("")}>
					{row.map((letter) => (
						<button
							className={CROSSWORD_KEYBOARD_KEY_CLASS}
							key={letter}
							onClick={() => onLetter(letter)}
							type="button"
						>
							{letter}
						</button>
					))}
				</div>
			))}
			<div className="flex justify-center gap-1">
				{CROSSWORD_KEYBOARD_LAST_ROW.map((letter) => (
					<button
						className={CROSSWORD_KEYBOARD_KEY_CLASS}
						key={letter}
						onClick={() => onLetter(letter)}
						type="button"
					>
						{letter}
					</button>
				))}
				<button
					aria-label="Delete"
					className="flex h-11 w-16 shrink-0 cursor-pointer touch-manipulation items-center justify-center rounded-md bg-gray-300 text-gray-900 shadow-sm active:bg-gray-400 dark:bg-gray-700 dark:text-gray-100 dark:active:bg-gray-600"
					onClick={onErase}
					type="button"
				>
					<BackspaceIcon aria-hidden="true" className="h-6 w-6" />
				</button>
			</div>
		</div>
	);
}
