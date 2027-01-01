import { clsx } from "clsx";
import { ActionLink } from "~/components/ActionButton.js";
import { EmojiIcon } from "~/components/EmojiIcon.js";
import { LogInIcon } from "~/components/InterfaceIcons.js";
import { ShareButton } from "~/components/ShareButton.js";
import { EMOTE_EMOJIS } from "~/utility/emojis.js";
import { SUBSECTION_HEADING_CLASS } from "~/utility/styles.js";
import {
	WORD_SEARCH_DOCUMENT_TITLE,
	WORD_SEARCH_EVENTS,
	WORD_SEARCH_PATH,
	WORD_SEARCH_SEASONS,
	WORD_SEARCH_WORDS,
} from "~/utility/word-search.js";

const WORD_SEARCH_INVITATION_SHARE_TEXT =
	"Can you find every season and event of 2026 hidden in the Sky word search?" as const;
const WORD_SEARCH_COMPLETED_SHARE_TEXT =
	"I found every season and event of 2026 hidden in the Sky word search!" as const;
const WORD_SEARCH_SIGN_IN_URL = `/login?returnTo=${encodeURIComponent(WORD_SEARCH_PATH)}`;

const WORD_SEARCH_GROUPS = [
	{ heading: "Seasons", words: WORD_SEARCH_SEASONS },
	{ heading: "Events", words: WORD_SEARCH_EVENTS },
] as const;

interface WordSearchWordListProps {
	found: ReadonlySet<string>;
	signedIn: boolean;
}

export function WordSearchWordList({ found, signedIn }: WordSearchWordListProps) {
	const completed = found.size === WORD_SEARCH_WORDS.length;

	const status = completed ? (
		<div className="flex items-center gap-2 text-xl font-extrabold tracking-tight text-gray-900 sm:text-2xl dark:text-white">
			You found them all!
			<EmojiIcon className="h-7 w-7 shrink-0 sm:h-8 sm:w-8" emoji={EMOTE_EMOJIS.Confetti} />
		</div>
	) : (
		<p className="text-sm font-medium text-gray-700 dark:text-gray-300">
			{`Found: ${found.size}/${WORD_SEARCH_WORDS.length}`}
		</p>
	);

	return (
		<div className="flex w-full flex-col gap-4 lg:max-w-xs lg:self-stretch">
			<div className="lg:hidden">{status}</div>
			{WORD_SEARCH_GROUPS.map(({ heading, words }) => (
				<section className="flex flex-col gap-2" key={heading}>
					<h2 className={SUBSECTION_HEADING_CLASS}>{heading}</h2>
					<ul className="flex flex-wrap gap-2" translate="no">
						{words.map(({ emoji, label }) => (
							<li
								className={clsx(
									"inline-flex items-center gap-2 rounded-full border py-0.5 pr-3 text-sm transition-colors",
									emoji ? "pl-0.5" : "pl-3",
									found.has(label)
										? "border-sky-300 bg-sky-200 text-gray-700 line-through dark:border-sky-700 dark:bg-sky-800 dark:text-gray-200"
										: "border-gray-300 bg-white text-gray-700 dark:border-gray-600 dark:bg-gray-900 dark:text-gray-300",
								)}
								key={label}
							>
								{emoji ? <EmojiIcon className="h-6 w-6 shrink-0" emoji={emoji} /> : null}
								{label}
							</li>
						))}
					</ul>
				</section>
			))}
			<div className="flex flex-col items-start gap-3 pt-2 lg:mt-auto">
				<div className="max-lg:hidden">{status}</div>
				<ShareButton
					appearance="action"
					href={WORD_SEARCH_PATH}
					shareText={
						completed ? WORD_SEARCH_COMPLETED_SHARE_TEXT : WORD_SEARCH_INVITATION_SHARE_TEXT
					}
					shareTitle={WORD_SEARCH_DOCUMENT_TITLE}
				/>
				{signedIn ? null : (
					<ActionLink to={WORD_SEARCH_SIGN_IN_URL} variant="secondary">
						<LogInIcon aria-hidden="true" className="h-6 w-6 shrink-0" />
						Sign in to save your completion
					</ActionLink>
				)}
			</div>
		</div>
	);
}
