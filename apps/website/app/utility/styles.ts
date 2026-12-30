import { clsx } from "clsx";

export const DATE_NAVIGATION_CLASS =
	"button-focus inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-3 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-100 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200 dark:hover:bg-gray-800" as const;

export const FIELD_BORDER_CLASS =
	"border-slate-500/90 hover:border-candlelight-700 dark:border-slate-400/75 dark:hover:border-candlelight-300" as const;

export const FIELD_ERROR_BORDER_CLASS = "border-red-600 dark:border-red-400" as const;

export const SEARCH_INPUT_CLASS = clsx(
	"button-focus peer w-full rounded-lg border py-2.5 pr-14 text-sm text-gray-900 not-placeholder-shown:pr-3 placeholder:text-gray-600 dark:text-gray-100 dark:placeholder:text-gray-400 pointer-coarse:pr-3",
	FIELD_BORDER_CLASS,
);

export const SEARCH_INPUT_SURFACE_CLASS = "bg-gray-100 dark:bg-gray-900" as const;

export const SEARCH_ICON_CLASS =
	"pointer-events-none absolute top-1/2 left-3 z-10 h-4 w-4 -translate-y-1/2 text-gray-600 dark:text-gray-400" as const;

export const SEARCH_SHORTCUT_HINT_CLASS =
	"pointer-events-none absolute top-1/2 right-3 z-10 -translate-y-1/2 text-xs text-gray-600 select-none peer-focus:hidden pointer-coarse:hidden dark:text-gray-400 peer-not-placeholder-shown:hidden" as const;

export const SELECTABLE_OPTION_CARD_CLASS = clsx(
	"rounded-lg border bg-white text-left shadow-sm transition-colors dark:bg-gray-800",
	FIELD_BORDER_CLASS,
	"peer-checked:border-candlelight-700 peer-checked:bg-candlelight-200 peer-checked:inset-ring-2 peer-checked:inset-ring-candlelight-700 dark:peer-checked:border-candlelight-300 dark:peer-checked:bg-candlelight-300/10 dark:peer-checked:inset-ring-candlelight-300",
	"peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-candlelight-700 dark:peer-focus-visible:outline-candlelight-200",
	"peer-disabled:cursor-not-allowed peer-disabled:opacity-60",
);

const TEXT_FIELD_CLASS =
	"button-focus w-full rounded-lg border bg-white text-gray-900 shadow-sm transition-colors placeholder:text-gray-600 disabled:cursor-not-allowed disabled:border-gray-200 disabled:bg-gray-100 disabled:text-gray-500 dark:bg-gray-800 dark:text-gray-100 dark:placeholder:text-gray-400 dark:disabled:border-gray-700 dark:disabled:bg-gray-900 dark:disabled:text-gray-500" as const;

export const DIALOGUE_BACKDROP_CLASS = "fixed inset-0 z-40 bg-black/50 backdrop-blur-sm" as const;

export const DIALOGUE_POPUP_CLASS =
	"fixed top-[calc(50%-var(--status-bar-allowance,0px)/2)] left-1/2 z-50 flex -translate-x-1/2 -translate-y-1/2 flex-col rounded-xl border border-gray-200 bg-white shadow-2xl dark:border-gray-700 dark:bg-gray-900" as const;

export const DIALOGUE_TITLE_CLASS =
	"text-lg font-semibold text-gray-900 dark:text-gray-100" as const;

export const SECTION_HEADER_BUTTON_CLASS =
	"button-focus -my-2 inline-flex min-h-9 items-center gap-1.5 rounded-lg px-2 text-sm font-medium text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800" as const;

export const COUNT_BADGE_CLASS =
	"rounded-md bg-blue-100 px-1.5 py-0.5 text-xs font-semibold text-blue-800 dark:bg-blue-400/20 dark:text-blue-200" as const;

export const SKELETON_CLASS = "bg-current/25 motion-safe:animate-pulse" as const;

export const ICON_LINK_CLASS = "regular-link inline-flex items-center gap-1" as const;

export const NOTE_CLASS = "text-xs text-gray-500 dark:text-gray-400" as const;

export const VIEW_LINK_CLASS =
	"shrink-0 px-3 py-1 bg-black/5 dark:bg-white/7 text-gray-700 dark:text-gray-300 rounded-md text-sm font-medium hover:bg-black/10 dark:hover:bg-white/15 transition-colors" as const;

export const COMPLETE_CARD_CLASS =
	"border-green-200 bg-green-50 hover:bg-green-100 dark:border-green-700 dark:bg-green-900/20 dark:hover:bg-green-900/30" as const;

export const SECTION_CARD_CLASS =
	"flex flex-col gap-3 rounded-lg border border-gray-200 bg-gray-100 p-4 shadow-md dark:border-gray-700 dark:bg-gray-900" as const;

export const FIELD_ERROR_CLASS = "text-sm text-red-700 dark:text-red-400" as const;

export const FIELD_FOOTER_CLASS = "flex items-start justify-between gap-3" as const;

export const PAGE_TITLE_CLASS =
	"text-2xl font-bold wrap-break-word hyphens-auto sm:text-3xl lg:text-4xl" as const;

export const MAJOR_HEADING_CLASS = "text-xl font-semibold wrap-break-word sm:text-2xl" as const;

export const SECTION_HEADING_CLASS =
	"text-lg font-medium text-gray-900 dark:text-gray-100" as const;

export const SUBSECTION_HEADING_CLASS =
	"text-base font-medium text-gray-900 dark:text-gray-100" as const;

export const FORM_ERROR_BANNER_CLASS =
	"rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300" as const;

export const SUCCESS_BANNER_CLASS =
	"flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-800 dark:border-green-700 dark:bg-green-900/20 dark:text-green-200" as const;

export const WARNING_BANNER_CLASS =
	"rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 dark:border-amber-800 dark:bg-amber-950/40" as const;

export const SAVE_BAR_CLASS =
	"sticky bottom-4 z-10 flex flex-col gap-2 rounded-lg border border-gray-200 bg-white p-3 shadow-lg dark:border-gray-700 dark:bg-gray-800" as const;

export const SWITCH_CLASS =
	"button-focus relative flex h-6 w-10 shrink-0 cursor-pointer rounded-full border border-gray-500 bg-gray-300 p-0.5 transition-colors data-checked:border-candlelight-700 data-checked:bg-candlelight-300 data-disabled:cursor-not-allowed data-disabled:opacity-60 dark:border-gray-400 dark:bg-gray-600 dark:data-checked:border-candlelight-200" as const;

export const SWITCH_THUMB_CLASS =
	"aspect-square h-full rounded-full bg-white ring-1 ring-gray-700/70 transition data-checked:translate-x-4 data-checked:bg-slate-900" as const;

const TEXT_FIELD_SIZE_CLASSES = {
	medium: "px-3 py-2.5 text-base",
	small: "px-3 py-1.5 text-sm",
} as const;

export function textFieldClass(hasError: boolean, size: keyof typeof TEXT_FIELD_SIZE_CLASSES) {
	return clsx(
		TEXT_FIELD_CLASS,
		TEXT_FIELD_SIZE_CLASSES[size],
		hasError ? FIELD_ERROR_BORDER_CLASS : FIELD_BORDER_CLASS,
	);
}

export const CHECKBOX_LABEL_CLASS =
	"flex min-h-9 items-center gap-2 rounded-lg px-2 py-1 text-sm has-enabled:cursor-pointer has-enabled:hover:bg-gray-100 dark:has-enabled:hover:bg-gray-800" as const;

export const CHECKBOX_CLASS =
	"button-focus size-4 shrink-0 cursor-pointer accent-candlelight-700 disabled:cursor-not-allowed dark:accent-candlelight-300" as const;

export const NATIVE_SELECT_CLASS = clsx(
	"button-focus h-8 cursor-pointer appearance-none rounded-lg border ps-2 pe-7 text-base text-gray-900 tabular-nums sm:text-sm dark:text-gray-100",
	FIELD_BORDER_CLASS,
);

export const NATIVE_SELECT_ICON_CLASS =
	"pointer-events-none absolute inset-y-0 end-2 my-auto size-4 text-gray-600 dark:text-gray-400" as const;

export const SELECT_SURFACE_CLASSES = {
	card: "bg-white dark:bg-gray-800",
	page: "bg-gray-100 dark:bg-gray-900",
} as const;

export const SELECT_ICON_BUTTON_CLASS =
	"button-focus cursor-pointer rounded-md p-2 text-gray-600 hover:text-gray-900 focus-visible:-outline-offset-2 dark:text-gray-400 dark:hover:text-gray-100" as const;

export const SELECT_POPUP_CLASS =
	"max-h-[min(20rem,var(--available-height))] w-(--anchor-width) overflow-y-auto rounded-lg border border-gray-200 bg-gray-100 shadow-lg dark:border-gray-700 dark:bg-gray-900" as const;

export const SELECT_EMPTY_CLASS = "px-3 py-2.5 text-sm text-gray-600 dark:text-gray-400" as const;

export function selectItemClass(highlighted: boolean, selected: boolean) {
	return clsx(
		"flex cursor-pointer items-center gap-2 px-3 py-2.5 text-sm text-gray-900 transition-colors dark:text-gray-100",
		(highlighted || selected) && "bg-candlelight-200 font-medium dark:bg-candlelight-300/10",
		highlighted &&
			"outline-2 -outline-offset-2 outline-candlelight-700 dark:outline-candlelight-200",
	);
}

export function characterCountClass(outOfRange: boolean) {
	return clsx(
		"shrink-0 text-xs tabular-nums",
		outOfRange ? "text-red-700 dark:text-red-400" : "text-gray-600 dark:text-gray-400",
	);
}
