import { Dialog } from "@base-ui/react/dialog";
import { clsx } from "clsx";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ScheduleType, ScheduleTypeToLocaleKey } from "@thatskyapplication/utility";
import { ActionButton } from "~/components/ActionButton.js";
import { CloseIcon, FilterIcon } from "~/components/InterfaceIcons.js";
import type { ScheduleFilterUpdate } from "~/hooks/use-schedule-filters.js";
import {
	SCHEDULE_FILTER_GROUPS,
	SCHEDULE_FILTERS,
	type ScheduleFilter,
} from "~/utility/schedule.js";
import {
	COUNT_BADGE_CLASS,
	DIALOGUE_BACKDROP_CLASS,
	DIALOGUE_POPUP_CLASS,
	DIALOGUE_TITLE_CLASS,
	SECTION_HEADER_BUTTON_CLASS,
} from "~/utility/styles.js";

function filterLabel(type: ScheduleFilter) {
	switch (type) {
		case ScheduleType.Season:
			return "general:season-plural";
		case ScheduleType.Events:
			return "general:events";
		default:
			return typeof type === "string"
				? `general:event-names.${type}`
				: ScheduleTypeToLocaleKey[type];
	}
}

export function ScheduleFilters({
	id,
	hidden,
	onChange,
}: {
	id: string;
	hidden: readonly ScheduleFilter[];
	onChange: (update: ScheduleFilterUpdate) => void;
}) {
	const { t } = useTranslation();
	// Keep only explicit choices so untouched checkboxes follow saves in other tabs.
	const [hiddenChoices, setHiddenChoices] = useState<ReadonlyMap<ScheduleFilter, boolean>>(
		new Map(),
	);

	function applyChoices(saved: readonly ScheduleFilter[]) {
		return SCHEDULE_FILTERS.filter((type) => hiddenChoices.get(type) ?? saved.includes(type));
	}

	const draft = applyChoices(hidden);

	function setVisible(types: readonly ScheduleFilter[], visible: boolean) {
		const next = new Map(hiddenChoices);
		for (const type of types) {
			next.set(type, !visible);
		}
		setHiddenChoices(next);
	}

	return (
		<Dialog.Root
			onOpenChange={(open) => {
				if (open) {
					setHiddenChoices(new Map());
				}
			}}
		>
			<Dialog.Trigger className={clsx(SECTION_HEADER_BUTTON_CLASS, "-me-2")} id={id}>
				<FilterIcon className="size-4" />
				{t("filters", { ns: "general" })}
				{hidden.length > 0 && (
					<span className={COUNT_BADGE_CLASS}>
						{t("hidden-count", { ns: "general", count: hidden.length })}
					</span>
				)}
			</Dialog.Trigger>
			<Dialog.Portal>
				<Dialog.Backdrop className={DIALOGUE_BACKDROP_CLASS} />
				<Dialog.Popup
					className={clsx(
						DIALOGUE_POPUP_CLASS,
						"max-h-[calc(100dvh-var(--status-bar-allowance,0px)-2rem)] w-[min(40rem,calc(100vw-2rem))]",
					)}
				>
					<div className="flex items-start justify-between gap-2 border-b border-gray-200 px-4 py-3 dark:border-gray-700">
						<div>
							<Dialog.Title className={DIALOGUE_TITLE_CLASS}>
								{t("schedule.visible-schedules", { ns: "features" })}
							</Dialog.Title>
							<Dialog.Description className="text-sm text-gray-600 dark:text-gray-300">
								{t("schedule.filter-description", { ns: "features" })}
							</Dialog.Description>
						</div>
						<Dialog.Close
							aria-label={t("close", { ns: "general" })}
							className="-me-1 inline-flex size-8 shrink-0 items-center justify-center rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
						>
							<CloseIcon className="size-4" />
						</Dialog.Close>
					</div>
					<div className="overflow-y-auto overscroll-contain px-3 py-3">
						<div className="space-y-2 sm:columns-2 sm:gap-6">
							{SCHEDULE_FILTER_GROUPS.map(({ label, types }) => {
								const hiddenCount = types.filter((type) => draft.includes(type)).length;
								return (
									<div
										aria-label={t(label)}
										className="break-inside-avoid"
										key={label}
										role="group"
									>
										<div className="flex items-center justify-between gap-2 border-b border-gray-100 text-sm font-semibold dark:border-gray-800">
											<label className="flex min-h-9 flex-1 cursor-pointer items-center gap-2 rounded-lg px-2 hover:bg-gray-100 has-focus-visible:outline-2 has-focus-visible:outline-blue-500 dark:hover:bg-gray-800">
												<input
													checked={hiddenCount === 0}
													className="size-4 shrink-0 accent-blue-600"
													onChange={(event) => setVisible(types, event.currentTarget.checked)}
													ref={(input) => {
														if (input) {
															input.indeterminate = hiddenCount > 0 && hiddenCount < types.length;
														}
													}}
													type="checkbox"
												/>
												{t(label)}
											</label>
											<button
												className="regular-link min-h-9 px-2 text-xs font-medium"
												onClick={() =>
													setHiddenChoices(
														new Map(SCHEDULE_FILTERS.map((type) => [type, !types.includes(type)])),
													)
												}
												type="button"
											>
												{t("only", { ns: "general" })}
												<span className="sr-only"> {t(label)}</span>
											</button>
										</div>
										<div className="grid ps-3 min-[22rem]:grid-cols-2 sm:grid-cols-1 sm:ps-6">
											{types.map((type) => (
												<label
													className="flex min-h-9 cursor-pointer items-center gap-2 rounded-lg px-2 py-1 text-sm wrap-anywhere hover:bg-gray-100 has-focus-visible:outline-2 has-focus-visible:outline-blue-500 sm:min-h-8 dark:hover:bg-gray-800"
													key={type}
												>
													<input
														checked={!draft.includes(type)}
														className="size-4 shrink-0 accent-blue-600"
														onChange={(event) => setVisible([type], event.currentTarget.checked)}
														type="checkbox"
													/>
													{t(filterLabel(type))}
												</label>
											))}
										</div>
									</div>
								);
							})}
						</div>
					</div>
					<div className="flex flex-wrap items-center gap-4 border-t border-gray-200 px-4 py-3 text-sm font-medium dark:border-gray-700">
						<button
							className="regular-link min-h-9"
							onClick={() => setVisible(SCHEDULE_FILTERS, true)}
							type="button"
						>
							{t("show-all", { ns: "general" })}
						</button>
						<button
							className="regular-link min-h-9"
							onClick={() => setVisible(SCHEDULE_FILTERS, false)}
							type="button"
						>
							{t("hide-all", { ns: "general" })}
						</button>
						<Dialog.Close
							onClick={() => onChange(applyChoices)}
							render={<ActionButton className="ms-auto" variant="primary" />}
						>
							{t("save", { ns: "general" })}
						</Dialog.Close>
					</div>
				</Dialog.Popup>
			</Dialog.Portal>
		</Dialog.Root>
	);
}
