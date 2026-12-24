import { clsx } from "clsx";
import { data, Form, Link, redirect } from "react-router";
import { ActionButton } from "~/components/ActionButton.js";
import { Breadcrumb } from "~/components/Breadcrumb";
import { PlusIcon } from "~/components/InterfaceIcons.js";
import { SitePage } from "~/components/PageLayout";
import { SurveyDates } from "~/components/surveys/SurveyDates.js";
import { SurveyStateBadge } from "~/components/surveys/SurveyStateBadge.js";
import { useIsSaving } from "~/hooks/use-is-saving.js";
import { requireAdminAccess } from "~/utility/functions.server.js";
import { PASSWORD_MANAGER_IGNORE_ATTRIBUTES } from "~/utility/password-manager.js";
import {
	FORM_ERROR_BANNER_CLASS,
	SECTION_CARD_CLASS,
	SECTION_HEADING_CLASS,
	textFieldClass,
} from "~/utility/styles.js";
import {
	createSurvey,
	fetchSurveySummaries,
	surveyDateLabels,
} from "~/utility/survey-administration.server.js";
import { SURVEY_MAXIMUM_TITLE_LENGTH, surveyState } from "~/utility/surveys.js";
import { dateTimeFormatter } from "~/utility/time.js";
import { getTimePreferences } from "~/utility/time.server.js";
import type { Route } from "./+types/admin.surveys.js";

export const loader = async ({ context, request, url }: Route.LoaderArgs) => {
	await requireAdminAccess({ context, request, url });
	const packets = await fetchSurveySummaries();
	const preferences = getTimePreferences(request, context);
	const dateTimeFormat = dateTimeFormatter(preferences);
	const now = new Date();

	return {
		surveys: packets.map((packet) => {
			const state = surveyState(packet.opened_at, packet.closed_at, now);
			const { closedLabel, openedLabel } = surveyDateLabels(packet, state, dateTimeFormat);

			return {
				bannerPaths: packet.banner_paths,
				closedLabel,
				id: packet.id,
				openedLabel,
				responses: Number(packet.responses),
				state,
				title: packet.title,
			};
		}),
		timeZoneEstimated: preferences.timeZoneEstimated,
	};
};

export const action = async ({ context, request, url }: Route.ActionArgs) => {
	await requireAdminAccess({ context, request, url });
	const formData = await request.formData();

	if (formData.get("intent") !== "create") {
		throw new Response(null, { status: 400 });
	}

	const rawTitle = formData.get("title");
	const title = typeof rawTitle === "string" ? rawTitle.trim() : "";

	if (!title) {
		return data({ error: "A title is required.", intent: "create", ok: false } as const, {
			status: 422,
		});
	}

	if (title.length > SURVEY_MAXIMUM_TITLE_LENGTH) {
		return data(
			{
				error: `The title can be up to ${SURVEY_MAXIMUM_TITLE_LENGTH} characters.`,
				intent: "create",
				ok: false,
			} as const,
			{ status: 422 },
		);
	}

	const surveyId = await createSurvey(title);
	return redirect(`/admin/surveys/${surveyId}`);
};

export default function AdminSurveys({ actionData, loaderData }: Route.ComponentProps) {
	const { surveys, timeZoneEstimated } = loaderData;
	const isCreating = useIsSaving();

	return (
		<SitePage>
			<div className="mx-auto flex w-full max-w-3xl flex-col gap-5">
				<Breadcrumb current="Surveys" trail={[{ label: "Admin", to: "/admin" }]} />

				<div>
					<h1 className="mb-1 text-4xl font-bold">Surveys</h1>
				</div>

				{surveys.length === 0 ? (
					<p className="text-sm text-gray-600 dark:text-gray-400">No surveys.</p>
				) : (
					<ul className="m-0 flex list-none flex-col gap-3 p-0 sm:grid sm:grid-cols-[repeat(3,auto)_minmax(0,1fr)]">
						{surveys.map((survey) => (
							<li
								className={clsx(
									SECTION_CARD_CLASS,
									"sm:col-span-full sm:grid sm:grid-cols-subgrid sm:items-center",
								)}
								key={survey.id}
							>
								<div className="flex flex-wrap items-center gap-x-3 gap-y-1 sm:col-span-full">
									<Link
										className="regular-link font-medium wrap-break-word"
										to={`/admin/surveys/${survey.id}`}
									>
										{survey.title}
									</Link>
									<SurveyStateBadge state={survey.state} />
								</div>
								<div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-gray-600 sm:contents dark:text-gray-400">
									<span className="sm:col-start-1">
										{survey.responses === 1 ? "1 response" : `${survey.responses} responses`}
									</span>
									<SurveyDates
										closedLabel={survey.closedLabel}
										openedLabel={survey.openedLabel}
										timeZoneEstimated={timeZoneEstimated}
									/>
									{survey.bannerPaths.length > 0 && (
										<span className="flex flex-wrap items-center gap-1 sm:col-start-4">
											<span>Banner on</span>
											{survey.bannerPaths.map((path) => (
												<code key={path}>{path}</code>
											))}
										</span>
									)}
								</div>
							</li>
						))}
					</ul>
				)}

				<div className="flex flex-col gap-3">
					<h2 className={SECTION_HEADING_CLASS}>Create a survey</h2>

					<Form className="flex flex-col gap-4" method="post">
						<input name="intent" type="hidden" value="create" />

						{actionData?.ok === false && (
							<div className={FORM_ERROR_BANNER_CLASS}>{actionData.error}</div>
						)}

						<div className={SECTION_CARD_CLASS}>
							<div className="flex flex-col gap-2">
								<label className="text-sm text-gray-600 dark:text-gray-400" htmlFor="title">
									Title
								</label>
								<input
									className={textFieldClass(false, "medium")}
									disabled={isCreating}
									id="title"
									maxLength={SURVEY_MAXIMUM_TITLE_LENGTH}
									name="title"
									required
									type="text"
									{...PASSWORD_MANAGER_IGNORE_ATTRIBUTES}
								/>
							</div>
						</div>

						<ActionButton
							className="sm:w-fit"
							disabled={isCreating}
							type="submit"
							variant="primary"
						>
							<PlusIcon className="h-4 w-4" />
							<span>{isCreating ? "Creating..." : "Create survey"}</span>
						</ActionButton>
					</Form>
				</div>
			</div>
		</SitePage>
	);
}
