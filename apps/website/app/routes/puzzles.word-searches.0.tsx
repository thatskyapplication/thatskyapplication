import { data, useFetcher, useRouteLoaderData } from "react-router";
import { AchievementId, skyNow, WEBSITE_URL } from "@thatskyapplication/utility";
import { Breadcrumb } from "~/components/Breadcrumb.js";
import { SitePage } from "~/components/PageLayout";
import { WordSearchGrid } from "~/components/word-search/WordSearchGrid.js";
import { WordSearchWordList } from "~/components/word-search/WordSearchWordList.js";
import database from "~/database.server";
import { usePuzzleCompletionReport } from "~/hooks/use-puzzle-completion-report.js";
import { useWordSearchProgress } from "~/hooks/use-word-search-progress.js";
import { getRequestSession } from "~/middleware/session";
import type { loader as rootLoader } from "~/root";
import { throwConfetti } from "~/utility/confetti.js";
import { WEBSITE_COLOUR, WEBSITE_ICON_URL } from "~/utility/constants";
import { cardContainer } from "~/utility/discord-component-embed.server.js";
import { hexColour } from "~/utility/functions.js";
import { PUZZLES_TITLE } from "~/utility/puzzles.js";
import { NOTE_CLASS, PAGE_TITLE_CLASS } from "~/utility/styles.js";
import {
	WORD_SEARCH_DESCRIPTION,
	WORD_SEARCH_DOCUMENT_TITLE,
	WORD_SEARCH_TITLE,
	WORD_SEARCH_WORDS,
	WORD_SEARCHES_TITLE,
	wordSearchAvailable,
} from "~/utility/word-search.js";
import type { Route } from "./+types/puzzles.word-searches.0.js";

const WORD_SEARCH_INSTRUCTIONS = "Drag across a word, or tap its first and last letters." as const;
const WORD_SEARCH_MINIMUM_SOLVE_MILLISECONDS = 15_000 as const;

export const loader = async ({ context, url }: Route.LoaderArgs) => {
	if (!wordSearchAvailable(skyNow())) {
		throw data(null, { status: 404 });
	}

	const session = getRequestSession(context);
	session.set("word_search_started_at", session.get("word_search_started_at") ?? Date.now());
	const discordUser = session.get("discord_user");

	const user = discordUser
		? await database
				.selectFrom("users")
				.select("achievements")
				.where("discord_user_id", "=", discordUser.id)
				.executeTakeFirst()
		: undefined;

	const discordComponentEmbed = cardContainer({
		colour: WEBSITE_COLOUR,
		description: WORD_SEARCH_DESCRIPTION,
		icon: WEBSITE_ICON_URL,
		title: WORD_SEARCH_DOCUMENT_TITLE,
		url: new URL(url.pathname, WEBSITE_URL).href,
	});

	return {
		completionRecorded: user?.achievements.includes(AchievementId.WordSearch2026) ?? false,
		discordComponentEmbed,
	};
};

export const action = async ({ context }: Route.ActionArgs) => {
	if (!wordSearchAvailable(skyNow())) {
		throw data(null, { status: 404 });
	}

	const session = getRequestSession(context);
	const discordUser = session.get("discord_user");

	if (!discordUser) {
		return data({ retryAfter: null }, { status: 401 });
	}

	const now = Date.now();
	const startedAt = session.get("word_search_started_at") ?? now;
	session.set("word_search_started_at", startedAt);
	const retryAfter = startedAt + WORD_SEARCH_MINIMUM_SOLVE_MILLISECONDS - now;

	if (retryAfter > 0) {
		return { retryAfter };
	}

	await database
		.insertInto("users")
		.values({ achievements: [AchievementId.WordSearch2026], discord_user_id: discordUser.id })
		.onConflict((onConflict) =>
			onConflict
				.column("discord_user_id")
				.doUpdateSet((eb) => ({
					achievements: eb.fn<number[]>("array_append", [
						"users.achievements",
						eb.val(AchievementId.WordSearch2026),
					]),
				}))
				.where((eb) =>
					eb.not(
						eb(eb.val<number>(AchievementId.WordSearch2026), "=", eb.fn.any("users.achievements")),
					),
				),
		)
		.execute();

	return { retryAfter: null };
};

export const clientAction = async ({ serverAction }: Route.ClientActionArgs) => {
	try {
		return await serverAction();
	} catch (error) {
		if (error instanceof Response) {
			throw error;
		}

		return data({ retryAfter: null }, { status: 500 });
	}
};

export const meta: Route.MetaFunction = ({ location }) => {
	const url = String(new URL(location.pathname, WEBSITE_URL));

	return [
		{ charSet: "utf-8" },
		{ name: "viewport", content: "width=device-width, initial-scale=1" },
		{ name: "robots", content: "index, follow" },
		{ title: WORD_SEARCH_DOCUMENT_TITLE },
		{ name: "description", content: WORD_SEARCH_DESCRIPTION },
		{ name: "theme-color", content: hexColour(WEBSITE_COLOUR) },
		{ property: "og:title", content: WORD_SEARCH_DOCUMENT_TITLE },
		{ property: "og:description", content: WORD_SEARCH_DESCRIPTION },
		{ property: "og:type", content: "website" },
		{ property: "og:site_name", content: "thatskyapplication" },
		{ property: "og:image", content: WEBSITE_ICON_URL },
		{ property: "og:url", content: url },
		{ name: "twitter:card", content: "summary" },
		{ name: "twitter:title", content: WORD_SEARCH_DOCUMENT_TITLE },
		{ name: "twitter:description", content: WORD_SEARCH_DESCRIPTION },
		{ tagName: "link", rel: "canonical", href: url },
	];
};

export default function WordSearch({ loaderData }: Route.ComponentProps) {
	const [found, find] = useWordSearchProgress();
	const signedIn = Boolean(useRouteLoaderData<typeof rootLoader>("root")?.user);
	const completionReportFetcher = useFetcher<typeof clientAction>();

	usePuzzleCompletionReport(
		completionReportFetcher,
		signedIn && found.size === WORD_SEARCH_WORDS.length && !loaderData.completionRecorded,
	);

	function handleFind(label: string) {
		if (find(label)) {
			void throwConfetti();
		}
	}

	return (
		<SitePage>
			<div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
				<div className="flex flex-col gap-2">
					<Breadcrumb
						current={WORD_SEARCH_TITLE}
						trail={[
							{ label: PUZZLES_TITLE, to: "/puzzles" },
							{ label: WORD_SEARCHES_TITLE, to: "/puzzles/word-searches" },
						]}
					/>
					<h1 className={PAGE_TITLE_CLASS}>{WORD_SEARCH_TITLE}</h1>
					<p className="text-sm text-gray-800 dark:text-gray-200">{WORD_SEARCH_DESCRIPTION}</p>
					<p className={NOTE_CLASS}>{WORD_SEARCH_INSTRUCTIONS}</p>
				</div>
				<div className="flex flex-col items-center gap-6 lg:flex-row lg:items-start">
					<WordSearchGrid found={found} onFind={handleFind} />
					<WordSearchWordList found={found} signedIn={signedIn} />
				</div>
			</div>
		</SitePage>
	);
}
