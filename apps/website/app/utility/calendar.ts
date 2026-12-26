import { ScheduleType, type Snowflake, ScheduleTypeToLocaleKey } from "@thatskyapplication/utility";
import type { ExternalLinkListItem } from "~/components/ExternalLinkList";
import type { ScheduleTime } from "~/utility/time.js";

export const CALENDAR_MINIMUM_DATE = "2017-12-19" as const;
export const CALENDAR_MAXIMUM_DATE = "9999-12-31" as const;
const CALENDAR_YEARS_AHEAD = 1 as const;
export const CALENDAR_HIDDEN_KINDS_PARAMETER = "hide" as const;

export function calendarNavigableMaximumDate(today: Temporal.PlainDate) {
	return today.with({ month: 12, day: 31 }).add({ years: CALENDAR_YEARS_AHEAD });
}

export const CalendarView = {
	Month: "month",
	Week: "week",
	Day: "day",
} as const satisfies Readonly<Record<string, string>>;

const CALENDAR_VIEW_VALUES = Object.values(CalendarView);
export type CalendarViews = (typeof CALENDAR_VIEW_VALUES)[number];

export const CalendarEntryKind = {
	Season: 0,
	Event: 1,
	TravellingSpirit: 2,
	ReturningSpirits: 3,
	DoubleSeasonalLight: 4,
	DoubleTreasureCandles: 5,
	DoubleHearts: 6,
	RadianceEvent: 7,
	CommunityEvent: 8,
	ShardEruption: 9,
	EyeOfEden: 10,
	InternationalSpaceStation: 11,
	NestingWorkshop: 12,
	AviarysFireworkFestival: 13,
	Maintenance: 14,
	Update: 15,
	NewYearFireworks: 16,
} as const satisfies Readonly<Record<string, number>>;

export const CALENDAR_ENTRY_KIND_VALUES = Object.values(CalendarEntryKind);
export type CalendarEntryKinds = (typeof CALENDAR_ENTRY_KIND_VALUES)[number];

interface CalendarEntryKindPresentation {
	labelKey: string;
	bar: string;
	swatch: string;
}

export const CalendarEntryKindPresentations = {
	[CalendarEntryKind.Season]: {
		labelKey: "general:season",
		bar: "bg-sky-200 text-sky-900 dark:bg-sky-800 dark:text-sky-50",
		swatch: "bg-sky-400 dark:bg-sky-600",
	},
	[CalendarEntryKind.Event]: {
		labelKey: "general:event",
		bar: "bg-rose-200 text-rose-900 dark:bg-rose-800 dark:text-rose-50",
		swatch: "bg-rose-400 dark:bg-rose-600",
	},
	[CalendarEntryKind.TravellingSpirit]: {
		labelKey: "general:travelling-spirit",
		bar: "bg-violet-200 text-violet-900 dark:bg-violet-800 dark:text-violet-50",
		swatch: "bg-violet-400 dark:bg-violet-600",
	},
	[CalendarEntryKind.ReturningSpirits]: {
		labelKey: "general:returning-spirits",
		bar: "bg-violet-200 text-violet-900 dark:bg-violet-800 dark:text-violet-50",
		swatch: "bg-violet-400 dark:bg-violet-600",
	},
	[CalendarEntryKind.DoubleSeasonalLight]: {
		labelKey: "general:event-names.double-seasonal-light",
		bar: "bg-emerald-200 text-emerald-900 dark:bg-emerald-800 dark:text-emerald-50",
		swatch: "bg-emerald-400 dark:bg-emerald-600",
	},
	[CalendarEntryKind.DoubleTreasureCandles]: {
		labelKey: "general:event-names.double-treasure-candles",
		bar: "bg-orange-200 text-orange-900 dark:bg-orange-800 dark:text-orange-50",
		swatch: "bg-orange-400 dark:bg-orange-600",
	},
	[CalendarEntryKind.DoubleHearts]: {
		labelKey: "general:event-names.double-hearts",
		bar: "bg-fuchsia-200 text-fuchsia-900 dark:bg-fuchsia-800 dark:text-fuchsia-50",
		swatch: "bg-fuchsia-400 dark:bg-fuchsia-600",
	},
	[CalendarEntryKind.RadianceEvent]: {
		labelKey: "general:event-names.radiance-event",
		bar: "bg-lime-200 text-lime-900 dark:bg-lime-800 dark:text-lime-50",
		swatch: "bg-lime-400 dark:bg-lime-600",
	},
	[CalendarEntryKind.CommunityEvent]: {
		labelKey: "features:calendar.community-event",
		bar: "bg-teal-200 text-teal-900 dark:bg-teal-800 dark:text-teal-50",
		swatch: "bg-teal-400 dark:bg-teal-600",
	},
	[CalendarEntryKind.ShardEruption]: {
		labelKey: "general:shard-eruption",
		bar: "bg-slate-200 text-slate-900 dark:bg-slate-700 dark:text-slate-50",
		swatch: "bg-slate-400 dark:bg-slate-500",
	},
	[CalendarEntryKind.EyeOfEden]: {
		labelKey: ScheduleTypeToLocaleKey[ScheduleType.EyeOfEden],
		bar: "bg-red-200 text-red-900 dark:bg-red-800 dark:text-red-50",
		swatch: "bg-red-400 dark:bg-red-600",
	},
	[CalendarEntryKind.InternationalSpaceStation]: {
		labelKey: ScheduleTypeToLocaleKey[ScheduleType.InternationalSpaceStation],
		bar: "bg-blue-200 text-blue-900 dark:bg-blue-800 dark:text-blue-50",
		swatch: "bg-blue-400 dark:bg-blue-600",
	},
	[CalendarEntryKind.NestingWorkshop]: {
		labelKey: ScheduleTypeToLocaleKey[ScheduleType.NestingWorkshop],
		bar: "bg-yellow-200 text-yellow-900 dark:bg-yellow-800 dark:text-yellow-50",
		swatch: "bg-yellow-400 dark:bg-yellow-600",
	},
	[CalendarEntryKind.AviarysFireworkFestival]: {
		labelKey: ScheduleTypeToLocaleKey[ScheduleType.AviarysFireworkFestival],
		bar: "bg-pink-200 text-pink-900 dark:bg-pink-800 dark:text-pink-50",
		swatch: "bg-pink-400 dark:bg-pink-600",
	},
	[CalendarEntryKind.Maintenance]: {
		labelKey: "general:maintenance",
		bar: "bg-amber-200 text-amber-900 dark:bg-amber-800 dark:text-amber-50",
		swatch: "bg-amber-400 dark:bg-amber-600",
	},
	[CalendarEntryKind.Update]: {
		labelKey: ScheduleTypeToLocaleKey[ScheduleType.Update],
		bar: "bg-indigo-200 text-indigo-900 dark:bg-indigo-800 dark:text-indigo-50",
		swatch: "bg-indigo-400 dark:bg-indigo-600",
	},
	[CalendarEntryKind.NewYearFireworks]: {
		labelKey: ScheduleTypeToLocaleKey[ScheduleType.NewYearFireworks],
		bar: "bg-green-200 text-green-900 dark:bg-green-800 dark:text-green-50",
		swatch: "bg-green-400 dark:bg-green-600",
	},
} as const satisfies Readonly<Record<CalendarEntryKinds, CalendarEntryKindPresentation>>;

interface CalendarEntryBase {
	key: string;
	kind: CalendarEntryKinds;
	label: string;
	detail: string | null;
	firstDate: string;
	lastDate: string;
	startsAt: number;
	endsAt: number;
	endUnconfirmed: boolean;
	iconEmojiIds: readonly Snowflake[];
	duration: number;
	wikiURL: string | null;
	pageURL: string | null;
	catalogueURL: string | null;
	marketingURL: string | null;
	infographicURL: string | null;
	acknowledgement: string | null;
	times: readonly ScheduleTime[];
	spiritLinks: readonly ExternalLinkListItem[] | null;
}

export interface CalendarEntry extends CalendarEntryBase {
	range: string;
}

export interface CalendarSummaryEntry extends CalendarEntryBase {
	startLabel: string;
	endLabel: string;
}

export interface CalendarDay {
	date: string;
	label: string;
	fullLabel: string;
	startsAt: number;
	endsAt: number;
	exists: boolean;
	outsideFocus: boolean;
}

export interface CalendarSegment {
	key: string;
	entry: CalendarEntry;
	startColumn: number;
	columnSpan: number;
	lane: number;
	continuesBefore: boolean;
	continuesAfter: boolean;
	startInset: number;
	endInset: number;
}

export interface CalendarDayOccurrence {
	key: string;
	label: string;
	detail: string | null;
	iconURL: string | null;
	light: boolean;
	infographicURL: string | null;
	acknowledgement: string | null;
	wikiURL: string | null;
	pageURL: string | null;
	catalogueURL: string | null;
	times: readonly ScheduleTime[];
	cadence: string | null;
	count: number;
}

export interface CalendarDayDetail {
	date: string;
	heading: string;
	allDay: readonly CalendarEntry[];
	occurrences: readonly CalendarDayOccurrence[];
}

export interface CalendarWeek {
	key: string;
	days: readonly CalendarDay[];
}

const MINIMUM_BAR_COLUMNS = 0.3 as const;

function clamp(value: number) {
	return Math.min(Math.max(value, 0), 1);
}

const DAY_MARKER_KINDS: readonly CalendarEntryKinds[] = [
	CalendarEntryKind.ShardEruption,
	CalendarEntryKind.EyeOfEden,
	CalendarEntryKind.InternationalSpaceStation,
	CalendarEntryKind.NestingWorkshop,
	CalendarEntryKind.AviarysFireworkFestival,
];

export function isDayMarkerKind(kind: CalendarEntryKinds) {
	return DAY_MARKER_KINDS.includes(kind);
}

export function isCalendarView(value: unknown): value is CalendarViews {
	return CALENDAR_VIEW_VALUES.some((view) => view === value);
}

export const CALENDAR_SKY_TIME_PARAMETER = "sky" as const;

export function parseHiddenCalendarKinds(
	searchParams: URLSearchParams,
): ReadonlySet<CalendarEntryKinds> {
	const value = searchParams.get(CALENDAR_HIDDEN_KINDS_PARAMETER);

	if (value === null) {
		return new Set();
	}

	const parts = new Set(value.split(","));
	return new Set(CALENDAR_ENTRY_KIND_VALUES.filter((kind) => parts.has(String(kind))));
}

export function serialiseHiddenCalendarKinds(hiddenKinds: ReadonlySet<CalendarEntryKinds>) {
	return [...hiddenKinds].sort((a, b) => a - b).join(",");
}

export interface CalendarPathOptions {
	view: CalendarViews;
	skyTime: boolean;
	hiddenKinds?: ReadonlySet<CalendarEntryKinds>;
	date?: string;
	day?: string;
}

export function calendarPath({ view, skyTime, hiddenKinds, date, day }: CalendarPathOptions) {
	const searchParams = new URLSearchParams();

	if (view !== CalendarView.Month) {
		searchParams.set("view", view);
	}

	if (skyTime) {
		searchParams.set("zone", CALENDAR_SKY_TIME_PARAMETER);
	}

	if (hiddenKinds !== undefined && hiddenKinds.size > 0) {
		searchParams.set(CALENDAR_HIDDEN_KINDS_PARAMETER, serialiseHiddenCalendarKinds(hiddenKinds));
	}

	if (date !== undefined) {
		searchParams.set("date", date);
	}

	if (day !== undefined && view !== CalendarView.Day) {
		searchParams.set("day", day);
	}

	const query = searchParams.toString();
	return query.length > 0 ? `/calendar?${query}` : "/calendar";
}

export function packCalendarWeek(
	days: readonly CalendarDay[],
	entries: readonly CalendarEntry[],
): { segments: CalendarSegment[]; laneCount: number } {
	const firstDate = days[0]!.date;
	const lastDate = days.at(-1)!.date;
	const laneEndColumns: number[] = [];
	const segments: CalendarSegment[] = [];

	const place = (entry: CalendarEntry, minimumLane: number) => {
		if (entry.lastDate < firstDate || entry.firstDate > lastDate) {
			return;
		}

		const continuesBefore = entry.firstDate < firstDate;
		const continuesAfter = entry.lastDate > lastDate;
		const startIndex = continuesBefore ? 0 : days.findIndex((day) => day.date === entry.firstDate);
		const endIndex = continuesAfter
			? days.length - 1
			: days.findIndex((day) => day.date === entry.lastDate);

		let lane = laneEndColumns.length;

		for (let index = minimumLane; index < laneEndColumns.length; index++) {
			if (laneEndColumns[index]! < startIndex) {
				lane = index;
				break;
			}
		}

		laneEndColumns[lane] = endIndex;
		const columnSpan = endIndex - startIndex + 1;
		const startDay = days[startIndex]!;
		const endDay = days[endIndex]!;

		const instant = entry.startsAt === entry.endsAt;

		let startInset =
			continuesBefore || instant
				? 0
				: clamp((entry.startsAt - startDay.startsAt) / (startDay.endsAt - startDay.startsAt));

		let endInset =
			continuesAfter || instant
				? 0
				: clamp((endDay.endsAt - entry.endsAt) / (endDay.endsAt - endDay.startsAt));

		const shortfall = MINIMUM_BAR_COLUMNS - (columnSpan - startInset - endInset);

		if (shortfall > 0) {
			const fromEnd = Math.min(endInset, shortfall);
			endInset -= fromEnd;
			startInset = Math.max(0, startInset - (shortfall - fromEnd));
		}

		segments.push({
			key: `${entry.key}-${firstDate}`,
			entry,
			startColumn: startIndex + 1,
			columnSpan,
			lane,
			continuesBefore,
			continuesAfter,
			startInset,
			endInset,
		});
	};

	for (const entry of entries) {
		if (!isDayMarkerKind(entry.kind)) {
			place(entry, 0);
		}
	}

	const dayMarkerLane = laneEndColumns.length;

	for (const entry of entries) {
		if (isDayMarkerKind(entry.kind)) {
			place(entry, dayMarkerLane);
		}
	}

	return { segments, laneCount: laneEndColumns.length };
}
