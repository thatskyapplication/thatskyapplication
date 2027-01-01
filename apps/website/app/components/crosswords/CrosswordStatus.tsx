import { EmojiIcon } from "~/components/EmojiIcon.js";
import { EMOTE_EMOJIS } from "~/utility/emojis.js";

interface CrosswordStatusProps {
	solved: number;
	total: number;
}

export function CrosswordStatus({ solved, total }: CrosswordStatusProps) {
	return solved === total ? (
		<div className="flex items-center gap-2 text-xl font-extrabold tracking-tight text-gray-900 sm:text-2xl dark:text-white">
			You solved it!
			<EmojiIcon className="h-7 w-7 shrink-0 sm:h-8 sm:w-8" emoji={EMOTE_EMOJIS.Confetti} />
		</div>
	) : (
		<p className="text-sm font-medium text-gray-700 dark:text-gray-300">
			{`Solved: ${solved}/${total}`}
		</p>
	);
}
