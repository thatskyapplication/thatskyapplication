import { clsx } from "clsx";
import { type Ref, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, redirect, useLocation } from "react-router";
import {
	clampPlainDate,
	epochSeconds,
	formatEmojiURL,
	parsePlainDate,
	resolveShardEruptionMaximumDate,
	type ShardEruptionData,
	shardEruption,
	shardEruptionContainer,
	SHARD_ERUPTION_START_DATE,
	skyNow,
	TIME_ZONE,
	WEBSITE_URL,
} from "@thatskyapplication/utility";
import { DatePicker } from "~/components/DatePicker";
import { InfographicPreview, type SelectedInfographic } from "~/components/InfographicPreview";
import { SitePage } from "~/components/PageLayout";
import Pagination from "~/components/Pagination.js";
import { ShardEruptionScheduleChangeBanner } from "~/components/ShardEruptionScheduleChangeBanner";
import { ShardEruptionTimestamps } from "~/components/ShardEruptionTimestamps.js";
import { ShardRewardIcon } from "~/components/ShardRewardIcon.js";
import { SkeletonText } from "~/components/SkeletonText.js";
import { useCurrentTimestamp, useSkyDailyResetRevalidator } from "~/hooks/use-current-timestamp.js";
import { getInstance, getLocale } from "~/middleware/i18next.js";
import { SHARD_ERUPTION_DESCRIPTION, WEBSITE_COLOUR, WEBSITE_ICON_URL } from "~/utility/constants";
import { EMOJIS, MISCELLANEOUS_EMOJIS } from "~/utility/emojis.js";
import { hexColour } from "~/utility/functions.js";
import { firstDayOfWeek } from "~/utility/locale.js";
import { isShardEruptionScheduleChangeDismissed } from "~/utility/shard-eruption-schedule-change.server";
import { DATE_NAVIGATION_CLASS } from "~/utility/styles.js";
import { shardEruptionTimestampLabels } from "~/utility/time.js";
import { getTimePreferences } from "~/utility/time.server";
import type { Route } from "./+types/shard-eruptions.js";

type ShardEruptionCardProps = {
	selected: boolean;
	shard:
		| (Omit<ShardEruptionData, "timestamps"> & {
				timestamps: {
					start: { unix: number; format: string };
					end: { unix: number; format: string };
					weekday: string | null;
				}[];
		  })
		| null;
	timeZoneEstimated: boolean;
	todayFormat: string;
	currentUnix: number;
	onPreview: (imageURL: string, acknowledgement: string | null) => void;
	ref: Ref<HTMLDivElement>;
};

export const meta = ({ loaderData, location }: Route.MetaArgs) => {
	const url = String(new URL(location.pathname, WEBSITE_URL));
	const { title } = loaderData;

	return [
		{ charSet: "utf-8" },
		{ name: "viewport", content: "width=device-width, initial-scale=1" },
		{ name: "robots", content: "index, follow" },
		{ title },
		{ name: "description", content: SHARD_ERUPTION_DESCRIPTION },
		{ name: "theme-color", content: hexColour(WEBSITE_COLOUR) },
		{ property: "og:title", content: title },
		{ property: "og:description", content: SHARD_ERUPTION_DESCRIPTION },
		{ property: "og:type", content: "website" },
		{ property: "og:site_name", content: "thatskyapplication" },
		{ property: "og:image", content: WEBSITE_ICON_URL },
		{ property: "og:url", content: url },
		{ name: "twitter:card", content: "summary" },
		{ name: "twitter:title", content: title },
		{ name: "twitter:description", content: SHARD_ERUPTION_DESCRIPTION },
		{ tagName: "link", rel: "canonical", href: url },
	];
};

export const loader = ({ request, context, url }: Route.LoaderArgs) => {
	const pageParameter = url.searchParams.get("page");
	const dateParameter = url.searchParams.get("date");
	const todayParameter = url.searchParams.get("today");
	const now = skyNow();
	const today = now.startOfDay();
	const startDate = SHARD_ERUPTION_START_DATE.toPlainDate();
	const maximumDate = resolveShardEruptionMaximumDate(today.toPlainDate());
	const startDaysOffset = startDate.since(today.toPlainDate()).days;
	const maximumDaysOffset = maximumDate.since(today.toPlainDate()).days;
	const minimumPage =
		startDaysOffset > 0 ? Math.floor((startDaysOffset - 1) / 30) : Math.floor(startDaysOffset / 30);
	const maximumPage = Math.floor((maximumDaysOffset - 1) / 30);
	const jumpingToPage = Boolean(pageParameter);
	let dateSelection: { date: Temporal.PlainDate; page: number } | null = null;
	let selectedDate: Temporal.PlainDate | null = null;
	let selectedPage: number | null = null;

	if (todayParameter !== "1" && dateParameter !== null) {
		const targetDate = parsePlainDate(dateParameter);

		if (targetDate === null) {
			url.searchParams.delete("date");
			throw redirect(`${url.pathname}${url.search}`);
		}

		const clampedDate = clampPlainDate(targetDate, startDate, maximumDate);

		if (!clampedDate.equals(targetDate)) {
			url.searchParams.set("date", clampedDate.toString());
			throw redirect(`${url.pathname}${url.search}`);
		}

		const daysOffset = targetDate.since(today.toPlainDate()).days;

		dateSelection = {
			date: targetDate,
			page: daysOffset > 0 ? Math.floor((daysOffset - 1) / 30) : Math.floor(daysOffset / 30),
		};
	}

	if (!jumpingToPage) {
		if (todayParameter === "1") {
			selectedDate = today.toPlainDate();
		} else if (dateSelection !== null) {
			selectedDate = dateSelection.date;
			selectedPage = dateSelection.page;
		}
	}

	const shards = [];
	const { locale, timeZone, timeZoneEstimated, hour12 } = getTimePreferences(request, context);
	let page = selectedPage ?? (pageParameter ? Number(pageParameter) : 0);

	if (!Number.isInteger(page)) {
		page = 0;
	}

	page = Math.max(minimumPage, Math.min(maximumPage, page));

	const amount = page === 0 ? 31 : 30;
	const pageStartIndex = page * amount + (page <= 0 ? 0 : 1);
	const startIndex = Math.max(pageStartIndex, startDaysOffset);
	const endIndex = Math.min(pageStartIndex + amount, maximumDaysOffset + 1);

	for (let index = startIndex; index < endIndex; index++) {
		const date = today.add({ days: index });
		const shard = shardEruption(date);

		const todayFormat = new Intl.DateTimeFormat(locale, {
			timeZone: TIME_ZONE,
			dateStyle: "full",
		}).format(date.epochMilliseconds);

		shards.push({
			date: date.toPlainDate().toString(),
			shard: shard
				? {
						...shard,
						timestamps: shardEruptionTimestampLabels(shard.timestamps, {
							locale,
							timeZone,
							hour12,
						}),
					}
				: null,
			todayFormat,
		});
	}

	const t = getInstance(context).getFixedT(getLocale(context));
	const previewURL = new URL(url.pathname, WEBSITE_URL);

	if (selectedDate !== null && todayParameter !== "1") {
		previewURL.searchParams.set("date", selectedDate.toString());
	}

	return {
		anchorDate: (selectedDate ?? today.add({ days: startIndex }).toPlainDate()).toString(),
		currentUnix: epochSeconds(now),
		discordComponentEmbed: shardEruptionContainer(
			{
				date: selectedDate?.toZonedDateTime(TIME_ZONE) ?? now,
				emojis: EMOJIS,
				link: previewURL.href,
				locale,
				now,
				t,
			},
			{ bold: false },
		),
		locale,
		maximumDate: maximumDate.toString(),
		maximumPage,
		minimumDate: startDate.toString(),
		minimumPage,
		page,
		scheduleChangeDismissed: isShardEruptionScheduleChangeDismissed(request),
		selectedDate: selectedDate?.toString() ?? null,
		shards,
		timeZoneEstimated,
		title: t("shard-eruption.name-plural", { ns: "features" }),
		todayDate: today.toPlainDate().toString(),
		weekStartsOn: firstDayOfWeek(locale),
	};
};

function ShardEruptionCard({
	selected,
	shard,
	timeZoneEstimated,
	todayFormat,
	currentUnix,
	onPreview,
	ref,
}: ShardEruptionCardProps) {
	const { t } = useTranslation();
	const realmArea = shard
		? t("shard-eruption.realm-area", {
				ns: "features",
				realm: shard.realm,
				area: shard.area,
			})
		: null;

	return (
		<div
			aria-current={selected ? "date" : undefined}
			className={clsx(
				"flex min-h-48 w-full max-w-sm flex-col items-center rounded-lg border p-6 text-center shadow-sm",
				shard?.strong
					? "border-red-400 bg-red-300 hover:bg-red-300/70 dark:border-red-900 dark:bg-red-950/50 dark:hover:bg-red-950/40"
					: "border-gray-200 bg-gray-100 hover:bg-gray-100/50 dark:border-gray-700 dark:bg-gray-900 dark:hover:bg-gray-900/50",
				selected &&
					"relative z-10 ring-2 ring-blue-500 ring-offset-2 [--shard-eruption-pulse:var(--color-blue-500)] focus:outline-hidden dark:ring-blue-300 dark:ring-offset-gray-950 dark:[--shard-eruption-pulse:var(--color-blue-300)]",
			)}
			ref={ref}
			tabIndex={selected ? -1 : undefined}
		>
			<div className="flex flex-row items-center justify-center">
				{shard && (
					<div
						aria-label={`${shard.strong ? "Strong" : "Regular"} shard eruption icon.`}
						className="discord-emoji mr-1 h-5 w-5"
						role="img"
						style={{
							backgroundImage: `url(${formatEmojiURL(shard.strong ? MISCELLANEOUS_EMOJIS.ShardStrong.id : MISCELLANEOUS_EMOJIS.ShardRegular.id)})`,
						}}
					/>
				)}
				<h2 className="text-lg font-semibold">
					{timeZoneEstimated ? <SkeletonText>{todayFormat}</SkeletonText> : todayFormat}
				</h2>
			</div>
			{shard ? (
				<>
					<button
						className="regular-link inline-flex items-center text-sm"
						onClick={() => onPreview(shard.infographic.url, shard.infographic.acknowledgement)}
						type="button"
					>
						{realmArea}
					</button>
					<div className="inline-flex items-center">
						<span className="text-sm">{shard.reward}</span>
						<ShardRewardIcon className="ml-1" strong={shard.strong} />
						{shard.memory !== null && (
							<>
								<span className="mx-1 text-sm">|</span>
								<span className="text-sm">
									{t(`shard-memories.${shard.memory}`, { ns: "general" })}
								</span>
							</>
						)}
					</div>
					<ShardEruptionTimestamps
						currentUnix={currentUnix}
						timeZoneEstimated={timeZoneEstimated}
						timestamps={shard.timestamps}
						variant="shard-eruption"
					/>
				</>
			) : (
				<p className="my-4 pt-6">{t("none", { ns: "general" })}</p>
			)}
		</div>
	);
}

export default function ShardEruption({ loaderData }: Route.ComponentProps) {
	const {
		anchorDate,
		currentUnix: initialUnix,
		locale,
		maximumDate,
		maximumPage,
		minimumDate,
		minimumPage,
		page,
		scheduleChangeDismissed,
		selectedDate,
		shards,
		timeZoneEstimated,
		todayDate,
		weekStartsOn,
	} = loaderData;
	const { t } = useTranslation();
	const { key: locationKey } = useLocation();
	const [selectedInfographic, setSelectedInfographic] = useState<SelectedInfographic | null>(null);
	const selectedCardRef = useRef<HTMLDivElement>(null);
	const initialTimestamp = initialUnix * 1000;
	const currentTimestamp = useCurrentTimestamp(initialTimestamp);
	useSkyDailyResetRevalidator(currentTimestamp, initialTimestamp);
	const currentUnix = Math.floor(currentTimestamp / 1000);

	useEffect(() => {
		const card = selectedCardRef.current;

		if (card === null) {
			return;
		}

		const { bottom, top } = card.getBoundingClientRect();

		const obscuredHeight =
			Number.parseFloat(
				getComputedStyle(document.documentElement).getPropertyValue("--site-top-bar-height"),
			) || 0;

		if (top < obscuredHeight || bottom > window.innerHeight) {
			card.scrollIntoView({ block: "center" });
		}

		card.focus({ preventScroll: true });

		const animation = card.animate(
			[
				{ outline: "2px solid var(--shard-eruption-pulse)", outlineOffset: "6px" },
				{ outline: "2px solid transparent", outlineOffset: "6px" },
			],
			{ duration: 450, easing: "ease-out", iterations: 2 },
		);

		return () => animation.cancel();
	}, [locationKey]);

	const shardCards = shards.map((shard) => (
		<ShardEruptionCard
			currentUnix={currentUnix}
			key={shard.date}
			onPreview={(imageURL, acknowledgement) =>
				setSelectedInfographic({ acknowledgement, imageURL })
			}
			ref={shard.date === selectedDate ? selectedCardRef : null}
			selected={shard.date === selectedDate}
			shard={shard.shard}
			timeZoneEstimated={timeZoneEstimated}
			todayFormat={shard.todayFormat}
		/>
	));

	const [firstShard, ...restShards] = shardCards;

	return (
		<SitePage>
			<div className="flex flex-col items-center justify-center">
				<ShardEruptionScheduleChangeBanner
					className="mb-4 w-full max-w-2xl"
					initialDismissed={scheduleChangeDismissed}
				/>
				<div className="mb-4 flex w-full justify-center gap-2">
					<Link className={DATE_NAVIGATION_CLASS} to="?today=1">
						{t("today", { ns: "general" })}
					</Link>
					<DatePicker
						anchorDate={anchorDate}
						className={DATE_NAVIGATION_CLASS}
						getDateURL={(date) => (date === todayDate ? "?today=1" : `?date=${date}`)}
						label={t("jump-to-date", { ns: "general" })}
						locale={locale}
						maximumDate={maximumDate}
						minimumDate={minimumDate}
						todayDate={todayDate}
						weekStartsOn={weekStartsOn}
					/>
				</div>
				<div className="flex-wrap">
					{page === 0 ? (
						<>
							<div className="mb-2 flex w-full justify-center">{firstShard}</div>
							<div className="flex w-full max-w-full flex-wrap justify-center gap-2">
								{restShards}
							</div>
						</>
					) : (
						<div className="flex w-full max-w-full flex-wrap justify-center gap-2">
							{shardCards}
						</div>
					)}
					<Pagination
						currentPage={page}
						excludeSearchParameters={["date", "today"]}
						maximumPage={maximumPage}
						minimumPage={minimumPage}
					/>
				</div>
			</div>
			{selectedInfographic && (
				<InfographicPreview
					acknowledgement={selectedInfographic.acknowledgement}
					imageURL={selectedInfographic.imageURL}
					onClose={() => setSelectedInfographic(null)}
					title={t("infographic", { ns: "general" })}
				/>
			)}
		</SitePage>
	);
}
