import { clsx } from "clsx";
import { ActionLink } from "~/components/ActionButton.js";
import { CrosswordStatus } from "~/components/crosswords/CrosswordStatus.js";
import { LogInIcon } from "~/components/InterfaceIcons.js";
import { ShareButton } from "~/components/ShareButton.js";
import { type Crossword, type CrosswordEntry, crosswordPath } from "~/utility/crosswords.js";
import { SUBSECTION_HEADING_CLASS } from "~/utility/styles.js";

interface CrosswordCluesProps {
	activeEntryId: string | null;
	crossword: Crossword;
	onSelect: (entry: CrosswordEntry) => void;
	signedIn: boolean;
	solved: ReadonlySet<string>;
}

export function CrosswordClues({
	activeEntryId,
	crossword,
	onSelect,
	signedIn,
	solved,
}: CrosswordCluesProps) {
	const completed = solved.size === crossword.entries.length;
	const path = crosswordPath(crossword);

	const groups = [
		{
			entries: crossword.entries.filter(({ direction }) => direction === "across"),
			heading: "Across",
		},
		{
			entries: crossword.entries.filter(({ direction }) => direction === "down"),
			heading: "Down",
		},
	];

	return (
		<div className="flex w-full flex-col gap-4 lg:max-w-sm lg:self-stretch">
			{groups.map(({ entries, heading }) => (
				<section className="flex flex-col gap-1" key={heading}>
					<h2 className={SUBSECTION_HEADING_CLASS}>{heading}</h2>
					<ol className="flex flex-col">
						{entries.map((entry) => (
							<li key={entry.id}>
								<button
									className={clsx(
										"flex w-full cursor-pointer gap-2 rounded-md px-2 py-1 text-left text-sm transition-colors",
										entry.id === activeEntryId
											? "bg-sky-200 dark:bg-sky-900"
											: "hover:bg-sky-200/50 dark:hover:bg-gray-700",
										solved.has(entry.id)
											? "text-gray-500 line-through dark:text-gray-400"
											: "text-gray-800 dark:text-gray-200",
									)}
									onClick={() => onSelect(entry)}
									type="button"
								>
									<span className="w-5 shrink-0 text-right font-semibold">{entry.number}</span>
									<span>
										{entry.clue} ({entry.enumeration})
									</span>
								</button>
							</li>
						))}
					</ol>
				</section>
			))}
			<div className="flex flex-col items-start gap-3 pt-2 lg:mt-auto">
				<div className="max-lg:hidden">
					<CrosswordStatus solved={solved.size} total={crossword.entries.length} />
				</div>
				<ShareButton
					appearance="action"
					href={path}
					shareText={
						completed
							? `I solved the ${crossword.title} crossword!`
							: `How well do you remember Sky? Try the ${crossword.title} crossword!`
					}
					shareTitle={`${crossword.title} crossword`}
				/>
				{signedIn ? null : (
					<ActionLink to={`/login?returnTo=${encodeURIComponent(path)}`} variant="secondary">
						<LogInIcon aria-hidden="true" className="h-6 w-6 shrink-0" />
						Sign in to save your completion
					</ActionLink>
				)}
			</div>
		</div>
	);
}
