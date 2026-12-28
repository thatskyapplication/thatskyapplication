import { Popover } from "@base-ui/react/popover";
import { clsx } from "clsx";
import { useId } from "react";
import { useTranslation } from "react-i18next";
import { data, Link } from "react-router";
import {
	CHECKLIST_ACTIVITIES,
	CHECKLIST_COLUMNS,
	type ChecklistActivity,
	type ChecklistChanges,
	type ChecklistHiddenColumn,
	checklistAvailability,
	checklistLocaleKeys,
	fetchAndRefreshChecklist,
	type Packet,
	skyNow,
	updateChecklist,
} from "@thatskyapplication/utility";
import { Breadcrumb } from "~/components/Breadcrumb";
import { ExternalLink } from "~/components/ExternalLink";
import {
	CheckedIcon,
	UncheckedIcon,
	EyeIcon,
	EyeOffIcon,
	SettingsIcon,
} from "~/components/InterfaceIcons.js";
import { SitePage } from "~/components/PageLayout";
import { SkeletonText } from "~/components/SkeletonText";
import { TimeTopBar } from "~/components/TimeTopBar";
import database from "~/database.server";
import { useChecklistToggle } from "~/hooks/use-checklist-toggle.js";
import { useCurrentTimestamp, useSkyDailyResetRevalidator } from "~/hooks/use-current-timestamp.js";
import { requireDiscordAuthentication } from "~/utility/functions.server.js";
import { COMPLETE_CARD_CLASS, NOTE_CLASS, VIEW_LINK_CLASS } from "~/utility/styles.js";
import { formatClockTimes } from "~/utility/time.js";
import { getTimePreferences } from "~/utility/time.server";
import type { Route } from "./+types/me.checklist.js";

const CHECKLIST_INCOMPLETE_CARD_CLASS =
	"border-gray-200 bg-gray-100 hover:bg-gray-100/50 dark:border-gray-700 dark:bg-gray-900 dark:hover:bg-gray-900/50" as const;
const CHECKLIST_UNAVAILABLE_CARD_CLASS =
	"border-gray-300 bg-gray-100 dark:border-gray-700 dark:bg-gray-900" as const;
const CHECKLIST_UNAVAILABLE_LABEL_CLASS = "text-gray-400 dark:text-gray-600" as const;
const CHECKLIST_SETTINGS_TRIGGER_CLASS =
	"inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-700 transition-colors hover:bg-gray-100 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200 dark:hover:bg-gray-800" as const;

export const loader = async ({ request, context, url }: Route.LoaderArgs) => {
	const preferences = getTimePreferences(request, context);
	const { discordUser } = requireDiscordAuthentication({ context, request, url });

	const checklistPacket = await fetchAndRefreshChecklist(database, discordUser.id);
	const now = skyNow();
	const initialTimestamp = now.epochMilliseconds;

	return {
		checklistPacket,
		discordUser,
		initialTimestamp,
		...checklistAvailability(checklistPacket, now),
		...preferences,
		initialClockTimes: formatClockTimes(initialTimestamp, preferences),
	};
};

export const action = async ({ context, request, url }: Route.ActionArgs) => {
	const { discordUser } = requireDiscordAuthentication({ context, request, url });
	const formData = await request.formData();
	const changes: ChecklistChanges = {};

	for (const column of CHECKLIST_COLUMNS) {
		const value = formData.get(column);

		if (value !== null) {
			changes[column] = value === "0";
		}
	}

	return updateChecklist(database, discordUser.id, changes);
};

export const clientAction = async ({ serverAction }: Route.ClientActionArgs) => {
	try {
		return await serverAction();
	} catch (error) {
		if (error instanceof Response) {
			throw error;
		}

		return data(null, { status: 500 });
	}
};

export function headers() {
	return { "Cache-Control": "no-store" };
}

function ChecklistVisibilitySetting({
	activity,
	hidden,
}: {
	activity: ChecklistActivity;
	hidden: boolean;
}) {
	const { t } = useTranslation();
	const column = `${activity}_hidden` as const;
	const [fetcher, optimisticHidden] = useChecklistToggle(column, hidden);
	const labelId = useId();

	return (
		<fetcher.Form className="flex items-center justify-between gap-3" method="post">
			<span
				className={clsx(
					"min-w-0 text-sm font-medium",
					optimisticHidden
						? "text-gray-400 dark:text-gray-500"
						: "text-gray-900 dark:text-gray-100",
				)}
				id={labelId}
			>
				{t(checklistLocaleKeys(activity).name)}
			</span>
			<input name={column} type="hidden" value={Number(optimisticHidden)} />
			<button
				aria-describedby={labelId}
				className={clsx(VIEW_LINK_CLASS, "inline-flex cursor-pointer items-center gap-1.5")}
				type="submit"
			>
				{optimisticHidden ? (
					<EyeIcon aria-hidden="true" className="h-4 w-4" />
				) : (
					<EyeOffIcon aria-hidden="true" className="h-4 w-4" />
				)}
				<span>{t(optimisticHidden ? "show" : "hide", { ns: "general" })}</span>
			</button>
		</fetcher.Form>
	);
}

function ChecklistSettings({
	checklistPacket,
}: {
	checklistPacket: Pick<Packet<"checklist">, ChecklistHiddenColumn> | undefined;
}) {
	const { t } = useTranslation();

	return (
		<Popover.Root>
			<Popover.Trigger
				aria-label={t("settings.name", { ns: "features" })}
				className={CHECKLIST_SETTINGS_TRIGGER_CLASS}
			>
				<SettingsIcon aria-hidden="true" className="h-4 w-4" />
			</Popover.Trigger>
			<Popover.Portal>
				<Popover.Positioner
					align="end"
					className="z-50"
					collisionPadding={8}
					side="bottom"
					sideOffset={6}
				>
					<Popover.Popup className="flex max-h-(--available-height) w-72 flex-col gap-3 overflow-y-auto rounded-xl border border-gray-200 bg-white p-3 shadow-xl dark:border-gray-700 dark:bg-gray-900">
						{CHECKLIST_ACTIVITIES.map((activity) => (
							<ChecklistVisibilitySetting
								activity={activity}
								hidden={checklistPacket?.[`${activity}_hidden`] ?? false}
								key={activity}
							/>
						))}
					</Popover.Popup>
				</Popover.Positioner>
			</Popover.Portal>
		</Popover.Root>
	);
}

function ChecklistCard({
	activity,
	complete,
	eventsWithEventTickets,
	isDoubleSeasonalLight,
	unavailable,
}: {
	activity: ChecklistActivity;
	complete: boolean;
	eventsWithEventTickets: number;
	isDoubleSeasonalLight: boolean;
	unavailable: boolean;
}) {
	const { t } = useTranslation();
	const [fetcher, optimisticComplete] = useChecklistToggle(activity, complete);
	const keys = checklistLocaleKeys(activity, eventsWithEventTickets);
	const name =
		activity === "seasonal_candles" && isDoubleSeasonalLight
			? "general:double-seasonal-candles"
			: keys.name;
	const message = optimisticComplete
		? keys.complete
		: unavailable
			? "checklist.shard-eruptions-message-none"
			: keys.incomplete;

	return (
		<fetcher.Form
			className={clsx(
				"relative items-stretch rounded-lg border transition-all duration-200",
				unavailable
					? CHECKLIST_UNAVAILABLE_CARD_CLASS
					: [
							"hover:shadow-md",
							optimisticComplete ? COMPLETE_CARD_CLASS : CHECKLIST_INCOMPLETE_CARD_CLASS,
						],
			)}
			method="post"
		>
			<input name={activity} type="hidden" value={Number(optimisticComplete)} />
			<button
				className="flex min-w-0 flex-1 items-center gap-3 p-3.5 text-left after:absolute after:-inset-px after:rounded-lg enabled:cursor-pointer"
				disabled={unavailable}
				type="submit"
			>
				{optimisticComplete ? (
					<CheckedIcon className="size-6 shrink-0 text-green-600 dark:text-green-400" />
				) : (
					<UncheckedIcon
						className={clsx(
							"size-6 shrink-0",
							unavailable ? "text-gray-300 dark:text-gray-600" : "text-gray-400 dark:text-gray-500",
						)}
					/>
				)}
				<span className="min-w-0 flex-1">
					<span
						className={clsx(
							"block font-medium transition-colors",
							optimisticComplete
								? "text-green-800 line-through dark:text-green-200"
								: unavailable
									? CHECKLIST_UNAVAILABLE_LABEL_CLASS
									: "text-gray-900 dark:text-gray-100",
						)}
					>
						{t(name)}
					</span>
					<span
						className={clsx(
							"block",
							unavailable ? ["text-xs", CHECKLIST_UNAVAILABLE_LABEL_CLASS] : NOTE_CLASS,
						)}
					>
						{t(message, { ns: "features" })}
					</span>
				</span>
			</button>
			{(activity === "daily_quests" || activity === "shard_eruptions") && (
				<Link
					className={clsx(VIEW_LINK_CLASS, "relative mr-3.5 self-center")}
					to={activity === "daily_quests" ? "/daily-guides" : "/shard-eruptions?today=1"}
				>
					{t("view", { ns: "general" })}
				</Link>
			)}
			{activity === "lightmending" && (
				<ExternalLink
					className={clsx(
						VIEW_LINK_CLASS,
						"relative mr-3.5 inline-flex items-center gap-1.5 self-center",
					)}
					href={t("checklist.lightmending-wiki-button-url", { ns: "features" })}
					icon
				>
					{t("wiki", { ns: "general" })}
				</ExternalLink>
			)}
		</fetcher.Form>
	);
}

export default function Checklist({ loaderData }: Route.ComponentProps) {
	const {
		checklistPacket,
		discordUser,
		initialTimestamp,
		locale,
		shard,
		visible,
		timeZone,
		timeZoneEstimated,
		hour12,
		initialClockTimes,
		eventsWithEventTickets,
		isDoubleSeasonalLight,
	} = loaderData;

	const { t } = useTranslation();
	const currentTimestamp = useCurrentTimestamp(initialTimestamp);
	useSkyDailyResetRevalidator(currentTimestamp, initialTimestamp);

	const { localTime, skyTime } =
		currentTimestamp === initialTimestamp
			? initialClockTimes
			: formatClockTimes(currentTimestamp, { locale, timeZone, hour12 });

	return (
		<SitePage>
			<div className="mx-auto flex w-full max-w-3xl flex-col gap-5">
				<Breadcrumb
					current={t("checklist.title", { ns: "features" })}
					trail={[{ label: t("my-area", { ns: "general" }), to: "/me" }]}
				/>

				<div>
					<div className="mb-1 flex items-center justify-between gap-4">
						<h1 className="text-4xl font-bold text-gray-900 dark:text-gray-100">
							{t("checklist.title", { ns: "features" })}
						</h1>
						<ChecklistSettings checklistPacket={checklistPacket} />
					</div>
					<p className="mt-4 text-base text-gray-600 dark:text-gray-400">
						{t("checklist.description", { ns: "features", user: discordUser.username })}
					</p>
				</div>

				<TimeTopBar
					localTime={timeZoneEstimated ? <SkeletonText>{localTime}</SkeletonText> : localTime}
					skyTime={skyTime}
				/>

				{visible.length === 0 && (
					<p className="rounded-lg border border-gray-200 bg-gray-100 p-6 text-center font-medium text-gray-900 shadow-sm dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100">
						{t("checklist.nothing-to-do", { ns: "features" })}
					</p>
				)}

				<div className="flex flex-wrap items-stretch gap-4 *:flex *:w-full md:*:w-[calc(50%-0.5rem)] md:[&>*:nth-child(odd):last-child]:w-full">
					{visible.map((activity) => (
						<ChecklistCard
							activity={activity}
							complete={checklistPacket?.[activity] ?? false}
							eventsWithEventTickets={eventsWithEventTickets}
							isDoubleSeasonalLight={isDoubleSeasonalLight}
							key={activity}
							unavailable={activity === "shard_eruptions" && shard === null}
						/>
					))}
				</div>
			</div>
		</SitePage>
	);
}
