import { clsx } from "clsx";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Link, useSearchParams } from "react-router";
import {
	CATALOGUE_WING_BUFF_FILTERS,
	cataloguePercentage,
	catalogueWingBuffs,
} from "@thatskyapplication/utility";
import { EmojiIcon } from "~/components/EmojiIcon.js";
import { CheckIcon, ChevronRightIcon, CloseIcon } from "~/components/InterfaceIcons.js";
import { spiritQuery, wingBuffsQuery } from "~/utility/catalogue.js";
import { MISCELLANEOUS_EMOJIS } from "~/utility/emojis.js";
import { SECTION_HEADING_CLASS } from "~/utility/styles.js";
import { ProgressBar } from "./ProgressBar";

type WingBuffs = ReturnType<typeof catalogueWingBuffs>;

function BuffStatus({ owned }: { owned: boolean }) {
	const { t } = useTranslation();
	const Icon = owned ? CheckIcon : CloseIcon;
	const label = t(owned ? "catalogue.wing-buff-owned" : "catalogue.wing-buff-missing", {
		ns: "features",
	});

	return (
		<span className="shrink-0" title={label}>
			<Icon
				aria-label={label}
				className={clsx(
					"size-4.5",
					owned ? "text-green-700 dark:text-green-400" : "text-red-700 dark:text-red-400",
				)}
			/>
		</span>
	);
}

function WingBuffSection({
	section,
	filter,
}: {
	section: WingBuffs["sections"][number];
	filter: WingBuffs["filter"];
}) {
	const { t } = useTranslation();

	if (section.groups.length === 0) {
		return null;
	}

	return (
		<details className="group" open>
			<summary className="flex cursor-pointer list-none items-center gap-2 [&::-webkit-details-marker]:hidden">
				<ChevronRightIcon className="size-4 text-gray-600 transition-transform group-open:rotate-90 dark:text-gray-400" />
				<h2 className={SECTION_HEADING_CLASS}>{t(section.title, { ns: "features" })}</h2>
				<span className="text-sm text-gray-600 tabular-nums dark:text-gray-400">
					{section.owned}/{section.total}
				</span>
			</summary>
			<div className="mt-3 -mb-4 columns-1 gap-4 sm:columns-2 lg:columns-3">
				{section.groups.map((group) => {
					const title = t(group.name, { ns: "general" });

					return (
						<div className="break-inside-avoid pb-4" key={group.name}>
							<div className="rounded-xl border border-gray-200 bg-white p-1.5 dark:border-gray-700 dark:bg-gray-900">
								<div className="mx-2 mb-1 pt-1.5">
									<h3 className="mb-2 flex items-center justify-between gap-2 text-base font-semibold text-gray-900 dark:text-gray-100">
										{title}
										<span className="shrink-0 text-sm font-normal text-gray-600 tabular-nums dark:text-gray-400">
											{group.owned}/{group.total}
										</span>
									</h3>
									<ProgressBar compact label={title} percentage={cataloguePercentage(group) ?? 0} />
								</div>
								{group.spirits.map(({ id, buffs }) => (
									<Link
										className="group/row flex scroll-mt-[calc(var(--site-top-bar-height,0px)+1rem)] items-center gap-1.5 rounded-md p-2 text-sm text-gray-700 hover:bg-blue-100 hover:text-blue-800 focus-visible:outline-2 focus-visible:outline-blue-500 dark:text-gray-200 dark:hover:bg-blue-950 dark:hover:text-blue-200 dark:focus-visible:outline-blue-300 pointer-coarse:min-h-11"
										id={`wing-buff-${id}`}
										key={id}
										to={spiritQuery(id, filter)}
									>
										<span className="flex-1 wrap-anywhere">
											{t(`spirits.${id}`, { ns: "general" })}
										</span>
										{buffs.map((buff) => (
											<BuffStatus key={buff.cosmetic} owned={buff.owned} />
										))}
										<ChevronRightIcon className="size-3.5 shrink-0 opacity-0 group-hover/row:opacity-100 group-focus-visible/row:opacity-100 pointer-coarse:opacity-60" />
									</Link>
								))}
							</div>
						</div>
					);
				})}
			</div>
		</details>
	);
}

export function WingBuffsView({
	data,
	now,
}: {
	data: ReadonlySet<number>;
	now: Temporal.ZonedDateTime;
}) {
	const { t } = useTranslation();
	const [searchParams] = useSearchParams();
	const requestedFilter = searchParams.get("filter");
	const { counts, filter, owned, total, sections } = useMemo(
		() => catalogueWingBuffs(data, { date: now, filter: requestedFilter }),
		[data, now, requestedFilter],
	);

	return (
		<>
			<div className="flex flex-wrap items-center justify-between gap-3">
				<h1 className="flex items-center gap-2 text-2xl font-bold text-gray-900 tabular-nums dark:text-gray-100">
					<EmojiIcon className="size-7" emoji={MISCELLANEOUS_EMOJIS.WingBuff} />
					{t("catalogue.wing-buff-progress", { ns: "features", owned, total })}
				</h1>
				<nav
					aria-label={t("catalogue.wing-buff-filter", { ns: "features" })}
					className="flex w-full gap-1 rounded-lg border border-gray-200 bg-gray-100 p-1 sm:w-auto dark:border-gray-700 dark:bg-gray-900"
				>
					{CATALOGUE_WING_BUFF_FILTERS.map((value) => (
						<Link
							aria-current={filter === value ? "true" : undefined}
							className={clsx(
								"flex-auto rounded-md px-2 py-1.5 text-center text-sm font-medium tabular-nums sm:px-3",
								filter === value
									? "bg-white text-gray-900 shadow-sm dark:bg-gray-700 dark:text-gray-100"
									: "text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100",
							)}
							key={value}
							preventScrollReset
							replace
							to={wingBuffsQuery(value)}
						>
							{t(`catalogue.wing-buff-filter-${value}`, { ns: "features", number: counts[value] })}
						</Link>
					))}
				</nav>
			</div>

			{counts[filter] === 0 && (
				<p className="text-sm text-gray-600 dark:text-gray-400" role="status">
					{t(
						filter === "owned"
							? "catalogue.wing-buff-none-owned"
							: "catalogue.wing-buff-none-missing",
						{ ns: "features" },
					)}
				</p>
			)}

			{sections.map((section) => (
				<WingBuffSection filter={filter} key={section.title} section={section} />
			))}
		</>
	);
}
