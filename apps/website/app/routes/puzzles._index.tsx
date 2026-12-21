import { Grid3x3, Puzzle, TextSearch } from "lucide-react";
import { useRouteLoaderData } from "react-router";
import { WEBSITE_URL } from "@thatskyapplication/utility";
import { ActionLink } from "~/components/ActionButton.js";
import { CentredSitePage } from "~/components/PageLayout";
import type { loader as rootLoader } from "~/root";
import { WEBSITE_COLOUR, WEBSITE_ICON_URL } from "~/utility/constants.js";
import { CROSSWORDS_TITLE } from "~/utility/crosswords.js";
import { cardContainer } from "~/utility/discord-component-embed.server.js";
import { hexColour } from "~/utility/functions.js";
import { WORD_SEARCHES_TITLE } from "~/utility/word-search.js";
import type { Route } from "./+types/puzzles._index.js";

const PUZZLES_TITLE = "Puzzles" as const;

const PUZZLES_DESCRIPTION =
	"This is the puzzles area. Puzzled about where to start? Pick a puzzle below. It might unpuzzle you, or puzzle you even more." as const;

export const loader = ({ url }: Route.LoaderArgs) => {
	const discordComponentEmbed = cardContainer({
		colour: WEBSITE_COLOUR,
		description: PUZZLES_DESCRIPTION,
		icon: WEBSITE_ICON_URL,
		title: PUZZLES_TITLE,
		url: new URL(url.pathname, WEBSITE_URL).href,
	});

	return { discordComponentEmbed };
};

export const meta: Route.MetaFunction = ({ location }) => {
	const url = String(new URL(location.pathname, WEBSITE_URL));

	return [
		{ charSet: "utf-8" },
		{ name: "viewport", content: "width=device-width, initial-scale=1" },
		{ name: "robots", content: "index, follow" },
		{ title: PUZZLES_TITLE },
		{ name: "description", content: PUZZLES_DESCRIPTION },
		{ name: "theme-color", content: hexColour(WEBSITE_COLOUR) },
		{ property: "og:title", content: PUZZLES_TITLE },
		{ property: "og:description", content: PUZZLES_DESCRIPTION },
		{ property: "og:type", content: "website" },
		{ property: "og:site_name", content: "thatskyapplication" },
		{ property: "og:image", content: WEBSITE_ICON_URL },
		{ property: "og:url", content: url },
		{ name: "twitter:card", content: "summary" },
		{ name: "twitter:title", content: PUZZLES_TITLE },
		{ name: "twitter:description", content: PUZZLES_DESCRIPTION },
		{ tagName: "link", rel: "canonical", href: url },
	];
};

export default function Puzzles() {
	const wordSearchAvailable =
		useRouteLoaderData<typeof rootLoader>("root")?.wordSearchAvailable ?? false;

	return (
		<CentredSitePage>
			<div className="flex flex-col items-center gap-6 py-12 text-center">
				<h1 className="text-3xl font-bold text-balance sm:text-4xl lg:text-5xl">{PUZZLES_TITLE}</h1>
				<Puzzle
					aria-hidden
					className="h-32 w-32 text-gray-400 dark:text-gray-500"
					strokeWidth={1.25}
				/>
				<p className="max-w-3xl text-lg text-balance text-gray-600 dark:text-gray-400">
					{PUZZLES_DESCRIPTION}
				</p>
				<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
					<ActionLink size="large" to="/puzzles/crosswords" variant="neutral">
						<Grid3x3 className="h-5 w-5" />
						{CROSSWORDS_TITLE}
					</ActionLink>
					{wordSearchAvailable && (
						<ActionLink size="large" to="/puzzles/word-searches" variant="neutral">
							<TextSearch className="h-5 w-5" />
							{WORD_SEARCHES_TITLE}
						</ActionLink>
					)}
				</div>
			</div>
		</CentredSitePage>
	);
}
