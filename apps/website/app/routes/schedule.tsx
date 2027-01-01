import { clsx } from "clsx";
import { parseCookie } from "cookie";
import type { TFunction } from "i18next";
import { useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { data, type HeadersArgs, Link } from "react-router";
import { patchNoteVersion, upcomingPatchNote } from "@thatskyapplication/sky-links";
import {
	formatEmojiURL,
	daysUntil,
	nextScheduleOccurrences,
	returningSpiritsSchedule,
	upcomingMaintenancePeriods,
	SCHEDULES,
	type ScheduleOccurrence,
	ScheduleType,
	type ScheduleTypes,
	shardEruption,
	skyCurrentSeason,
	skyNow,
	skyNotEndedEvents,
	skyUpcomingSeason,
	TIME_ZONE,
	WEBSITE_URL,
	ScheduleTypeToLocaleKey,
} from "@thatskyapplication/utility";
import { ExternalLink } from "~/components/ExternalLink";
import { ExternalLinkList, type ExternalLinkListItem } from "~/components/ExternalLinkList";
import { ChevronDownIcon, WarningIcon, MailIcon } from "~/components/InterfaceIcons.js";
import { MaintenanceBanner } from "~/components/MaintenanceBanner.js";
import {
	type NestingWorkshopProp,
	NestingWorkshopProps,
} from "~/components/NestingWorkshopProps.js";
import { CentredSitePage } from "~/components/PageLayout";
import { DoneTodayBanner } from "~/components/schedule/DoneTodayBanner.js";
import { ScheduleFilters } from "~/components/schedule/ScheduleFilters.js";
import { ScheduleNotifications } from "~/components/schedule/ScheduleNotifications.js";
import { ScheduleWindows } from "~/components/schedule/ScheduleWindows.js";
import { SkeletonText } from "~/components/SkeletonText";
import { TimeTopBar } from "~/components/TimeTopBar";
import { VAPID_PUBLIC_KEY } from "~/config.server.js";
import { useCurrentTimestamp, useSkyDailyResetRevalidator } from "~/hooks/use-current-timestamp.js";
import { useScheduleFilters } from "~/hooks/use-schedule-filters.js";
import { getInstance, getLocale } from "~/middleware/i18next.js";
import { getRequestSession } from "~/middleware/session.js";
import pino from "~/pino.js";
import { SCHEDULE_DESCRIPTION, WEBSITE_COLOUR, WEBSITE_ICON_URL } from "~/utility/constants.js";
import { cardContainer } from "~/utility/discord-component-embed.server.js";
import { DyeTypeToEmoji } from "~/utility/emojis.js";
import { hexColour } from "~/utility/functions.js";
import { fetchNestingWorkshopProps } from "~/utility/nesting-workshop.server.js";
import { PUSH_NOTIFICATION_COUNT_COOKIE } from "~/utility/push-notifications.js";
import { formatCountdownSeconds, inFinalMinute } from "~/utility/relative-time.js";
import {
	DOUBLE_HEART_PERIODS,
	DOUBLE_TREASURE_CANDLE_PERIODS,
	doubleSeasonalLightPeriods,
	HIDDEN_SCHEDULES_COOKIE,
	LIGHT_SCHEDULES,
	type LimitedPeriodGroup,
	parseHiddenSchedules,
	RADIANCE_PERIODS,
	REPEATING_ACTIVITIES,
	type ScheduleFilter,
	SCHEDULE_TYPE_TO_WIKI_KEY,
} from "~/utility/schedule.js";
import { spiritWikiLink } from "~/utility/spirits.js";
import { ICON_LINK_CLASS, NOTE_CLASS, SECTION_HEADING_CLASS } from "~/utility/styles.js";
import { formatClockTimes, maintenanceBannerLabels, type TimePreferences } from "~/utility/time.js";
import { getTimePreferences } from "~/utility/time.server";
import type { Route } from "./+types/schedule.js";

const SHARD_ERUPTION_PAGE_HREF = "/shard-eruptions" as const;
const FILTERS_ID = "schedule-filters" as const;

export const meta: Route.MetaFunction = ({ loaderData, location }) => {
	const url = String(new URL(location.pathname, WEBSITE_URL));

	return [
		{ charSet: "utf-8" },
		{ name: "viewport", content: "width=device-width, initial-scale=1" },
		{ name: "robots", content: "index, follow" },
		{ title: loaderData.title },
		{ name: "description", content: SCHEDULE_DESCRIPTION },
		{ name: "theme-color", content: hexColour(WEBSITE_COLOUR) },
		{ property: "og:title", content: loaderData.title },
		{ property: "og:description", content: SCHEDULE_DESCRIPTION },
		{ property: "og:type", content: "website" },
		{ property: "og:site_name", content: "thatskyapplication" },
		{ property: "og:image", content: WEBSITE_ICON_URL },
		{ property: "og:url", content: url },
		{ name: "twitter:card", content: "summary" },
		{ name: "twitter:title", content: loaderData.title },
		{ name: "twitter:description", content: SCHEDULE_DESCRIPTION },
		{ tagName: "link", rel: "canonical", href: url },
	];
};

function isDistant(date: Temporal.ZonedDateTime, now: Temporal.ZonedDateTime) {
	return daysUntil(date, now) > 1;
}

function formatTimestamp(
	date: Temporal.ZonedDateTime,
	{ locale, timeZone, hour12 }: TimePreferences,
	withDate: boolean,
	timeStyle: "medium" | "short" = "short",
) {
	return new Intl.DateTimeFormat(locale, {
		dateStyle: withDate ? "medium" : undefined,
		timeStyle,
		timeZone,
		hour12,
	}).format(date.epochMilliseconds);
}

function formatRelativeTime(
	date: Temporal.ZonedDateTime,
	now: Temporal.ZonedDateTime,
	{ locale }: TimePreferences,
) {
	const remaining = date.epochMilliseconds - now.epochMilliseconds;
	if (inFinalMinute(remaining)) {
		return formatCountdownSeconds(remaining, locale);
	}

	const relativeTimeFormat = new Intl.RelativeTimeFormat(locale, { numeric: "always" });
	const differenceInMinutes = Math.round(date.since(now).total("minutes"));

	if (Math.abs(differenceInMinutes) < 60) {
		return relativeTimeFormat.format(differenceInMinutes, "minute");
	}

	const differenceInHours = Math.round(date.since(now).total("hours"));

	if (Math.abs(differenceInHours) < 24) {
		return relativeTimeFormat.format(differenceInHours, "hour");
	}

	return relativeTimeFormat.format(Math.round(daysUntil(date, now)), "day");
}

const enum DisplayCardBadge {
	Season = 0,
	Event = 1,
	TravellingSpirit = 2,
	Light = 3,
	ReturningSpirits = 4,
}

const BADGE_STYLES: Readonly<
	Record<DisplayCardBadge, { className: string; labelKey: string | null }>
> = {
	[DisplayCardBadge.Season]: {
		className: "bg-sky-100 text-sky-700 dark:bg-sky-900 dark:text-sky-300",
		labelKey: "general:season",
	},
	[DisplayCardBadge.Event]: {
		className: "bg-rose-100 text-rose-700 dark:bg-rose-900 dark:text-rose-300",
		labelKey: "general:event",
	},
	[DisplayCardBadge.TravellingSpirit]: {
		className: "bg-violet-100 text-violet-700 dark:bg-violet-900 dark:text-violet-300",
		labelKey: "general:travelling-spirit-initialism",
	},
	[DisplayCardBadge.ReturningSpirits]: {
		className: "bg-violet-100 text-violet-700 dark:bg-violet-900 dark:text-violet-300",
		labelKey: null,
	},
	[DisplayCardBadge.Light]: {
		className: "bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300",
		labelKey: "general:light",
	},
};

const SCHEDULE_BADGES: Readonly<Partial<Record<ScheduleTypes, DisplayCardBadge>>> = {
	[ScheduleType.TravellingSpirit]: DisplayCardBadge.TravellingSpirit,
	[ScheduleType.ReturningSpirits]: DisplayCardBadge.ReturningSpirits,
};

interface DisplayCard {
	type: ScheduleFilter;
	badge?: DisplayCardBadge | undefined;
	key: string;
	label: string;
	wikiURL?: string | undefined;
	spiritLinks?: readonly ExternalLinkListItem[] | undefined;
	dyeIcons?: readonly { label: string; url: string }[] | undefined;
	nestingWorkshop?: readonly NestingWorkshopProp[] | undefined;
	active: boolean;
	next: string;
	nextUnix: number | null;
	relative: string | null;
	end?: string | null | undefined;
	endRelative?: string | null | undefined;
	endUnix?: number | null | undefined;
	endUnconfirmed?: boolean | undefined;
}

function periodTiming(
	start: Temporal.ZonedDateTime,
	end: Temporal.ZonedDateTime,
	now: Temporal.ZonedDateTime,
	preferences: TimePreferences,
) {
	const active = Temporal.ZonedDateTime.compare(now, start) >= 0;
	const date = active ? end : start;
	const timestamp = formatTimestamp(date, preferences, isDistant(date, now));
	const relative = formatRelativeTime(date, now, preferences);

	return {
		active,
		next: timestamp,
		nextUnix: date.epochMilliseconds,
		relative,
		end: active ? timestamp : null,
		endRelative: active ? relative : null,
		endUnix: end.epochMilliseconds,
	};
}

function buildScheduleView(
	timestamp: number,
	preferences: TimePreferences,
	t: TFunction,
	nestingWorkshop: readonly NestingWorkshopProp[],
) {
	const now = Temporal.Instant.fromEpochMilliseconds(timestamp).toZonedDateTimeISO(TIME_ZONE);
	const cards: DisplayCard[] = [];

	const scheduleCard = (
		type: ScheduleTypes,
		{ start, end, active, spiritId, spiritIds }: ScheduleOccurrence,
		key: string,
	): DisplayCard => {
		const wikiKey = spiritId ? `general:spirit-wiki.${spiritId}` : SCHEDULE_TYPE_TO_WIKI_KEY[type];

		return {
			type,
			badge: LIGHT_SCHEDULES.includes(type) ? DisplayCardBadge.Light : SCHEDULE_BADGES[type],
			key,
			label: t(spiritId ? `general:spirits.${spiritId}` : ScheduleTypeToLocaleKey[type]),
			wikiURL: wikiKey ? t(wikiKey) : undefined,
			spiritLinks: spiritIds?.map((occurrenceSpiritId) => spiritWikiLink(occurrenceSpiritId, t)),
			nestingWorkshop:
				type === ScheduleType.NestingWorkshop && nestingWorkshop.length > 0
					? nestingWorkshop
					: undefined,
			active: active ?? false,
			next: formatTimestamp(
				start,
				preferences,
				isDistant(start, now),
				type === ScheduleType.ShardEruption ? "medium" : undefined,
			),
			nextUnix: start.epochMilliseconds,
			relative: formatRelativeTime(start, now, preferences),
			end: end ? formatTimestamp(end, preferences, isDistant(end, now)) : null,
			endRelative: end ? formatRelativeTime(end, now, preferences) : null,
			endUnix: end?.epochMilliseconds ?? null,
		};
	};

	for (const { type, resolve } of SCHEDULES) {
		const [occurrence] = nextScheduleOccurrences(resolve, now, 1);

		if (occurrence) {
			cards.push(scheduleCard(type, occurrence, `${type}`));
		} else if (type === ScheduleType.TravellingSpirit) {
			// The estimated arrival has passed without a confirmed visit.
			cards.push({
				type,
				badge: SCHEDULE_BADGES[type],
				key: `${type}`,
				label: t(ScheduleTypeToLocaleKey[type]),
				active: false,
				next: t("schedule.next-visit-unconfirmed", { ns: "features" }),
				nextUnix: null,
				relative: null,
			});
		}
	}

	for (const visit of returningSpiritsSchedule(now)) {
		cards.push(
			scheduleCard(
				ScheduleType.ReturningSpirits,
				visit,
				`${ScheduleType.ReturningSpirits}-${visit.start.epochMilliseconds}`,
			),
		);
	}

	const season = skyCurrentSeason(now);
	const nextSeason = skyUpcomingSeason(now);

	for (const displayedSeason of [season, nextSeason]) {
		if (!displayedSeason) {
			continue;
		}

		cards.push({
			type: ScheduleType.Season,
			badge: DisplayCardBadge.Season,
			key: `season-${displayedSeason.id}`,
			label: t(`general:seasons.${displayedSeason.id}`),
			wikiURL: t(`general:season-wiki.${displayedSeason.id}`),
			...periodTiming(displayedSeason.start, displayedSeason.end, now, preferences),
		});
	}

	for (const { id, name, start, end, endUnconfirmed } of skyNotEndedEvents(now).values()) {
		cards.push({
			type: ScheduleType.Events,
			badge: DisplayCardBadge.Event,
			key: `event-${id}`,
			label: t(`general:${name}`),
			wikiURL: t(`general:event-wiki.${id}`),
			...periodTiming(start, end, now, preferences),
			endUnconfirmed,
		});
	}

	const recurringEvents: readonly LimitedPeriodGroup[] = [
		RADIANCE_PERIODS,
		...[season, nextSeason]
			.filter((displayedSeason) => displayedSeason !== null)
			.map((displayedSeason) => doubleSeasonalLightPeriods(displayedSeason)),
		DOUBLE_TREASURE_CANDLE_PERIODS,
		DOUBLE_HEART_PERIODS,
	];

	for (const { name, source } of recurringEvents) {
		for (const { start, end, dyes } of source) {
			if (Temporal.ZonedDateTime.compare(end, now) <= 0) {
				continue;
			}

			cards.push({
				type: name === "radiance-event" ? ScheduleType.RadianceEvent : name,
				badge: DisplayCardBadge.Event,
				key: `${name}-${start.epochMilliseconds}`,
				label: t(`general:event-names.${name}`),
				dyeIcons: dyes?.map((dye) => {
					const emoji = DyeTypeToEmoji[dye];
					return { label: emoji.name.replace("_", " "), url: formatEmojiURL(emoji.id) };
				}),
				...periodTiming(start, end, now, preferences),
			});
		}
	}

	const [upcomingMaintenance] = upcomingMaintenancePeriods(now);

	if (upcomingMaintenance) {
		const { start } = upcomingMaintenance.period;

		cards.push({
			type: ScheduleType.Maintenance,
			key: "maintenance",
			label: t("general:maintenance"),
			active: false,
			next: formatTimestamp(start, preferences, isDistant(start, now)),
			nextUnix: start.epochMilliseconds,
			relative: formatRelativeTime(start, now, preferences),
		});
	}

	const today = now.withTimeZone(preferences.timeZone).toPlainDate();
	const upcomingUpdate = upcomingPatchNote(today.toString());

	if (upcomingUpdate) {
		const date = Temporal.PlainDate.from(upcomingUpdate.date);
		const start = date.toZonedDateTime(preferences.timeZone);

		cards.push({
			type: ScheduleType.Update,
			key: `update-${upcomingUpdate.date}`,
			label: t("features:schedule.update-version", {
				version: patchNoteVersion(upcomingUpdate.identifier),
			}),
			active: false,
			next: new Intl.DateTimeFormat(preferences.locale, {
				dateStyle: "medium",
				timeZone: preferences.timeZone,
			}).format(start.epochMilliseconds),
			nextUnix: start.epochMilliseconds,
			relative: new Intl.RelativeTimeFormat(preferences.locale, { numeric: "auto" }).format(
				today.until(date).days,
				"day",
			),
		});
	}

	const active: DisplayCard[] = [];
	const upcoming: DisplayCard[] = [];

	for (const card of cards) {
		if (card.active) {
			active.push(card);
		} else {
			upcoming.push(card);
		}
	}

	active.sort((a, b) => (b.endUnix ?? Infinity) - (a.endUnix ?? Infinity));
	upcoming.sort((a, b) => (a.nextUnix ?? Infinity) - (b.nextUnix ?? Infinity));

	return {
		active,
		upcoming,
		maintenances: maintenanceBannerLabels(now, preferences),
		...formatClockTimes(timestamp, preferences),
	};
}

export const loader = async ({ request, context, url }: Route.LoaderArgs) => {
	const now = skyNow();
	const initialTimestamp = now.epochMilliseconds;
	const preferences = getTimePreferences(request, context);
	const t = getInstance(context).getFixedT(getLocale(context));
	const discordUser = getRequestSession(context).get("discord_user");
	const cookies = parseCookie(request.headers.get("Cookie") ?? "");

	const nestingWorkshop =
		(await fetchNestingWorkshopProps(now.toPlainDate(), discordUser?.id).catch((error: unknown) => {
			pino.error(error, "Failed to fetch the Nesting Workshop.");
			return null;
		})) ?? [];

	const title = t("schedule.name", { ns: "features" });

	const discordComponentEmbed = cardContainer({
		colour: WEBSITE_COLOUR,
		description: SCHEDULE_DESCRIPTION,
		icon: WEBSITE_ICON_URL,
		title: title,
		url: new URL(url.pathname, WEBSITE_URL).href,
	});

	return data(
		{
			discordComponentEmbed,
			initialTimestamp,
			...preferences,
			initialView: buildScheduleView(initialTimestamp, preferences, t, nestingWorkshop),
			initialHidden: parseHiddenSchedules(cookies[HIDDEN_SCHEDULES_COOKIE]),
			initialNotificationCount: Number(cookies[PUSH_NOTIFICATION_COUNT_COOKIE] ?? 0),
			transitions: shardEruption(now)?.timestamps.flatMap(({ start, end }) => [
				start.epochMilliseconds,
				end.epochMilliseconds,
			]),
			nestingWorkshop,
			title,
			vapidPublicKey: VAPID_PUBLIC_KEY,
		},
		{ headers: { "Cache-Control": "no-store" } },
	);
};

export function headers({ loaderHeaders }: HeadersArgs) {
	return loaderHeaders;
}

function FinalMinute({
	initial,
	locale,
	now,
	target,
}: {
	initial: string;
	locale: string;
	now: number;
	target: number;
}) {
	const timestamp = useCurrentTimestamp(now, [target]);
	// Preserve the server's spacing until the first tick. Intl varies across browsers.
	return (
		<ScheduleRelativeTime
			relative={timestamp === now ? initial : formatCountdownSeconds(target - timestamp, locale)}
		/>
	);
}

function ScheduleRelativeTime({ relative }: { relative: string }) {
	return <span className="text-gray-400 dark:text-gray-500">{`(${relative})`}</span>;
}

// Moving a row between sections remounts its controls. Only restore focus if the
// focused control was removed and nothing else took focus during the update.
function preserveScheduleFocus(control: HTMLElement | null) {
	if (!control) {
		return;
	}

	return () => {
		if (document.activeElement !== control) {
			return;
		}

		queueMicrotask(() => {
			if (document.activeElement === document.body) {
				const replacement = control.id ? document.getElementById(control.id) : null;
				(replacement ?? document.getElementById(FILTERS_ID))?.focus({ preventScroll: true });
			}
		});
	};
}

function ShardEruptionLink({ id, label }: { id: string; label: string }) {
	const ref = useRef<HTMLAnchorElement>(null);
	// React Router merges Link refs without forwarding the callback's cleanup.
	useLayoutEffect(() => preserveScheduleFocus(ref.current), []);

	return (
		<Link className="regular-link" id={id} ref={ref} to={SHARD_ERUPTION_PAGE_HREF}>
			{label}
		</Link>
	);
}

function DisplayCardRow({
	item,
	expanded,
	onToggle,
	preferences,
	now,
	timeZoneEstimated,
}: {
	item: DisplayCard;
	expanded: boolean;
	onToggle: () => void;
	preferences: TimePreferences;
	now: Temporal.ZonedDateTime;
	timeZoneEstimated: boolean;
}) {
	const { t } = useTranslation();
	const { locale } = preferences;
	const detailsId = useId();
	const schedule = REPEATING_ACTIVITIES.find(({ type }) => item.type === type);

	const endUnconfirmed = item.active && item.endUnconfirmed;

	const timestamp = item.active
		? t("schedule.overview-ends-timestamp", {
				ns: "features",
				timestamp: item.end,
			})
		: item.next;

	const target = item.active ? item.endUnix : item.nextUnix;
	const initialRelative = item.active ? item.endRelative : item.relative;
	const relative =
		item.type !== ScheduleType.Update &&
		initialRelative &&
		target != null &&
		inFinalMinute(target - now.epochMilliseconds) ? (
			<FinalMinute
				initial={initialRelative}
				locale={locale}
				now={now.epochMilliseconds}
				target={target}
			/>
		) : (
			initialRelative && <ScheduleRelativeTime relative={initialRelative} />
		);
	const badge = item.badge === undefined ? undefined : BADGE_STYLES[item.badge];

	return (
		<div className="relative col-span-4 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 py-2 md:grid-cols-subgrid">
			<span className="min-w-0">
				<span className="flex min-w-0 flex-wrap items-center gap-2 text-sm font-medium text-gray-900 dark:text-gray-100">
					{item.type === ScheduleType.Maintenance && (
						<WarningIcon className="h-4 w-4 text-amber-600 dark:text-amber-400" />
					)}
					{schedule ? (
						<button
							aria-controls={expanded ? detailsId : undefined}
							aria-expanded={expanded}
							className="group -my-2 inline-flex min-w-0 items-center gap-1 py-2 text-start after:absolute after:inset-0 hover:text-blue-700 focus-visible:outline-blue-500 dark:hover:text-blue-300"
							id={`schedule-${item.key}`}
							onClick={onToggle}
							ref={preserveScheduleFocus}
							title={t("schedule.more-times", { ns: "features" })}
							type="button"
						>
							{item.label}
							<ChevronDownIcon className="size-3 shrink-0 text-gray-500 group-hover:text-current group-aria-expanded:rotate-180 dark:text-gray-400" />
						</button>
					) : item.type === ScheduleType.ShardEruption ? (
						<ShardEruptionLink id={`schedule-${item.key}`} label={item.label} />
					) : (
						item.label
					)}
					{item.dyeIcons && (
						<span className="inline-flex items-center gap-1">
							{item.dyeIcons.map((emoji, index) => (
								<span
									aria-label={emoji.label}
									className="discord-emoji h-4 w-4"
									key={`${item.key}-${index}`}
									role="img"
									style={{ backgroundImage: `url(${emoji.url})` }}
								/>
							))}
						</span>
					)}
				</span>
				{item.spiritLinks && (
					<span className="mt-0.5 block text-xs text-gray-500 dark:text-gray-400">
						<ExternalLinkList items={item.spiritLinks} locale={locale} />
					</span>
				)}
			</span>
			<div className="flex shrink-0 items-center gap-3 md:contents">
				<span className="flex items-center">
					{badge && (
						<span
							className={`inline-flex items-center rounded px-1.5 py-0.5 text-xs font-medium ${badge.className}`}
						>
							{badge.labelKey ? t(badge.labelKey) : "RS"}
						</span>
					)}
				</span>
				<span className="w-15 shrink-0 text-sm font-medium">
					{item.wikiURL && (
						<ExternalLink
							className={clsx(ICON_LINK_CLASS, "relative")}
							href={item.wikiURL}
							icon
							iconClassName="h-3.5 w-3.5"
							id={`schedule-wiki-${item.key}`}
							ref={preserveScheduleFocus}
						>
							{t("wiki", { ns: "general" })}
						</ExternalLink>
					)}
				</span>
			</div>
			<span className="col-span-2 text-sm text-gray-500 md:col-span-1 md:text-right md:whitespace-nowrap dark:text-gray-400">
				{endUnconfirmed ? (
					t("end-unconfirmed", { ns: "general" })
				) : (
					<>
						<span>
							{timeZoneEstimated && target != null ? (
								<SkeletonText>{timestamp}</SkeletonText>
							) : (
								timestamp
							)}
						</span>{" "}
						{relative}
					</>
				)}
			</span>
			{expanded && schedule && (
				<div
					className="relative col-span-2 mt-1 rounded-lg bg-gray-50 px-3 py-2 md:col-span-4 dark:bg-gray-800"
					id={detailsId}
				>
					<ScheduleWindows
						schedule={schedule}
						now={now}
						preferences={preferences}
						timeZoneEstimated={timeZoneEstimated}
					/>
				</div>
			)}
			{item.nestingWorkshop && (
				<div className="col-span-2 mt-1 md:col-span-4">
					<NestingWorkshopProps locale={locale} nestingWorkshop={item.nestingWorkshop} now={now} />
				</div>
			)}
		</div>
	);
}

export default function Schedule({ loaderData }: Route.ComponentProps) {
	const {
		initialTimestamp,
		locale,
		timeZone,
		timeZoneEstimated,
		hour12,
		initialView,
		initialHidden,
		initialNotificationCount,
		transitions,
		nestingWorkshop,
		vapidPublicKey,
	} = loaderData;
	const { t } = useTranslation();
	const [hidden, changeFilters] = useScheduleFilters(initialHidden);
	const [expanded, setExpanded] = useState<readonly string[]>([]);
	const currentTimestamp = useCurrentTimestamp(initialTimestamp, transitions);
	useSkyDailyResetRevalidator(currentTimestamp, initialTimestamp);
	const now = useMemo(
		() => Temporal.Instant.fromEpochMilliseconds(currentTimestamp).toZonedDateTimeISO(TIME_ZONE),
		[currentTimestamp],
	);

	const preferences = { locale, timeZone, hour12 };
	const { active, upcoming, maintenances, localTime, skyTime } =
		currentTimestamp === initialTimestamp
			? initialView
			: buildScheduleView(currentTimestamp, preferences, t, nestingWorkshop);

	const visible = (item: DisplayCard) => !hidden.includes(item.type);
	const sections = [
		{ active: true, items: active.filter(visible) },
		{ active: false, items: upcoming.filter(visible) },
	].filter(({ items }) => items.length > 0);

	// Keep the first header and its filter dialog mounted even when the last event ends.
	if (sections.length === 0) {
		sections.push({ active: false, items: [] });
	}

	function toggle(key: string) {
		setExpanded((keys) =>
			keys.includes(key) ? keys.filter((value) => value !== key) : [...keys, key],
		);
	}

	return (
		<CentredSitePage>
			<div className="w-full max-w-2xl space-y-4">
				<TimeTopBar
					localTime={timeZoneEstimated ? <SkeletonText>{localTime}</SkeletonText> : localTime}
					skyTime={skyTime}
				/>
				<DoneTodayBanner className="shadow-xl" key={initialTimestamp} />
				{maintenances.length > 0 && !hidden.includes(ScheduleType.Maintenance) && (
					<MaintenanceBanner
						className="shadow-xl"
						maintenances={maintenances}
						timeZoneEstimated={timeZoneEstimated}
					/>
				)}
				<div className="grid grid-cols-[minmax(0,1fr)_auto_auto_0px] gap-y-4 md:grid-cols-[minmax(0,1fr)_5rem_3.75rem_auto]">
					{sections.map(({ active, items }, index) => (
						<section
							className="col-span-4 grid grid-cols-subgrid rounded-xl border bg-white px-4 pt-2 shadow-xl dark:bg-gray-900"
							key={index === 0 ? "with-filters" : "without-filters"}
						>
							<div className="col-span-4 my-1 flex flex-wrap items-center justify-between gap-x-2">
								{items.length > 0 ? (
									<h2 className={SECTION_HEADING_CLASS}>
										{t(active ? "active" : "upcoming", { ns: "general" })}
									</h2>
								) : (
									<button
										className="regular-link text-sm font-medium"
										onClick={() => changeFilters(() => [])}
										ref={preserveScheduleFocus}
										type="button"
									>
										{t("show-all", { ns: "general" })}
									</button>
								)}
								{index === 0 && (
									<div className="ms-auto flex items-center">
										{vapidPublicKey && (
											<ScheduleNotifications
												initialCount={initialNotificationCount}
												preferences={preferences}
												vapidPublicKey={vapidPublicKey}
											/>
										)}
										<ScheduleFilters id={FILTERS_ID} hidden={hidden} onChange={changeFilters} />
									</div>
								)}
							</div>
							{index === 0 && (
								<p
									className="col-span-4 mt-2 pb-4 text-sm text-gray-600 empty:sr-only dark:text-gray-300"
									role="status"
								>
									{items.length === 0 ? t("schedule.no-matches", { ns: "features" }) : ""}
								</p>
							)}
							<div className="col-span-4 grid grid-cols-subgrid divide-y divide-gray-100 dark:divide-gray-800">
								{items.map((item) => (
									<DisplayCardRow
										item={item}
										key={item.key}
										expanded={expanded.includes(item.key)}
										onToggle={() => toggle(item.key)}
										preferences={preferences}
										now={now}
										timeZoneEstimated={timeZoneEstimated}
									/>
								))}
							</div>
						</section>
					))}
				</div>
				<p className={clsx(NOTE_CLASS, "text-center")}>
					<Link className={ICON_LINK_CLASS} to="/me/settings">
						<MailIcon className="h-3.5 w-3.5" />
						{t("email.notifications-prompt", { ns: "features" })}
					</Link>
				</p>
			</div>
		</CentredSitePage>
	);
}
