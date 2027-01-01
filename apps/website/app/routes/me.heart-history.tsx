import type { Snowflake } from "@discordjs/core/http-only";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";
import {
	DELETED_USER_TEXT,
	DOUBLE_HEART_EVENTS,
	doublePeriodCountdown,
	formatEmojiURL,
	heartHistory,
	heartHistoryTotal,
	MAXIMUM_HEARTS_PER_DAY,
	skyToday,
	totalHearts,
} from "@thatskyapplication/utility";
import { Breadcrumb } from "~/components/Breadcrumb";
import { SitePage } from "~/components/PageLayout";
import Pagination from "~/components/Pagination";
import { SkeletonText } from "~/components/SkeletonText.js";
import { GiftedHeartIcon, ReceivedHeartIcon } from "~/components/SkyIcons.js";
import { Toggletip } from "~/components/Toggletip";
import { APPLICATION_ID } from "~/config.server.js";
import database from "~/database.server";
import { getInstance, getLocale } from "~/middleware/i18next.js";
import { APPLICATION_NAME } from "~/utility/constants.js";
import { MISCELLANEOUS_EMOJIS } from "~/utility/emojis.js";
import { parsePage } from "~/utility/functions.js";
import { requireDiscordAuthentication } from "~/utility/functions.server.js";
import { NOTE_CLASS } from "~/utility/styles.js";
import { dateTimeLabels } from "~/utility/time.js";
import { getTimePreferences } from "~/utility/time.server.js";
import type { Route } from "./+types/me.heart-history.js";

const HEART_HISTORY_MAXIMUM_DISPLAY_NUMBER = 30 as const;

const PLAIN_NAME_CLASS = "block truncate font-medium text-gray-900 dark:text-gray-100" as const;

export const loader = async ({ context, request, url }: Route.LoaderArgs) => {
	const { locale, timeZone, timeZoneEstimated, hour12 } = getTimePreferences(request, context);
	const { discordUser } = requireDiscordAuthentication({ context, request, url });
	const userId = discordUser.id;
	const requestedPage = parsePage(url.searchParams);
	const today = skyToday();

	const [gifted, received, totalRows, giftedToday] = await Promise.all([
		totalHearts(database, "user_id", userId),
		totalHearts(database, "giftee_id", userId),
		heartHistoryTotal(database, userId),
		database
			.selectFrom("hearts")
			.select((eb) => eb.fn.countAll<string>().as("giftedToday"))
			.where("user_id", "=", userId)
			.where("timestamp", ">=", new Date(today.toInstant().epochMilliseconds))
			.executeTakeFirst()
			.then((result) => Number(result?.giftedToday ?? 0)),
	]);

	const maximumPage = Math.max(Math.ceil(totalRows / HEART_HISTORY_MAXIMUM_DISPLAY_NUMBER), 1);
	const currentPage = Math.min(requestedPage, maximumPage);
	const offset = (currentPage - 1) * HEART_HISTORY_MAXIMUM_DISPLAY_NUMBER;

	const t = getInstance(context).getFixedT(getLocale(context));

	const doubleHearts = DOUBLE_HEART_EVENTS.filter(
		({ end }) => Temporal.ZonedDateTime.compare(end, today) > 0,
	).map((period) => ({
		label: doublePeriodCountdown("double-hearts", period, today, { locale, t }),
		start: period.start.epochMilliseconds,
	}));

	const heartPackets = await heartHistory(
		database,
		userId,
		HEART_HISTORY_MAXIMUM_DISPLAY_NUMBER,
		offset,
	);

	return {
		applicationId: APPLICATION_ID,
		currentPage,
		dateTimeLabels: dateTimeLabels(
			heartPackets.map((heartPacket) => heartPacket.timestamp.getTime()),
			{ locale, timeZone, hour12 },
		),
		doubleHearts,
		gifted,
		heartPackets,
		maximumPage,
		received,
		remainingToday: Math.max(MAXIMUM_HEARTS_PER_DAY - giftedToday, 0),
		timeZoneEstimated,
		userId,
	};
};

function ProfileName({
	applicationId,
	profileName,
	userId,
}: {
	applicationId: Snowflake;
	profileName: string | null;
	userId: Snowflake | null;
}) {
	if (!userId) {
		return <span className={PLAIN_NAME_CLASS}>{DELETED_USER_TEXT}</span>;
	}

	if (userId === applicationId) {
		return <span className={PLAIN_NAME_CLASS}>{APPLICATION_NAME}</span>;
	}

	if (!profileName) {
		return <NoProfileUserId userId={userId} />;
	}

	return (
		<Link
			className="block truncate font-medium text-gray-900 underline decoration-gray-300 underline-offset-4 transition-colors hover:text-blue-700 hover:decoration-blue-400 dark:text-gray-100 dark:decoration-gray-600 dark:hover:text-blue-300"
			to={`/sky-profiles/${userId}`}
		>
			{profileName}
		</Link>
	);
}

function NoProfileUserId({ userId }: { userId: Snowflake }) {
	const { t } = useTranslation();
	const toggletip = t("sky-profile.no-sky-profile-sky-kid", {
		ns: "features",
	});

	return (
		<Toggletip content={toggletip}>
			<button
				className="block max-w-full truncate border-0 bg-transparent p-0 text-left font-medium text-gray-900 dark:text-gray-100"
				type="button"
			>
				{userId}
			</button>
		</Toggletip>
	);
}

export default function HeartHistory({ loaderData }: Route.ComponentProps) {
	const {
		applicationId,
		currentPage,
		dateTimeLabels,
		doubleHearts,
		gifted,
		heartPackets,
		maximumPage,
		received,
		remainingToday,
		timeZoneEstimated,
		userId,
	} = loaderData;
	const { i18n, t } = useTranslation();

	const heartEmojiURL = formatEmojiURL(MISCELLANEOUS_EMOJIS.Heart.id);

	return (
		<SitePage>
			<div className="mx-auto flex w-full max-w-3xl flex-col gap-5">
				<Breadcrumb
					current={t("heart.history-title", { ns: "features" })}
					trail={[{ label: t("my-area", { ns: "general" }), to: "/me" }]}
				/>

				<div>
					<h1 className="mb-1 text-4xl font-bold text-gray-900 dark:text-gray-100">
						{t("heart.history-title", { ns: "features" })}
					</h1>
					<p className="mt-4 text-base text-gray-600 dark:text-gray-400">
						Review the hearts you have gifted and received.
					</p>
				</div>

				<div className="flex flex-wrap justify-center gap-3">
					<div className="flex min-w-40 flex-col items-center px-4 py-2">
						<p className="text-sm text-gray-600 dark:text-gray-400">
							{t("heart.history-gifted", { ns: "features" })}
						</p>
						<p className="flex items-center gap-2 text-2xl font-semibold text-gray-900 dark:text-gray-100">
							<GiftedHeartIcon className="h-5 w-5 shrink-0 text-gray-700 dark:text-gray-200" />
							{gifted.toLocaleString(i18n.language)}
						</p>
					</div>

					<div className="flex min-w-40 flex-col items-center px-4 py-2">
						<p className="text-sm text-gray-600 dark:text-gray-400">
							{t("heart.history-received", { ns: "features" })}
						</p>
						<p className="flex items-center gap-2 text-2xl font-semibold text-gray-900 dark:text-gray-100">
							<ReceivedHeartIcon className="h-5 w-5 shrink-0 text-gray-700 dark:text-gray-200" />
							{received.toLocaleString(i18n.language)}
						</p>
					</div>

					<div className="flex min-w-40 flex-col items-center px-4 py-2">
						<p className="text-sm text-gray-600 dark:text-gray-400">Remaining today</p>
						<p className="flex items-center gap-2 text-2xl font-semibold text-gray-900 dark:text-gray-100">
							<span
								aria-hidden="true"
								className="discord-emoji h-5 w-5 shrink-0"
								role="img"
								style={{ backgroundImage: `url(${heartEmojiURL})` }}
							/>
							{remainingToday.toLocaleString(i18n.language)}
						</p>
					</div>
				</div>

				{doubleHearts.length > 0 && (
					<div className="flex flex-col items-center gap-1">
						{doubleHearts.map((doubleHeart) => (
							<p
								className="flex items-center justify-center gap-2 text-center text-sm text-gray-600 dark:text-gray-400"
								key={doubleHeart.start}
							>
								<span
									aria-hidden="true"
									className="discord-emoji inline-block h-4 w-4 shrink-0"
									role="img"
									style={{ backgroundImage: `url(${heartEmojiURL})` }}
								/>
								{doubleHeart.label}
							</p>
						))}
					</div>
				)}

				{heartPackets.length === 0 ? (
					<div className="rounded-lg border bg-gray-100 p-6 text-center shadow-sm dark:bg-gray-900">
						<div
							aria-hidden="true"
							className="discord-emoji mx-auto mb-3 h-8 w-8"
							role="img"
							style={{ backgroundImage: `url(${heartEmojiURL})` }}
						/>
						<p className="font-medium text-gray-900 dark:text-gray-100">
							No hearts have been gifted or received yet.
						</p>
					</div>
				) : (
					<div className="grid grid-cols-1 gap-3 md:grid-cols-3">
						{heartPackets.map((heartPacket) => {
							const gifted = heartPacket.user_id === userId;
							const relatedUserId = gifted ? heartPacket.giftee_id : heartPacket.user_id;
							const relatedProfileName = gifted ? heartPacket.giftee_name : heartPacket.user_name;
							const timestamp = heartPacket.timestamp.toISOString();
							const formatted = dateTimeLabels[heartPacket.timestamp.getTime()];

							return (
								<div
									className="flex min-w-0 items-center gap-2 rounded-lg border bg-gray-100 p-4 shadow-sm dark:bg-gray-900"
									key={`${timestamp}-${gifted ? "gifted" : "received"}-${relatedUserId ?? "deleted"}`}
								>
									{gifted ? (
										<GiftedHeartIcon className="h-5 w-5 shrink-0 text-gray-700 dark:text-gray-200" />
									) : (
										<ReceivedHeartIcon className="h-5 w-5 shrink-0 text-gray-700 dark:text-gray-200" />
									)}

									<div className="flex min-w-0 flex-1 flex-col justify-between gap-2 self-stretch">
										<div className="min-w-0">
											<p className="text-sm text-gray-700 dark:text-gray-300">
												{t(gifted ? "heart.history-gifted" : "heart.history-received", {
													ns: "features",
												})}{" "}
												{heartPacket.count.toLocaleString(i18n.language)}
												<span
													aria-label="Heart"
													className="discord-emoji mx-1 inline-block h-4 w-4 align-text-bottom"
													role="img"
													style={{ backgroundImage: `url(${heartEmojiURL})` }}
												/>
											</p>
											<p className="min-w-0 text-sm">
												<ProfileName
													applicationId={applicationId}
													profileName={relatedProfileName}
													userId={relatedUserId}
												/>
											</p>
										</div>
										<time className={NOTE_CLASS} dateTime={timestamp}>
											{timeZoneEstimated ? <SkeletonText>{formatted}</SkeletonText> : formatted}
										</time>
									</div>
								</div>
							);
						})}
					</div>
				)}

				{maximumPage > 1 && <Pagination currentPage={currentPage} maximumPage={maximumPage} />}
			</div>
		</SitePage>
	);
}
