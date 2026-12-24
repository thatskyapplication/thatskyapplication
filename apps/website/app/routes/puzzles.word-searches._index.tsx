import { data, Link } from "react-router";
import { skyNow, WEBSITE_URL } from "@thatskyapplication/utility";
import { Breadcrumb } from "~/components/Breadcrumb.js";
import { SitePage } from "~/components/PageLayout";
import { WordSearchesIcon } from "~/components/SkyIcons.js";
import { WEBSITE_COLOUR, WEBSITE_ICON_URL } from "~/utility/constants";
import { cardContainer } from "~/utility/discord-component-embed.server.js";
import { hexColour } from "~/utility/functions.js";
import { PUZZLES_TITLE } from "~/utility/puzzles.js";
import { PAGE_TITLE_CLASS, SECTION_HEADING_CLASS } from "~/utility/styles.js";
import {
	WORD_SEARCH_DESCRIPTION,
	WORD_SEARCH_PATH,
	WORD_SEARCH_TITLE,
	WORD_SEARCHES_DESCRIPTION,
	WORD_SEARCHES_TITLE,
	wordSearchAvailable,
} from "~/utility/word-search.js";
import type { Route } from "./+types/puzzles.word-searches._index.js";

export const loader = ({ url }: Route.LoaderArgs) => {
	if (!wordSearchAvailable(skyNow())) {
		throw data(null, { status: 404 });
	}

	const discordComponentEmbed = cardContainer({
		colour: WEBSITE_COLOUR,
		description: WORD_SEARCHES_DESCRIPTION,
		icon: WEBSITE_ICON_URL,
		title: WORD_SEARCHES_TITLE,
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
		{ title: WORD_SEARCHES_TITLE },
		{ name: "description", content: WORD_SEARCHES_DESCRIPTION },
		{ name: "theme-color", content: hexColour(WEBSITE_COLOUR) },
		{ property: "og:title", content: WORD_SEARCHES_TITLE },
		{ property: "og:description", content: WORD_SEARCHES_DESCRIPTION },
		{ property: "og:type", content: "website" },
		{ property: "og:site_name", content: "thatskyapplication" },
		{ property: "og:image", content: WEBSITE_ICON_URL },
		{ property: "og:url", content: url },
		{ name: "twitter:card", content: "summary" },
		{ name: "twitter:title", content: WORD_SEARCHES_TITLE },
		{ name: "twitter:description", content: WORD_SEARCHES_DESCRIPTION },
		{ tagName: "link", rel: "canonical", href: url },
	];
};

export default function WordSearches() {
	return (
		<SitePage>
			<div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
				<div className="flex flex-col gap-2">
					<Breadcrumb
						current={WORD_SEARCHES_TITLE}
						trail={[{ label: PUZZLES_TITLE, to: "/puzzles" }]}
					/>
					<h1 className={PAGE_TITLE_CLASS}>{WORD_SEARCHES_TITLE}</h1>
					<p className="text-sm text-gray-800 dark:text-gray-200">{WORD_SEARCHES_DESCRIPTION}</p>
				</div>
				<ul className="grid grid-cols-1 gap-4 md:grid-cols-2">
					<li>
						<Link
							className="flex w-full items-center gap-4 rounded-lg bg-gray-100 p-4 shadow-md transition-transform duration-200 hover:bg-gray-100/50 hover:shadow-lg sm:hover:translate-y-0 lg:hover:-translate-y-2 dark:bg-gray-900 dark:hover:bg-gray-900/50"
							to={WORD_SEARCH_PATH}
						>
							<div className="inline-flex rounded-lg border border-gray-200 bg-white p-3 text-gray-700 shadow-sm dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200">
								<WordSearchesIcon className="h-5 w-5" />
							</div>
							<div className="flex flex-col gap-1">
								<h2 className={SECTION_HEADING_CLASS}>{WORD_SEARCH_TITLE}</h2>
								<p className="text-sm text-gray-600 dark:text-gray-400">
									{WORD_SEARCH_DESCRIPTION}
								</p>
							</div>
						</Link>
					</li>
				</ul>
			</div>
		</SitePage>
	);
}
