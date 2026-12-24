import { Link } from "react-router";
import { WEBSITE_URL } from "@thatskyapplication/utility";
import { Breadcrumb } from "~/components/Breadcrumb.js";
import { SitePage } from "~/components/PageLayout";
import { CrosswordsIcon } from "~/components/SkyIcons.js";
import { WEBSITE_COLOUR, WEBSITE_ICON_URL } from "~/utility/constants";
import {
	CROSSWORDS,
	CROSSWORDS_DESCRIPTION,
	CROSSWORDS_TITLE,
	crosswordPath,
} from "~/utility/crosswords.js";
import { cardContainer } from "~/utility/discord-component-embed.server.js";
import { hexColour } from "~/utility/functions.js";
import { PUZZLES_TITLE } from "~/utility/puzzles.js";
import { PAGE_TITLE_CLASS, SECTION_HEADING_CLASS } from "~/utility/styles.js";
import type { Route } from "./+types/puzzles.crosswords._index.js";

export const loader = ({ url }: Route.LoaderArgs) => {
	const discordComponentEmbed = cardContainer({
		colour: WEBSITE_COLOUR,
		description: CROSSWORDS_DESCRIPTION,
		icon: WEBSITE_ICON_URL,
		title: CROSSWORDS_TITLE,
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
		{ title: CROSSWORDS_TITLE },
		{ name: "description", content: CROSSWORDS_DESCRIPTION },
		{ name: "theme-color", content: hexColour(WEBSITE_COLOUR) },
		{ property: "og:title", content: CROSSWORDS_TITLE },
		{ property: "og:description", content: CROSSWORDS_DESCRIPTION },
		{ property: "og:type", content: "website" },
		{ property: "og:site_name", content: "thatskyapplication" },
		{ property: "og:image", content: WEBSITE_ICON_URL },
		{ property: "og:url", content: url },
		{ name: "twitter:card", content: "summary" },
		{ name: "twitter:title", content: CROSSWORDS_TITLE },
		{ name: "twitter:description", content: CROSSWORDS_DESCRIPTION },
		{ tagName: "link", rel: "canonical", href: url },
	];
};

export default function Crosswords() {
	return (
		<SitePage>
			<div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
				<div className="flex flex-col gap-2">
					<Breadcrumb
						current={CROSSWORDS_TITLE}
						trail={[{ label: PUZZLES_TITLE, to: "/puzzles" }]}
					/>
					<h1 className={PAGE_TITLE_CLASS}>{CROSSWORDS_TITLE}</h1>
					<p className="text-sm text-gray-800 dark:text-gray-200">{CROSSWORDS_DESCRIPTION}</p>
				</div>
				<ul className="grid grid-cols-1 gap-4 md:grid-cols-2">
					{CROSSWORDS.map((crossword) => (
						<li key={crossword.id}>
							<Link
								className="flex w-full items-center gap-4 rounded-lg bg-gray-100 p-4 shadow-md transition-transform duration-200 hover:bg-gray-100/50 hover:shadow-lg sm:hover:translate-y-0 lg:hover:-translate-y-2 dark:bg-gray-900 dark:hover:bg-gray-900/50"
								to={crosswordPath(crossword)}
							>
								<div className="inline-flex rounded-lg border border-gray-200 bg-white p-3 text-gray-700 shadow-sm dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200">
									<CrosswordsIcon className="h-5 w-5" />
								</div>
								<div className="flex flex-col gap-1">
									<h2 className={SECTION_HEADING_CLASS}>{crossword.title}</h2>
									<p className="text-sm text-gray-600 dark:text-gray-400">
										{crossword.description}
									</p>
								</div>
							</Link>
						</li>
					))}
				</ul>
			</div>
		</SitePage>
	);
}
