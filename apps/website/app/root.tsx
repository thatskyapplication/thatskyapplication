import { Tooltip } from "@base-ui/react/tooltip";
import { type APIContainerComponent, Locale } from "@discordjs/core/http-only";
import "./tailwind.css";
import { captureException } from "@sentry/react-router";
import type { i18n as I18n, Resource, ResourceKey, ResourceLanguage } from "i18next";
import type React from "react";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import {
	isRouteErrorResponse,
	Links,
	Meta,
	Outlet,
	Scripts,
	ScrollRestoration,
	type ShouldRevalidateFunctionArgs,
	useMatches,
	useRevalidator,
	useRouteLoaderData,
} from "react-router";
import { CDN, skyDate, skyNow, WEBSITE_URL } from "@thatskyapplication/utility";
import ConditionalLayout from "~/components/ConditionalLayout";
import { ErrorPageButtons } from "~/components/ErrorPageButtons.js";
import { NavigationProgress } from "~/components/NavigationProgress";
import { CentredSitePage } from "~/components/PageLayout";
import { SurveyBanner } from "~/components/surveys/SurveyBanner";
import { CDN_URL } from "~/config.server";
import database from "~/database.server";
import { useFailureRecovery } from "~/hooks/use-failure-recovery.js";
import { getLocale, i18nextMiddleware } from "~/middleware/i18next";
import { getRequestSession, sessionMiddleware } from "~/middleware/session";
import {
	EXCLUDE_TOP_BAR_AND_FOOTER,
	LOCALE_RESOURCES_ELEMENT_ID,
	WEBSITE_COLOUR,
	WEBSITE_DESCRIPTION,
	WEBSITE_ICON_URL,
	WEBSITE_NAME,
} from "~/utility/constants";
import { cookieStoreSet } from "~/utility/cookie-store.client";
import { crosswordById, crosswordPath } from "~/utility/crosswords.js";
import { discordComponentEmbedPayload } from "~/utility/discord-component-embed";
import { hexColour } from "~/utility/functions.js";
import { SURVEY_BANNER_PATHS } from "~/utility/surveys.js";
import { fetchSurveyBanner } from "~/utility/surveys.server.js";
import {
	getBrowserTimeZone,
	TIME_ZONE_COOKIE_MAX_AGE,
	TIME_ZONE_COOKIE_NAME,
} from "~/utility/time-zone";
import { resolvePreferredTimeZone } from "~/utility/time-zone.server";
import { WORD_SEARCH_PATH, wordSearchAvailable } from "~/utility/word-search.js";
import type { Route } from "./+types/root.js";

export const middleware = [sessionMiddleware, i18nextMiddleware];

const cdn = new CDN(CDN_URL);

function localeResourceBundle(i18n: I18n, locale: string): ResourceLanguage {
	return {
		general: i18n.getResourceBundle(locale, "general") as ResourceKey,
		features: i18n.getResourceBundle(locale, "features") as ResourceKey,
	};
}

function serialiseLocaleResources(i18n: I18n, locale: string) {
	const resources: Resource = { [locale]: localeResourceBundle(i18n, locale) };

	if (locale !== Locale.EnglishGB) {
		resources[Locale.EnglishGB] = localeResourceBundle(i18n, Locale.EnglishGB);
	}

	return JSON.stringify(resources).replaceAll("<", String.raw`\u003c`);
}

async function persistBrowserTimeZone(browserTimeZone: string) {
	try {
		await cookieStoreSet({
			name: TIME_ZONE_COOKIE_NAME,
			value: browserTimeZone,
			maxAge: TIME_ZONE_COOKIE_MAX_AGE,
		});
	} catch (error) {
		captureException(error);
	}
}

export const meta: Route.MetaFunction = ({ location }) => [
	{ charSet: "utf-8" },
	{ name: "viewport", content: "width=device-width, initial-scale=1" },
	{ name: "robots", content: "index, follow" },
	{ title: WEBSITE_NAME },
	{ name: "description", content: WEBSITE_DESCRIPTION },
	{ name: "theme-color", content: hexColour(WEBSITE_COLOUR) },
	{ property: "og:title", content: WEBSITE_NAME },
	{ property: "og:description", content: WEBSITE_DESCRIPTION },
	{ property: "og:type", content: "website" },
	{ property: "og:site_name", content: WEBSITE_NAME },
	{ property: "og:image", content: WEBSITE_ICON_URL },
	{ property: "og:url", content: WEBSITE_URL },
	{ name: "twitter:card", content: "summary" },
	{ name: "twitter:title", content: WEBSITE_NAME },
	{ name: "twitter:description", content: WEBSITE_DESCRIPTION },
	{ tagName: "link", rel: "canonical", href: String(new URL(location.pathname, WEBSITE_URL)) },
];

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
	const { t } = useTranslation();
	useFailureRecovery(error);
	const status = isRouteErrorResponse(error) ? error.status : undefined;
	const title = t("pity-room", { ns: "general" });

	return (
		<CentredSitePage className="min-h-screen">
			<title>{title}</title>
			<div className="w-full max-w-2xl text-center">
				<div className="relative mx-auto w-full max-w-xl">
					<div className="pointer-events-none absolute inset-0 bg-radial from-sky-200/70 to-transparent to-65% dark:from-sky-400/10" />
					<div
						className="relative aspect-640/420 w-full bg-contain bg-center bg-no-repeat"
						style={{ backgroundImage: "url(/dark-crab-flipped.svg)" }}
					/>
				</div>
				<h1 className="mb-2 text-3xl font-bold text-balance sm:text-4xl lg:text-5xl">{title}</h1>
				{status !== undefined && (
					<div className="text-sm text-gray-500 dark:text-gray-400">{status}</div>
				)}
				<p className="my-4 text-lg text-pretty whitespace-pre-line text-gray-600 dark:text-gray-400">
					{t("error-description", { ns: "general" })}
				</p>
				<ErrorPageButtons className="mt-8" />
			</div>
		</CentredSitePage>
	);
}

export function Layout({ children }: { children: React.ReactNode }) {
	const { i18n } = useTranslation();
	const data = useRouteLoaderData<typeof loader>("root");
	const discordComponentEmbed = useMatches()
		.map(({ loaderData }) => loaderData)
		.findLast(
			(loaderData): loaderData is { discordComponentEmbed: APIContainerComponent | null } =>
				typeof loaderData === "object" &&
				loaderData !== null &&
				"discordComponentEmbed" in loaderData,
		)?.discordComponentEmbed;
	const locale = data?.locale ?? Locale.EnglishGB;

	const localeResources = serialiseLocaleResources(i18n, locale);

	return (
		<html data-locale={i18n.language} dir={i18n.dir(i18n.language)} lang={i18n.language}>
			<head>
				<Meta />
				<link href="/favicon-16x16.png" rel="icon" sizes="16x16" type="image/png" />
				<link href="/favicon-32x32.png" rel="icon" sizes="32x32" type="image/png" />
				<link href="/favicon.svg" rel="icon" sizes="any" type="image/svg+xml" />
				<link href="/apple-touch-icon.png" rel="apple-touch-icon" sizes="180x180" />
				<link color={hexColour(WEBSITE_COLOUR)} href="/safari-pinned-tab.svg" rel="mask-icon" />
				<link href="/site.webmanifest" rel="manifest" />
				{data?.cdnURL && <link href={data.cdnURL} rel="preconnect" />}
				<link href="https://cdn.discordapp.com" rel="preconnect" />
				<Links />
				{data?.bareLayout && <style>{"html,body{background-color:#04060f}"}</style>}
				{discordComponentEmbed && (
					<script id="discord:component-embed" type="application/json">
						{discordComponentEmbedPayload(discordComponentEmbed)}
					</script>
				)}
			</head>
			<body>
				{children}
				<script
					dangerouslySetInnerHTML={{ __html: localeResources }}
					id={LOCALE_RESOURCES_ELEMENT_ID}
					suppressHydrationWarning
					type="application/json"
				/>
				<NavigationProgress />
				<ScrollRestoration />
				<Scripts />
			</body>
		</html>
	);
}

export function shouldRevalidate({
	currentUrl,
	defaultShouldRevalidate,
	formMethod,
	nextUrl,
}: ShouldRevalidateFunctionArgs) {
	return formMethod !== undefined || currentUrl.pathname !== nextUrl.pathname
		? defaultShouldRevalidate
		: false;
}

export async function loader({ context, request, url }: Route.LoaderArgs) {
	const locale = getLocale(context);
	const { pathname } = url;
	const bareLayout = EXCLUDE_TOP_BAR_AND_FOOTER.includes(
		pathname as (typeof EXCLUDE_TOP_BAR_AND_FOOTER)[number],
	);
	const session = getRequestSession(context);
	const user = session.get("discord_user") ?? null;

	const [skyProfile, surveyBanner] = await Promise.all([
		user
			? database
					.selectFrom("sky_profiles")
					.select(["name", "icon"])
					.where("user_id", "=", user.id)
					.executeTakeFirst()
			: null,
		(SURVEY_BANNER_PATHS as readonly string[]).includes(pathname)
			? fetchSurveyBanner(pathname, request.headers.get("Cookie"), user?.id ?? null)
			: null,
	]);

	const skyProfileName = skyProfile?.name;
	const userDisplayName = user ? (skyProfileName ?? user.username) : null;
	const userIconURL =
		user && skyProfile?.icon ? cdn.skyProfileIconURL(user.id, skyProfile.icon) : null;

	const now = skyNow();
	const showWordSearch = wordSearchAvailable(now);
	const puzzlesBannerEnd = skyDate(2027, 1, 1).epochMilliseconds;
	const puzzlesBanner =
		showWordSearch && !surveyBanner && now.epochMilliseconds < puzzlesBannerEnd
			? {
					endsAt: puzzlesBannerEnd,
					crossword: crosswordPath(crosswordById(0)),
					wordSearch: WORD_SEARCH_PATH,
				}
			: null;

	return {
		bareLayout,
		cdnURL: CDN_URL,
		locale,
		puzzlesBanner,
		...resolvePreferredTimeZone(request),
		skyProfileName: skyProfileName ?? null,
		surveyBanner,
		user,
		userDisplayName,
		userIconURL,
		wordSearchAvailable: showWordSearch,
	};
}

export default function App({ loaderData }: Route.ComponentProps) {
	const { locale, surveyBanner, timeZone, timeZoneEstimated, user, userDisplayName, userIconURL } =
		loaderData;
	const { i18n } = useTranslation();
	const { revalidate } = useRevalidator();

	useEffect(() => {
		if (i18n.language !== locale) {
			void i18n.changeLanguage(locale);
		}
	}, [locale, i18n]);

	useEffect(() => {
		let knownTimeZone = timeZoneEstimated ? null : timeZone;

		function updateTimeZone() {
			const browserTimeZone = getBrowserTimeZone();

			if (!browserTimeZone || browserTimeZone === knownTimeZone) {
				return;
			}

			knownTimeZone = browserTimeZone;
			void persistBrowserTimeZone(browserTimeZone).then(revalidate);
		}

		updateTimeZone();
		document.addEventListener("visibilitychange", updateTimeZone);
		return () => document.removeEventListener("visibilitychange", updateTimeZone);
	}, [timeZone, timeZoneEstimated, revalidate]);

	return (
		<Tooltip.Provider>
			<ConditionalLayout user={user} userDisplayName={userDisplayName} userIconURL={userIconURL}>
				{surveyBanner && <SurveyBanner key={surveyBanner.id} survey={surveyBanner} />}
				<Outlet />
			</ConditionalLayout>
		</Tooltip.Provider>
	);
}
