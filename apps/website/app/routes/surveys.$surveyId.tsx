import { parseCookie, stringifySetCookie } from "cookie";
import { useTranslation } from "react-i18next";
import {
	data,
	isRouteErrorResponse,
	redirect,
	type ShouldRevalidateFunctionArgs,
	useLocation,
	useRouteLoaderData,
} from "react-router";
import { WEBSITE_URL } from "@thatskyapplication/utility";
import { InfoBox } from "~/components/InfoBox";
import { CheckedIcon } from "~/components/InterfaceIcons.js";
import { SitePage } from "~/components/PageLayout";
import { SurveyForm } from "~/components/surveys/SurveyForm";
import { SurveyNotFound } from "~/components/surveys/SurveyNotFound.js";
import { SurveySkyKidNamePrompt } from "~/components/surveys/SurveySkyKidNamePrompt.js";
import { PRODUCTION } from "~/config.server";
import { getRequestSession } from "~/middleware/session";
import type { loader as rootLoader } from "~/root";
import { WEBSITE_COLOUR, WEBSITE_ICON_URL } from "~/utility/constants.js";
import { hexColour } from "~/utility/functions.js";
import { PAGE_TITLE_CLASS, SUCCESS_BANNER_CLASS } from "~/utility/styles.js";
import {
	parseSurveyAnswers,
	SURVEY_ANONYMOUS_FIELD_NAME,
	SURVEY_COOKIE_MAX_AGE,
	SURVEY_QUESTIONS_FIELD_NAME,
	SURVEY_RESPONDED_COOKIE_VALUE,
	surveyCookieName,
	surveyQuestionIds,
	surveyState,
} from "~/utility/surveys.js";
import {
	fetchSurvey,
	hasNamedSurveyResponse,
	parseSurveyId,
	saveSurveyResponse,
} from "~/utility/surveys.server.js";
import type { Route } from "./+types/surveys.$surveyId.js";

async function requireVisibleSurvey(surveyIdParameter: string | undefined) {
	const surveyId = parseSurveyId(surveyIdParameter);
	const result = surveyId === null ? null : await fetchSurvey(surveyId);

	if (!result) {
		throw data(null, { status: 404 });
	}

	const state = surveyState(result.survey.opened_at, result.survey.closed_at, new Date());

	if (state === "draft") {
		throw data(null, { status: 404 });
	}

	return { ...result, state };
}

function hasRespondedCookie(request: Request, surveyId: number) {
	const cookies = parseCookie(request.headers.get("Cookie") ?? "");
	return cookies[surveyCookieName(surveyId)] === SURVEY_RESPONDED_COOKIE_VALUE;
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
	if (isRouteErrorResponse(error) && error.status === 404) {
		return <SurveyNotFound />;
	}

	throw error;
}

export const meta: Route.MetaFunction = ({ loaderData, location }) => {
	const url = String(new URL(location.pathname, WEBSITE_URL));
	const title = loaderData?.survey.title ?? "Survey";

	const tags: Route.MetaDescriptors = [
		{ charSet: "utf-8" },
		{ name: "viewport", content: "width=device-width, initial-scale=1" },
		{ name: "robots", content: "noindex, follow" },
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

export function headers() {
	return { "Cache-Control": "no-store" };
}

export async function loader({ context, params, request }: Route.LoaderArgs) {
	const { pages, state, survey } = await requireVisibleSurvey(params.surveyId);
	const user = getRequestSession(context).get("discord_user") ?? null;

	const responded =
		hasRespondedCookie(request, survey.id) ||
		(user !== null && (await hasNamedSurveyResponse(survey.id, user.id)));

	return {
		description: survey.description,
		heartReward: survey.heart_reward,
		pages: state === "open" && !responded ? pages : [],
		responded,
		state,
		survey: { id: survey.id, title: survey.title },
	};
}

export async function action({ context, params, request }: Route.ActionArgs) {
	const { pages, state, survey } = await requireVisibleSurvey(params.surveyId);
	const surveyPath = `/surveys/${survey.id}`;

	if (state === "closed" || hasRespondedCookie(request, survey.id)) {
		return redirect(surveyPath);
	}

	const formData = await request.formData();

	if (formData.get(SURVEY_QUESTIONS_FIELD_NAME) !== surveyQuestionIds(pages)) {
		return data({ changed: true, errors: null }, { status: 409 });
	}

	const { answers, errors } = parseSurveyAnswers(pages, formData);

	if (Object.keys(errors).length > 0) {
		return data({ changed: false, errors }, { status: 400 });
	}

	const user = getRequestSession(context).get("discord_user") ?? null;
	const anonymous = formData.get(SURVEY_ANONYMOUS_FIELD_NAME) === "true";
	await saveSurveyResponse(
		survey.id,
		user === null || anonymous ? null : user.id,
		answers,
		survey.heart_reward,
	);

	return redirect(surveyPath, {
		headers: {
			"Set-Cookie": stringifySetCookie({
				maxAge: SURVEY_COOKIE_MAX_AGE,
				name: surveyCookieName(survey.id),
				path: "/",
				sameSite: "lax",
				secure: PRODUCTION,
				value: SURVEY_RESPONDED_COOKIE_VALUE,
			}),
		},
	});
}

export default function Survey({ actionData, loaderData }: Route.ComponentProps) {
	const { t } = useTranslation();
	const location = useLocation();
	const rootData = useRouteLoaderData<typeof rootLoader>("root");
	const { description, heartReward, pages, responded, state, survey } = loaderData;
	const signedIn = Boolean(rootData?.user);

	return (
		<SitePage>
			<div className="mx-auto flex w-full max-w-2xl flex-col gap-6">
				<h1 className={PAGE_TITLE_CLASS}>{survey.title}</h1>
				{responded && (
					<p className={SUCCESS_BANNER_CLASS}>
						<CheckedIcon aria-hidden="true" className="h-4 w-4 shrink-0" />
						{t("surveys.responded", { ns: "features" })}
					</p>
				)}
				{responded && signedIn && !rootData?.skyProfileName && <SurveySkyKidNamePrompt />}
				{!responded && state === "closed" && (
					<InfoBox>{t("surveys.closed", { ns: "features" })}</InfoBox>
				)}
				{!responded && state === "open" && (
					<SurveyForm
						changed={actionData?.changed ?? false}
						description={description}
						errors={actionData?.errors ?? null}
						heartReward={heartReward}
						key={surveyQuestionIds(pages)}
						pages={pages}
						signInURL={signedIn ? null : `/login?returnTo=${encodeURIComponent(location.pathname)}`}
						userDisplayName={signedIn ? (rootData?.userDisplayName ?? null) : null}
					/>
				)}
			</div>
		</SitePage>
	);
}
