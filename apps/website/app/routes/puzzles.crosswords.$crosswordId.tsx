import { data, isRouteErrorResponse, useFetcher, useRouteLoaderData } from "react-router";
import { WEBSITE_URL } from "@thatskyapplication/utility";
import { Breadcrumb } from "~/components/Breadcrumb.js";
import { CrosswordNotFound } from "~/components/crosswords/CrosswordNotFound.js";
import { CrosswordPuzzle } from "~/components/crosswords/CrosswordPuzzle.js";
import { SitePage } from "~/components/PageLayout";
import database from "~/database.server";
import { useCrosswordProgress } from "~/hooks/use-crossword-progress.js";
import { usePuzzleCompletionReport } from "~/hooks/use-puzzle-completion-report.js";
import { getRequestSession } from "~/middleware/session";
import type { loader as rootLoader } from "~/root";
import { throwConfetti } from "~/utility/confetti.js";
import { WEBSITE_COLOUR, WEBSITE_ICON_URL } from "~/utility/constants";
import {
	CROSSWORDS_TITLE,
	crosswordById,
	crosswordFromParameter,
	solvedCrosswordEntries,
} from "~/utility/crosswords.js";
import { cardContainer } from "~/utility/discord-component-embed.server.js";
import { hexColour } from "~/utility/functions.js";
import { PUZZLES_TITLE } from "~/utility/puzzles.js";
import { NOTE_CLASS, PAGE_TITLE_CLASS } from "~/utility/styles.js";
import type { Route } from "./+types/puzzles.crosswords.$crosswordId.js";

const CROSSWORD_INSTRUCTIONS =
	"Choose a square or a clue, then type. Choose the same square again to switch between across and down." as const;

const CROSSWORD_MINIMUM_SOLVE_MILLISECONDS = 60_000 as const;

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
	if (isRouteErrorResponse(error) && error.status === 404) {
		return <CrosswordNotFound />;
	}

	throw error;
}

export const loader = async ({ context, params, url }: Route.LoaderArgs) => {
	const crossword = crosswordFromParameter(params.crosswordId);

	if (!crossword) {
		throw data(null, { status: 404 });
	}

	const session = getRequestSession(context);
	const startedAt = session.get("crossword_started_at") ?? {};
	const startedAtKey = String(crossword.id);

	if (startedAt[startedAtKey] === undefined) {
		session.set("crossword_started_at", { ...startedAt, [startedAtKey]: Date.now() });
	}

	const discordUser = session.get("discord_user");

	const user = discordUser
		? await database
				.selectFrom("users")
				.select("achievements")
				.where("discord_user_id", "=", discordUser.id)
				.executeTakeFirst()
		: undefined;

	const title = `${crossword.title} crossword`;

	const discordComponentEmbed = cardContainer({
		colour: WEBSITE_COLOUR,
		description: crossword.description,
		icon: WEBSITE_ICON_URL,
		title,
		url: new URL(url.pathname, WEBSITE_URL).href,
	});

	return {
		completionRecorded: user?.achievements.includes(crossword.achievementId) ?? false,
		crosswordId: crossword.id,
		description: crossword.description,
		discordComponentEmbed,
		title,
	};
};

export const action = async ({ context, params }: Route.ActionArgs) => {
	const crossword = crosswordFromParameter(params.crosswordId);

	if (!crossword) {
		throw data(null, { status: 404 });
	}

	const session = getRequestSession(context);
	const discordUser = session.get("discord_user");

	if (!discordUser) {
		return data({ retryAfter: null }, { status: 401 });
	}

	const now = Date.now();
	const startedAtByCrossword = session.get("crossword_started_at") ?? {};
	const startedAtKey = String(crossword.id);
	const startedAt = startedAtByCrossword[startedAtKey] ?? now;
	session.set("crossword_started_at", { ...startedAtByCrossword, [startedAtKey]: startedAt });
	const retryAfter = startedAt + CROSSWORD_MINIMUM_SOLVE_MILLISECONDS - now;

	if (retryAfter > 0) {
		return { retryAfter };
	}

	await database
		.insertInto("users")
		.values({ achievements: [crossword.achievementId], discord_user_id: discordUser.id })
		.onConflict((onConflict) =>
			onConflict
				.column("discord_user_id")
				.doUpdateSet((eb) => ({
					achievements: eb.fn<number[]>("array_append", [
						"users.achievements",
						eb.val(crossword.achievementId),
					]),
				}))
				.where((eb) =>
					eb.not(eb(eb.val<number>(crossword.achievementId), "=", eb.fn.any("users.achievements"))),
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

export const meta: Route.MetaFunction = ({ loaderData, location }) => {
	const url = String(new URL(location.pathname, WEBSITE_URL));
	const title = loaderData?.title ?? CROSSWORDS_TITLE;

	const tags: Route.MetaDescriptors = [
		{ charSet: "utf-8" },
		{ name: "viewport", content: "width=device-width, initial-scale=1" },
		{ name: "robots", content: "index, follow" },
		{ title },
		{ name: "theme-color", content: hexColour(WEBSITE_COLOUR) },
		{ property: "og:title", content: title },
		{ property: "og:type", content: "website" },
		{ property: "og:site_name", content: "thatskyapplication" },
		{ property: "og:image", content: WEBSITE_ICON_URL },
		{ property: "og:url", content: url },
		{ name: "twitter:card", content: "summary" },
		{ name: "twitter:title", content: title },
		{ tagName: "link", rel: "canonical", href: url },
	];

	const description = loaderData?.description;

	if (description) {
		tags.push(
			{ name: "description", content: description },
			{ property: "og:description", content: description },
			{ name: "twitter:description", content: description },
		);
	}

	return tags;
};

function CrosswordPage({ loaderData }: Pick<Route.ComponentProps, "loaderData">) {
	const crossword = crosswordById(loaderData.crosswordId);
	const [letters, setLetters] = useCrosswordProgress(crossword);
	const signedIn = Boolean(useRouteLoaderData<typeof rootLoader>("root")?.user);
	const completed = solvedCrosswordEntries(crossword, letters).size === crossword.entries.length;
	const completionReportFetcher = useFetcher<typeof clientAction>();

	usePuzzleCompletionReport(
		completionReportFetcher,
		signedIn && completed && !loaderData.completionRecorded,
	);

	return (
		<SitePage>
			<div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
				<div className="flex flex-col gap-2">
					<Breadcrumb
						current={crossword.title}
						trail={[
							{ label: PUZZLES_TITLE, to: "/puzzles" },
							{ label: CROSSWORDS_TITLE, to: "/puzzles/crosswords" },
						]}
					/>
					<h1 className={PAGE_TITLE_CLASS}>{crossword.title}</h1>
					<p className="text-sm text-gray-800 dark:text-gray-200">{crossword.description}</p>
					<p className={NOTE_CLASS}>{CROSSWORD_INSTRUCTIONS}</p>
				</div>
				<CrosswordPuzzle
					crossword={crossword}
					letters={letters}
					onComplete={() => void throwConfetti()}
					onLettersChange={setLetters}
					signedIn={signedIn}
				/>
			</div>
		</SitePage>
	);
}

export default function Crossword({ loaderData }: Route.ComponentProps) {
	return <CrosswordPage key={loaderData.crosswordId} loaderData={loaderData} />;
}
