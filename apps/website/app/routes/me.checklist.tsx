import { Popover } from "@base-ui/react/popover";
import { clsx } from "clsx";
import { useId } from "react";
import { useTranslation } from "react-i18next";
import { data, Link } from "react-router";
import {
	AreaName,
	CHECKLIST_HIDDEN_COLUMNS,
	type ChecklistHiddenColumn,
	ChecklistHiddenColumnToLocaleKey,
	type ChecklistSetData,
	checklistRefresh,
	checklistResetPayload,
	type Packet,
	ScheduleType,
	ScheduleTypeToLocaleKey,
	shardEruption,
	skyCurrentEventsWithEventTickets,
	skyCurrentSeason,
	skyNow,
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

const CHECKLIST_CARD_BASE_CLASS =
	"flex h-full w-full items-center gap-3 rounded-lg border p-3.5 transition-all duration-200" as const;
const CHECKLIST_INTERACTIVE_CARD_CLASS = clsx(
	CHECKLIST_CARD_BASE_CLASS,
	"cursor-pointer hover:shadow-md",
);
const CHECKLIST_INCOMPLETE_CARD_CLASS =
	"border-gray-200 bg-gray-100 hover:bg-gray-100/50 dark:border-gray-700 dark:bg-gray-900 dark:hover:bg-gray-900/50" as const;
const CHECKLIST_UNAVAILABLE_CARD_CLASS =
	"border-gray-300 bg-gray-100 dark:border-gray-700 dark:bg-gray-900" as const;
const CHECKLIST_LABEL_CLASS = "font-medium transition-colors" as const;
const CHECKLIST_COMPLETE_LABEL_CLASS = "text-green-800 line-through dark:text-green-200" as const;
const CHECKLIST_INCOMPLETE_LABEL_CLASS = "text-gray-900 dark:text-gray-100" as const;
const CHECKLIST_UNAVAILABLE_LABEL_CLASS = "text-gray-400 dark:text-gray-600" as const;
const CHECKLIST_SETTINGS_TRIGGER_CLASS =
	"inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-700 transition-colors hover:bg-gray-100 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200 dark:hover:bg-gray-800" as const;

export const loader = async ({ request, context, url }: Route.LoaderArgs) => {
	const preferences = getTimePreferences(request, context);
	const { discordUser } = requireDiscordAuthentication({ context, request, url });

	let checklistPacket = await database
		.selectFrom("checklist")
		.selectAll()
		.where("user_id", "=", discordUser.id)
		.executeTakeFirst();

	if (checklistPacket) {
		const updatedChecklistPacket = await checklistRefresh(database, checklistPacket);

		if (updatedChecklistPacket) {
			checklistPacket = updatedChecklistPacket;
		}
	}

	const now = skyNow();
	const initialTimestamp = now.epochMilliseconds;
	const shard = shardEruption(now);
	const season = skyCurrentSeason(now);

	const eventsWithEventTickets = skyCurrentEventsWithEventTickets(now).size;

	return {
		checklistPacket,
		discordUser,
		initialTimestamp,
		shard,
		season,
		...preferences,
		initialClockTimes: formatClockTimes(initialTimestamp, preferences),
		eventsWithEventTickets,
		isDoubleSeasonalLight: season?.isDuringDoubleSeasonalLightEvent(now) ?? false,
	};
};

export const action = async ({ context, request, url }: Route.ActionArgs) => {
	const { discordUser } = requireDiscordAuthentication({ context, request, url });
	const formData = await request.formData();
	const dailyQuests = formData.get("daily_quests");
	const seasonalCandles = formData.get("seasonal_candles");
	const eyeOfEden = formData.get("eye_of_eden");
	const shardEruptions = formData.get("shard_eruptions");
	const dyeWorkshop = formData.get("dye_workshop");
	const nestingWorkshop = formData.get("nesting_workshop");
	const lightmending = formData.get("lightmending");
	const doNotDisturbBlessing = formData.get("do_not_disturb");
	const aviaryVillageCafeBun = formData.get("aviary_village_cafe_bun");
	const eventTickets = formData.get("event_tickets");
	const now = new Date();

	await database.transaction().execute(async (transaction) => {
		await transaction
			.insertInto("checklist")
			.values({ user_id: discordUser.id, last_updated_at: now })
			.onConflict((oc) => oc.column("user_id").doNothing())
			.execute();

		const checklistPacket = await transaction
			.selectFrom("checklist")
			.selectAll()
			.where("user_id", "=", discordUser.id)
			.forUpdate()
			.executeTakeFirstOrThrow();

		const payload: ChecklistSetData = checklistResetPayload(checklistPacket.last_updated_at, now);

		if (dailyQuests !== null) {
			payload.daily_quests = dailyQuests === "0";
		}

		if (seasonalCandles !== null) {
			payload.seasonal_candles = seasonalCandles === "0";
		}

		if (eyeOfEden !== null) {
			payload.eye_of_eden = eyeOfEden === "0";
		}

		if (shardEruptions !== null) {
			payload.shard_eruptions = shardEruptions === "0";
		}

		if (dyeWorkshop !== null) {
			payload.dye_workshop = dyeWorkshop === "0";
		}

		if (nestingWorkshop !== null) {
			payload.nesting_workshop = nestingWorkshop === "0";
		}

		if (lightmending !== null) {
			payload.lightmending = lightmending === "0";
		}

		if (doNotDisturbBlessing !== null) {
			payload.do_not_disturb = doNotDisturbBlessing === "0";
		}

		if (aviaryVillageCafeBun !== null) {
			payload.aviary_village_cafe_bun = aviaryVillageCafeBun === "0";
		}

		if (eventTickets !== null) {
			payload.event_tickets = eventTickets === "0";
		}

		for (const column of CHECKLIST_HIDDEN_COLUMNS) {
			const hidden = formData.get(column);

			if (hidden !== null) {
				payload[column] = hidden === "0";
			}
		}

		await transaction
			.updateTable("checklist")
			.set(payload)
			.where("user_id", "=", discordUser.id)
			.execute();
	});

	return;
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
	column,
	hidden,
}: {
	column: ChecklistHiddenColumn;
	hidden: boolean;
}) {
	const { t } = useTranslation();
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
				{t(ChecklistHiddenColumnToLocaleKey[column])}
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
						{CHECKLIST_HIDDEN_COLUMNS.map((column) => (
							<ChecklistVisibilitySetting
								column={column}
								hidden={checklistPacket?.[column] ?? false}
								key={column}
							/>
						))}
					</Popover.Popup>
				</Popover.Positioner>
			</Popover.Portal>
		</Popover.Root>
	);
}

export default function Checklist({ loaderData }: Route.ComponentProps) {
	const {
		checklistPacket,
		discordUser,
		initialTimestamp,
		locale,
		shard,
		season,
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

	const [dailyQuestsFetcher, dailyQuestsComplete] = useChecklistToggle(
		"daily_quests",
		checklistPacket?.daily_quests ?? false,
	);
	const [seasonalCandlesFetcher, seasonalCandlesComplete] = useChecklistToggle(
		"seasonal_candles",
		checklistPacket?.seasonal_candles ?? false,
	);
	const [eyeOfEdenFetcher, eyeOfEdenComplete] = useChecklistToggle(
		"eye_of_eden",
		checklistPacket?.eye_of_eden ?? false,
	);
	const [shardEruptionsFetcher, shardEruptionsComplete] = useChecklistToggle(
		"shard_eruptions",
		checklistPacket?.shard_eruptions ?? false,
	);
	const [dyeWorkshopFetcher, dyeWorkshopComplete] = useChecklistToggle(
		"dye_workshop",
		checklistPacket?.dye_workshop ?? false,
	);
	const [nestingWorkshopFetcher, nestingWorkshopComplete] = useChecklistToggle(
		"nesting_workshop",
		checklistPacket?.nesting_workshop ?? false,
	);
	const [lightmendingFetcher, lightmendingComplete] = useChecklistToggle(
		"lightmending",
		checklistPacket?.lightmending ?? false,
	);
	const [doNotDisturbBlessingFetcher, doNotDisturbBlessingComplete] = useChecklistToggle(
		"do_not_disturb",
		checklistPacket?.do_not_disturb ?? false,
	);
	const [aviaryVillageCafeBunFetcher, aviaryVillageCafeBunComplete] = useChecklistToggle(
		"aviary_village_cafe_bun",
		checklistPacket?.aviary_village_cafe_bun ?? false,
	);
	const [eventTicketsFetcher, eventTicketsComplete] = useChecklistToggle(
		"event_tickets",
		checklistPacket?.event_tickets ?? false,
	);
	const shardUnavailable = shard === null;
	const dailyQuestsVisible = !checklistPacket?.daily_quests_hidden;
	const seasonalCandlesVisible = season !== null && !checklistPacket?.seasonal_candles_hidden;
	const eyeOfEdenVisible = !checklistPacket?.eye_of_eden_hidden;
	const shardEruptionsVisible = !checklistPacket?.shard_eruptions_hidden;
	const dyeWorkshopVisible = !checklistPacket?.dye_workshop_hidden;
	const nestingWorkshopVisible = !checklistPacket?.nesting_workshop_hidden;
	const lightmendingVisible = !checklistPacket?.lightmending_hidden;
	const doNotDisturbBlessingVisible = !checklistPacket?.do_not_disturb_hidden;
	const aviaryVillageCafeBunVisible = !checklistPacket?.aviary_village_cafe_bun_hidden;
	const eventTicketsVisible = eventsWithEventTickets > 0 && !checklistPacket?.event_tickets_hidden;

	const nothingVisible = !(
		dailyQuestsVisible ||
		seasonalCandlesVisible ||
		eyeOfEdenVisible ||
		shardEruptionsVisible ||
		dyeWorkshopVisible ||
		nestingWorkshopVisible ||
		lightmendingVisible ||
		doNotDisturbBlessingVisible ||
		aviaryVillageCafeBunVisible ||
		eventTicketsVisible
	);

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

				{nothingVisible && (
					<p className="rounded-lg border border-gray-200 bg-gray-100 p-6 text-center font-medium text-gray-900 shadow-sm dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100">
						{t("checklist.nothing-to-do", { ns: "features" })}
					</p>
				)}

				<div className="flex flex-wrap items-stretch gap-4 *:flex *:w-full md:*:w-[calc(50%-0.5rem)] md:[&>*:nth-child(odd):last-child]:w-full">
					{dailyQuestsVisible && (
						<div>
							<dailyQuestsFetcher.Form className="flex h-full w-full" method="post">
								<input name="daily_quests" type="hidden" value={Number(dailyQuestsComplete)} />
								<button
									className={clsx(
										CHECKLIST_INTERACTIVE_CARD_CLASS,
										dailyQuestsComplete ? COMPLETE_CARD_CLASS : CHECKLIST_INCOMPLETE_CARD_CLASS,
									)}
									type="submit"
								>
									<div className="shrink-0">
										{dailyQuestsComplete ? (
											<CheckedIcon className="h-6 w-6 text-green-600 dark:text-green-400" />
										) : (
											<UncheckedIcon className="h-6 w-6 text-gray-400 dark:text-gray-500" />
										)}
									</div>
									<div className="min-w-0 flex-1 text-left">
										<div
											className={clsx(
												CHECKLIST_LABEL_CLASS,
												dailyQuestsComplete
													? CHECKLIST_COMPLETE_LABEL_CLASS
													: CHECKLIST_INCOMPLETE_LABEL_CLASS,
											)}
										>
											{t("daily-quests", { ns: "general" })}
										</div>
										<div className={NOTE_CLASS}>
											{dailyQuestsComplete
												? t("checklist.daily-quests-message-complete", { ns: "features" })
												: t("checklist.daily-quests-message-incomplete", { ns: "features" })}
										</div>
									</div>
									<Link
										className={VIEW_LINK_CLASS}
										onClick={(event) => event.stopPropagation()}
										to="/daily-guides"
									>
										{t("view", { ns: "general" })}
									</Link>
								</button>
							</dailyQuestsFetcher.Form>
						</div>
					)}

					{seasonalCandlesVisible && (
						<div>
							<seasonalCandlesFetcher.Form className="flex h-full w-full" method="post">
								<input
									name="seasonal_candles"
									type="hidden"
									value={Number(seasonalCandlesComplete)}
								/>
								<button
									className={clsx(
										CHECKLIST_INTERACTIVE_CARD_CLASS,
										seasonalCandlesComplete ? COMPLETE_CARD_CLASS : CHECKLIST_INCOMPLETE_CARD_CLASS,
									)}
									type="submit"
								>
									<div className="shrink-0">
										{seasonalCandlesComplete ? (
											<CheckedIcon className="h-6 w-6 text-green-600 dark:text-green-400" />
										) : (
											<UncheckedIcon className="h-6 w-6 text-gray-400 dark:text-gray-500" />
										)}
									</div>
									<div className="min-w-0 flex-1 text-left">
										<div
											className={clsx(
												CHECKLIST_LABEL_CLASS,
												seasonalCandlesComplete
													? CHECKLIST_COMPLETE_LABEL_CLASS
													: CHECKLIST_INCOMPLETE_LABEL_CLASS,
											)}
										>
											{t(isDoubleSeasonalLight ? "double-seasonal-candles" : "seasonal-candles", {
												ns: "general",
											})}
										</div>
										<div className={NOTE_CLASS}>
											{seasonalCandlesComplete
												? t("checklist.seasonal-candles-message-complete", { ns: "features" })
												: t("checklist.seasonal-candles-message-incomplete", { ns: "features" })}
										</div>
									</div>
								</button>
							</seasonalCandlesFetcher.Form>
						</div>
					)}

					{eyeOfEdenVisible && (
						<div>
							<eyeOfEdenFetcher.Form className="flex h-full w-full" method="post">
								<input name="eye_of_eden" type="hidden" value={Number(eyeOfEdenComplete)} />
								<button
									className={clsx(
										CHECKLIST_INTERACTIVE_CARD_CLASS,
										eyeOfEdenComplete ? COMPLETE_CARD_CLASS : CHECKLIST_INCOMPLETE_CARD_CLASS,
									)}
									type="submit"
								>
									<div className="shrink-0">
										{eyeOfEdenComplete ? (
											<CheckedIcon className="h-6 w-6 text-green-600 dark:text-green-400" />
										) : (
											<UncheckedIcon className="h-6 w-6 text-gray-400 dark:text-gray-500" />
										)}
									</div>
									<div className="min-w-0 flex-1 text-left">
										<div
											className={clsx(
												CHECKLIST_LABEL_CLASS,
												eyeOfEdenComplete
													? CHECKLIST_COMPLETE_LABEL_CLASS
													: CHECKLIST_INCOMPLETE_LABEL_CLASS,
											)}
										>
											{t(`areas.${AreaName.EyeOfEden}`, { ns: "general" })}
										</div>
										<div className={NOTE_CLASS}>
											{eyeOfEdenComplete
												? t("checklist.eye-of-eden-message-complete", { ns: "features" })
												: t("checklist.eye-of-eden-message-incomplete", { ns: "features" })}
										</div>
									</div>
								</button>
							</eyeOfEdenFetcher.Form>
						</div>
					)}

					{shardEruptionsVisible && (
						<div>
							<shardEruptionsFetcher.Form className="flex h-full w-full" method="post">
								<input
									name="shard_eruptions"
									type="hidden"
									value={Number(shardEruptionsComplete)}
								/>
								<div
									className={clsx(
										CHECKLIST_CARD_BASE_CLASS,
										shardUnavailable
											? CHECKLIST_UNAVAILABLE_CARD_CLASS
											: [
													"cursor-pointer hover:shadow-md",
													shardEruptionsComplete
														? COMPLETE_CARD_CLASS
														: CHECKLIST_INCOMPLETE_CARD_CLASS,
												],
									)}
								>
									<button
										className="flex min-w-0 flex-1 items-center gap-3 text-left"
										disabled={shardUnavailable}
										type="submit"
									>
										<div className="shrink-0">
											{shardEruptionsComplete ? (
												<CheckedIcon className="h-6 w-6 text-green-600 dark:text-green-400" />
											) : (
												<UncheckedIcon
													className={clsx(
														"h-6 w-6",
														shardUnavailable
															? "text-gray-300 dark:text-gray-600"
															: "text-gray-400 dark:text-gray-500",
													)}
												/>
											)}
										</div>
										<div className="min-w-0 flex-1 text-left">
											<div
												className={clsx(
													CHECKLIST_LABEL_CLASS,
													shardEruptionsComplete
														? CHECKLIST_COMPLETE_LABEL_CLASS
														: shardUnavailable
															? CHECKLIST_UNAVAILABLE_LABEL_CLASS
															: CHECKLIST_INCOMPLETE_LABEL_CLASS,
												)}
											>
												{t("shard-eruption.name-plural", { ns: "features" })}
											</div>
											<div
												className={clsx(
													"text-xs",
													shardUnavailable
														? CHECKLIST_UNAVAILABLE_LABEL_CLASS
														: "text-gray-500 dark:text-gray-400",
												)}
											>
												{shardEruptionsComplete
													? t("checklist.shard-eruptions-message-complete", {
															ns: "features",
														})
													: shard
														? t("checklist.shard-eruptions-message-incomplete", {
																ns: "features",
															})
														: t("checklist.shard-eruptions-message-none", {
																ns: "features",
															})}
											</div>
										</div>
									</button>
									<Link className={VIEW_LINK_CLASS} to="/shard-eruptions?today=1">
										{t("view", { ns: "general" })}
									</Link>
								</div>
							</shardEruptionsFetcher.Form>
						</div>
					)}

					{dyeWorkshopVisible && (
						<div>
							<dyeWorkshopFetcher.Form className="flex h-full w-full" method="post">
								<input name="dye_workshop" type="hidden" value={Number(dyeWorkshopComplete)} />
								<button
									className={clsx(
										CHECKLIST_INTERACTIVE_CARD_CLASS,
										dyeWorkshopComplete ? COMPLETE_CARD_CLASS : CHECKLIST_INCOMPLETE_CARD_CLASS,
									)}
									type="submit"
								>
									<div className="shrink-0">
										{dyeWorkshopComplete ? (
											<CheckedIcon className="h-6 w-6 text-green-600 dark:text-green-400" />
										) : (
											<UncheckedIcon className="h-6 w-6 text-gray-400 dark:text-gray-500" />
										)}
									</div>
									<div className="min-w-0 flex-1 text-left">
										<div
											className={clsx(
												CHECKLIST_LABEL_CLASS,
												dyeWorkshopComplete
													? CHECKLIST_COMPLETE_LABEL_CLASS
													: CHECKLIST_INCOMPLETE_LABEL_CLASS,
											)}
										>
											{t("dye-workshop", { ns: "general" })}
										</div>
										<div className={NOTE_CLASS}>
											{dyeWorkshopComplete
												? t("checklist.dye-workshop-message-complete", { ns: "features" })
												: t("checklist.dye-workshop-message-incomplete", { ns: "features" })}
										</div>
									</div>
								</button>
							</dyeWorkshopFetcher.Form>
						</div>
					)}

					{nestingWorkshopVisible && (
						<div>
							<nestingWorkshopFetcher.Form className="flex h-full w-full" method="post">
								<input
									name="nesting_workshop"
									type="hidden"
									value={Number(nestingWorkshopComplete)}
								/>
								<button
									className={clsx(
										CHECKLIST_INTERACTIVE_CARD_CLASS,
										nestingWorkshopComplete ? COMPLETE_CARD_CLASS : CHECKLIST_INCOMPLETE_CARD_CLASS,
									)}
									type="submit"
								>
									<div className="shrink-0">
										{nestingWorkshopComplete ? (
											<CheckedIcon className="h-6 w-6 text-green-600 dark:text-green-400" />
										) : (
											<UncheckedIcon className="h-6 w-6 text-gray-400 dark:text-gray-500" />
										)}
									</div>
									<div className="min-w-0 flex-1 text-left">
										<div
											className={clsx(
												CHECKLIST_LABEL_CLASS,
												nestingWorkshopComplete
													? CHECKLIST_COMPLETE_LABEL_CLASS
													: CHECKLIST_INCOMPLETE_LABEL_CLASS,
											)}
										>
											{t(ScheduleTypeToLocaleKey[ScheduleType.NestingWorkshop])}
										</div>
										<div className={NOTE_CLASS}>
											{nestingWorkshopComplete
												? t("checklist.nesting-workshop-message-complete", { ns: "features" })
												: t("checklist.nesting-workshop-message-incomplete", { ns: "features" })}
										</div>
									</div>
								</button>
							</nestingWorkshopFetcher.Form>
						</div>
					)}

					{lightmendingVisible && (
						<div>
							<lightmendingFetcher.Form className="flex h-full w-full" method="post">
								<input name="lightmending" type="hidden" value={Number(lightmendingComplete)} />
								<button
									className={clsx(
										CHECKLIST_INTERACTIVE_CARD_CLASS,
										lightmendingComplete ? COMPLETE_CARD_CLASS : CHECKLIST_INCOMPLETE_CARD_CLASS,
									)}
									type="submit"
								>
									<div className="shrink-0">
										{lightmendingComplete ? (
											<CheckedIcon className="h-6 w-6 text-green-600 dark:text-green-400" />
										) : (
											<UncheckedIcon className="h-6 w-6 text-gray-400 dark:text-gray-500" />
										)}
									</div>
									<div className="min-w-0 flex-1 text-left">
										<div
											className={clsx(
												CHECKLIST_LABEL_CLASS,
												lightmendingComplete
													? CHECKLIST_COMPLETE_LABEL_CLASS
													: CHECKLIST_INCOMPLETE_LABEL_CLASS,
											)}
										>
											{t("checklist.lightmending", { ns: "features" })}
										</div>
										<div className={NOTE_CLASS}>
											{lightmendingComplete
												? t("checklist.lightmending-message-complete", { ns: "features" })
												: t("checklist.lightmending-message-incomplete", { ns: "features" })}
										</div>
									</div>
									<ExternalLink
										className={clsx(VIEW_LINK_CLASS, "inline-flex items-center gap-1.5")}
										href={t("checklist.lightmending-wiki-button-url", { ns: "features" })}
										icon
										onClick={(event) => event.stopPropagation()}
									>
										{t("wiki", { ns: "general" })}
									</ExternalLink>
								</button>
							</lightmendingFetcher.Form>
						</div>
					)}

					{doNotDisturbBlessingVisible && (
						<div>
							<doNotDisturbBlessingFetcher.Form className="flex h-full w-full" method="post">
								<input
									name="do_not_disturb"
									type="hidden"
									value={Number(doNotDisturbBlessingComplete)}
								/>
								<button
									className={clsx(
										CHECKLIST_INTERACTIVE_CARD_CLASS,
										doNotDisturbBlessingComplete
											? COMPLETE_CARD_CLASS
											: CHECKLIST_INCOMPLETE_CARD_CLASS,
									)}
									type="submit"
								>
									<div className="shrink-0">
										{doNotDisturbBlessingComplete ? (
											<CheckedIcon className="h-6 w-6 text-green-600 dark:text-green-400" />
										) : (
											<UncheckedIcon className="h-6 w-6 text-gray-400 dark:text-gray-500" />
										)}
									</div>
									<div className="min-w-0 flex-1 text-left">
										<div
											className={clsx(
												CHECKLIST_LABEL_CLASS,
												doNotDisturbBlessingComplete
													? CHECKLIST_COMPLETE_LABEL_CLASS
													: CHECKLIST_INCOMPLETE_LABEL_CLASS,
											)}
										>
											{t("checklist.do-not-disturb-blessing", { ns: "features" })}
										</div>
										<div className={NOTE_CLASS}>
											{doNotDisturbBlessingComplete
												? t("checklist.do-not-disturb-blessing-message-complete", {
														ns: "features",
													})
												: t("checklist.do-not-disturb-blessing-message-incomplete", {
														ns: "features",
													})}
										</div>
									</div>
								</button>
							</doNotDisturbBlessingFetcher.Form>
						</div>
					)}

					{aviaryVillageCafeBunVisible && (
						<div>
							<aviaryVillageCafeBunFetcher.Form className="flex h-full w-full" method="post">
								<input
									name="aviary_village_cafe_bun"
									type="hidden"
									value={Number(aviaryVillageCafeBunComplete)}
								/>
								<button
									className={clsx(
										CHECKLIST_INTERACTIVE_CARD_CLASS,
										aviaryVillageCafeBunComplete
											? COMPLETE_CARD_CLASS
											: CHECKLIST_INCOMPLETE_CARD_CLASS,
									)}
									type="submit"
								>
									<div className="shrink-0">
										{aviaryVillageCafeBunComplete ? (
											<CheckedIcon className="h-6 w-6 text-green-600 dark:text-green-400" />
										) : (
											<UncheckedIcon className="h-6 w-6 text-gray-400 dark:text-gray-500" />
										)}
									</div>
									<div className="min-w-0 flex-1 text-left">
										<div
											className={clsx(
												CHECKLIST_LABEL_CLASS,
												aviaryVillageCafeBunComplete
													? CHECKLIST_COMPLETE_LABEL_CLASS
													: CHECKLIST_INCOMPLETE_LABEL_CLASS,
											)}
										>
											{t("checklist.aviary-village-cafe-bun", { ns: "features" })}
										</div>
										<div className={NOTE_CLASS}>
											{aviaryVillageCafeBunComplete
												? t("checklist.aviary-village-cafe-bun-message-complete", {
														ns: "features",
													})
												: t("checklist.aviary-village-cafe-bun-message-incomplete", {
														ns: "features",
													})}
										</div>
									</div>
								</button>
							</aviaryVillageCafeBunFetcher.Form>
						</div>
					)}

					{eventTicketsVisible && (
						<div>
							<eventTicketsFetcher.Form className="flex h-full w-full" method="post">
								<input name="event_tickets" type="hidden" value={Number(eventTicketsComplete)} />
								<button
									className={clsx(
										CHECKLIST_INTERACTIVE_CARD_CLASS,
										eventTicketsComplete ? COMPLETE_CARD_CLASS : CHECKLIST_INCOMPLETE_CARD_CLASS,
									)}
									type="submit"
								>
									<div className="shrink-0">
										{eventTicketsComplete ? (
											<CheckedIcon className="h-6 w-6 text-green-600 dark:text-green-400" />
										) : (
											<UncheckedIcon className="h-6 w-6 text-gray-400 dark:text-gray-500" />
										)}
									</div>
									<div className="min-w-0 flex-1 text-left">
										<div
											className={clsx(
												CHECKLIST_LABEL_CLASS,
												eventTicketsComplete
													? CHECKLIST_COMPLETE_LABEL_CLASS
													: CHECKLIST_INCOMPLETE_LABEL_CLASS,
											)}
										>
											{t("event-tickets", { ns: "general" })}
										</div>
										<div className={NOTE_CLASS}>
											{eventTicketsComplete
												? t("checklist.event-tickets-message-complete", { ns: "features" })
												: t(
														eventsWithEventTickets > 1
															? "checklist.event-tickets-message-incomplete-all-events"
															: "checklist.event-tickets-message-incomplete",
														{ ns: "features" },
													)}
										</div>
									</div>
								</button>
							</eventTicketsFetcher.Form>
						</div>
					)}
				</div>
			</div>
		</SitePage>
	);
}
