import { Telescope } from "lucide-react";
import { WEBSITE_URL } from "@thatskyapplication/utility";
import { CentredSitePage } from "~/components/PageLayout";
import { getInstance, getLocale } from "~/middleware/i18next.js";
import { WEBSITE_COLOUR, WEBSITE_ICON_URL } from "~/utility/constants.js";
import { hexColour } from "~/utility/functions.js";
import type { Route } from "./+types/surveys._index.js";

export const loader = ({ context }: Route.LoaderArgs) => {
	const translate = getInstance(context).getFixedT(getLocale(context));

	return {
		description: translate("surveys.area-description", { ns: "features" }),
		title: translate("surveys.area-title", { ns: "features" }),
	};
};

export const meta: Route.MetaFunction = ({ loaderData, location }) => {
	const url = String(new URL(location.pathname, WEBSITE_URL));

	return [
		{ charSet: "utf-8" },
		{ name: "viewport", content: "width=device-width, initial-scale=1" },
		{ name: "robots", content: "noindex, follow" },
		{ title: loaderData.title },
		{ name: "description", content: loaderData.description },
		{ name: "theme-color", content: hexColour(WEBSITE_COLOUR) },
		{ property: "og:title", content: loaderData.title },
		{ property: "og:description", content: loaderData.description },
		{ property: "og:type", content: "website" },
		{ property: "og:site_name", content: "thatskyapplication" },
		{ property: "og:image", content: WEBSITE_ICON_URL },
		{ property: "og:url", content: url },
		{ name: "twitter:card", content: "summary" },
		{ name: "twitter:title", content: loaderData.title },
		{ name: "twitter:description", content: loaderData.description },
		{ tagName: "link", rel: "canonical", href: url },
	];
};

export default function SurveysArea({ loaderData }: Route.ComponentProps) {
	const { description, title } = loaderData;

	return (
		<CentredSitePage>
			<div className="flex flex-col items-center gap-6 py-12 text-center">
				<h1 className="text-3xl font-bold text-balance sm:text-4xl lg:text-5xl">{title}</h1>
				<Telescope
					aria-hidden
					className="h-32 w-32 text-gray-400 dark:text-gray-500"
					strokeWidth={1.25}
				/>
				<p className="max-w-3xl text-lg text-balance text-gray-600 dark:text-gray-400">
					{description}
				</p>
			</div>
		</CentredSitePage>
	);
}
