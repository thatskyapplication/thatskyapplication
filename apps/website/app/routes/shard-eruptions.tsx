import { Popover } from "@base-ui/react/popover";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
	Link,
	redirect,
	useLocation,
	useNavigate,
	useNavigation,
	useNavigationType,
	useRevalidator,
	useSearchParams,
} from "react-router";
import {
	clampPlainDate,
	parsePlainDate,
	resolveShardEruptionMaximumDate,
	shardEruptionContainer,
	SHARD_ERUPTION_START_DATE,
	skyNow,
	TIME_ZONE,
	WEBSITE_URL,
} from "@thatskyapplication/utility";
import { DatePicker } from "~/components/DatePicker.js";
import { ExternalLink } from "~/components/ExternalLink.js";
import { SitePage } from "~/components/PageLayout.js";
import { DoneTodayBanner } from "~/components/schedule/DoneTodayBanner.js";
import { ShardAgenda } from "~/components/shard-eruptions/ShardAgenda.js";
import { ShardDetail } from "~/components/shard-eruptions/ShardDetail.js";
import { ShardEmpty } from "~/components/shard-eruptions/ShardEmpty.js";
import { ShardFilters } from "~/components/shard-eruptions/ShardFilters.js";
import { ShardRange } from "~/components/shard-eruptions/ShardRange.js";
import { SkeletonText } from "~/components/SkeletonText.js";
import { TimeTopBar } from "~/components/TimeTopBar.js";
import { useCurrentTimestamp, useSkyDailyResetRevalidator } from "~/hooks/use-current-timestamp.js";
import { getInstance, getLocale } from "~/middleware/i18next.js";
import {
	SHARD_ERUPTION_DESCRIPTION,
	WEBSITE_COLOUR,
	WEBSITE_ICON_URL,
} from "~/utility/constants.js";
import { EMOJIS } from "~/utility/emojis.js";
import { hexColour } from "~/utility/functions.js";
import { firstDayOfWeek } from "~/utility/locale.js";
import {
	parseShardFilters,
	type ShardFilters as Filters,
	shardPath,
	shardView,
} from "~/utility/shard-eruptions.js";
import { shardPage, shardSchedule } from "~/utility/shard-eruptions.server.js";
import { DATE_NAVIGATION_CLASS, PAGE_TITLE_CLASS } from "~/utility/styles.js";
import { getBrowserTimeZone } from "~/utility/time-zone.js";
import { formatClockTimes } from "~/utility/time.js";
import { getTimePreferences } from "~/utility/time.server.js";
import type { Route } from "./+types/shard-eruptions.js";

const SCHEDULE_CHANGE_VERSION = "35.5" as const;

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
	const now = skyNow();
	const today = now.toPlainDate();
	const minimum = SHARD_ERUPTION_START_DATE.toPlainDate();
	const maximum = resolveShardEruptionMaximumDate(today);
	const minimumOffset = minimum.since(today).days;
	const maximumOffset = maximum.since(today).days;
	const minimumPage = shardPage(minimumOffset);
	const maximumPage = shardPage(maximumOffset);
	const pageParameter = url.searchParams.get("page");
	const dateParameter = url.searchParams.get("date");
	const jumpToToday = url.searchParams.get("today") === "1";
	let selected: Temporal.PlainDate | null = null;

	if (!pageParameter && jumpToToday) {
		selected = today;
	} else if (!pageParameter && dateParameter !== null) {
		const date = parsePlainDate(dateParameter);

		if (date === null) {
			url.searchParams.delete("date");
			throw redirect(`${url.pathname}${url.search}`);
		}

		selected = clampPlainDate(date, minimum, maximum);
		if (!selected.equals(date)) {
			url.searchParams.set("date", selected.toString());
			throw redirect(`${url.pathname}${url.search}`);
		}
	}

	const requested = selected ? shardPage(selected.since(today).days) : Number(pageParameter);
	const page = Number.isInteger(requested)
		? Math.max(minimumPage, Math.min(maximumPage, requested))
		: 0;
	const preferences = getTimePreferences(request, context);
	const { locale } = preferences;
	const t = getInstance(context).getFixedT(getLocale(context));
	const selectedDate = selected?.toString() ?? null;
	const schedule = {
		...shardSchedule(now, page, minimumOffset, maximumOffset, preferences, t),
		page,
	};
	const filters = parseShardFilters(url.searchParams);
	const { detail } = shardView(schedule, selectedDate, filters, now.epochMilliseconds);

	return {
		...preferences,
		...schedule,
		discordComponentEmbed: detail
			? shardEruptionContainer(
					{
						date: Temporal.PlainDate.from(detail.date).toZonedDateTime(TIME_ZONE),
						emojis: EMOJIS,
						link: new URL(shardPath({ date: detail.date }, filters), WEBSITE_URL).href,
						locale,
						now,
						t,
					},
					{ bold: false },
				)
			: null,
		initialTimestamp: now.epochMilliseconds,
		initialClocks: formatClockTimes(now.epochMilliseconds, preferences),
		maximumDate: maximum.toString(),
		maximumPage,
		minimumDate: minimum.toString(),
		minimumPage,
		selectedDate,
		title: t("shard-eruption.name-plural", { ns: "features" }),
		todayDate: today.toString(),
		weekStartsOn: firstDayOfWeek(locale),
	};
};

function observeShardPanel(panel: HTMLDivElement | null) {
	if (!panel) {
		return;
	}

	const update = () => {
		const top = Number.parseFloat(getComputedStyle(panel).top);
		panel.toggleAttribute("data-sticky", top + panel.offsetHeight <= window.innerHeight);
	};

	const observer = new ResizeObserver(update);
	observer.observe(panel);
	window.addEventListener("resize", update);
	return () => {
		observer.disconnect();
		window.removeEventListener("resize", update);
	};
}

export default function ShardEruptions({ loaderData }: Route.ComponentProps) {
	const {
		days,
		hour12,
		initialClocks,
		initialRelative,
		initialTimestamp,
		locale,
		maximumDate,
		maximumPage,
		minimumDate,
		minimumPage,
		page,
		range,
		selectedDate,
		timeZone,
		timeZoneEstimated,
		title,
		todayDate,
		transitions,
		weekStartsOn,
	} = loaderData;
	const { t } = useTranslation();
	const changesLabel = t("shard-eruption.schedule-changes", {
		ns: "features",
		version: SCHEDULE_CHANGE_VERSION,
	});
	const navigate = useNavigate();
	const { key, pathname } = useLocation();
	const navigationType = useNavigationType();
	const navigation = useNavigation();
	const revalidator = useRevalidator();
	const [searchParams] = useSearchParams();
	const params =
		navigation.location?.pathname === pathname
			? new URLSearchParams(navigation.location.search)
			: searchParams;
	const filters = parseShardFilters(params);
	const hasSelectedDate = selectedDate !== null;
	const [datePicker] = useState(() => Popover.createHandle());
	const detailRef = useRef<HTMLElement>(null);
	const historyFocus = useRef(new Map<string, string>());
	const now = useCurrentTimestamp(initialTimestamp, transitions);
	useSkyDailyResetRevalidator(now, initialTimestamp);

	const initial = now === initialTimestamp;
	const clocks = initial ? initialClocks : formatClockTimes(now, { locale, timeZone, hour12 });
	const { automatic, detail, outsideFilters, outsideRange, visible } = shardView(
		loaderData,
		params.has("date") || params.has("today") || Number(params.get("page")) !== page
			? selectedDate
			: null,
		filters,
		now,
	);
	const rangeProps = { datePicker, page, minimumPage, maximumPage, range, filters };
	const changeFilters = (nextFilters: Filters) => {
		void navigate(shardPath({ page }, nextFilters), {
			// A filter navigation cancels an in-flight time zone or daily reset refresh.
			defaultShouldRevalidate:
				hasSelectedDate ||
				revalidator.state === "loading" ||
				timeZoneEstimated ||
				timeZone !== getBrowserTimeZone(),
			preventScrollReset: true,
			replace: true,
		});
	};
	const dateURL = (date: string) =>
		shardPath(date === todayDate ? { today: true } : { date }, filters);

	useEffect(() => {
		const id = historyFocus.current.get(key);
		if (navigationType !== "POP" || !id) {
			return;
		}

		// Let the map dialogue restore focus before returning to the saved row or detail.
		const frame = requestAnimationFrame(() => {
			document.getElementById(id)?.focus({ preventScroll: true });
		});
		return () => cancelAnimationFrame(frame);
	}, [key, navigationType]);

	useEffect(() => {
		const panel = detailRef.current;
		if (!hasSelectedDate || !panel || navigationType === "POP") {
			return;
		}

		const topBar =
			Number.parseFloat(
				getComputedStyle(document.documentElement).getPropertyValue("--site-top-bar-height"),
			) || 0;
		const { top, bottom } = panel.getBoundingClientRect();
		if (top < topBar || top > window.innerHeight / 2 || bottom > window.innerHeight) {
			window.scrollTo({
				top: bottom + window.scrollY > window.innerHeight ? top + window.scrollY - topBar : 0,
			});
		}
		historyFocus.current.set(key, panel.id);
		panel.focus({ preventScroll: true });
	}, [key, navigationType, hasSelectedDate]);

	return (
		<SitePage>
			<div className="mx-auto flex w-full max-w-6xl flex-col gap-4 lg:gap-6">
				<header className="flex flex-wrap items-center justify-between gap-2">
					<h1 className={`${PAGE_TITLE_CLASS} max-[24rem]:text-xl`}>{title}</h1>
					<div className="ms-auto flex items-center gap-2 max-sm:gap-1.5">
						<ExternalLink
							aria-label={changesLabel}
							className={`${DATE_NAVIGATION_CLASS} max-sm:gap-1 max-sm:px-2`}
							href="https://redd.it/1y8tz49"
							icon
							iconClassName="size-3.5 shrink-0"
							title={changesLabel}
						>
							<span className="max-[30rem]:hidden">{changesLabel}</span>
							<span className="min-[30rem]:hidden">{SCHEDULE_CHANGE_VERSION}</span>
						</ExternalLink>
						<Link className={`${DATE_NAVIGATION_CLASS} max-sm:px-2`} to={dateURL(todayDate)}>
							{t("today", { ns: "general" })}
						</Link>
						<DatePicker
							anchorDate={selectedDate ?? days[0]!.date}
							className={`${DATE_NAVIGATION_CLASS} max-sm:px-2 max-sm:[&>span]:hidden`}
							getDateURL={dateURL}
							handle={datePicker}
							label={t("jump-to-date", { ns: "general" })}
							locale={locale}
							maximumDate={maximumDate}
							minimumDate={minimumDate}
							monthOpensDays
							todayDate={todayDate}
							weekStartsOn={weekStartsOn}
						/>
					</div>
				</header>
				<DoneTodayBanner className="shadow-sm" key={initialTimestamp} />
				<div className="grid items-start gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-7">
					<div
						className="flex min-w-0 flex-col gap-3 lg:top-[calc(var(--site-top-bar-height,0px)+0.5rem)] lg:data-sticky:sticky"
						ref={observeShardPanel}
					>
						<TimeTopBar
							compact
							localTime={
								timeZoneEstimated ? (
									<SkeletonText>{clocks.localTime}</SkeletonText>
								) : (
									clocks.localTime
								)
							}
							skyTime={clocks.skyTime}
						/>
						{detail ? (
							<ShardDetail
								automatic={automatic}
								day={detail}
								filters={filters}
								initialRelative={initial ? initialRelative : null}
								key={detail.date}
								locale={locale}
								now={now}
								outsideFilters={outsideFilters}
								outsideRange={outsideRange}
								ref={detailRef}
								timeZone={timeZone}
								timeZoneEstimated={timeZoneEstimated}
							/>
						) : (
							<ShardEmpty filters={filters} onChange={changeFilters} />
						)}
					</div>
					<section
						aria-label={t("schedule.name", { ns: "features" })}
						className="flex min-w-0 flex-col gap-3"
					>
						<ShardRange {...rangeProps} />
						<ShardFilters filters={filters} onChange={changeFilters} />
						{visible.length > 0 ? (
							<ShardAgenda
								days={visible}
								filters={filters}
								focusDate={detail?.date}
								onSelect={(id) => {
									historyFocus.current.set(key, id);
								}}
							/>
						) : (
							detail && <ShardEmpty filters={filters} onChange={changeFilters} />
						)}
						{visible.length > 7 && <ShardRange {...rangeProps} />}
					</section>
				</div>
			</div>
		</SitePage>
	);
}
