import { clsx } from "clsx";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";
import { EmojiIcon } from "~/components/EmojiIcon.js";
import { ChevronRightIcon } from "~/components/InterfaceIcons.js";
import { ShardRewardIcon } from "~/components/ShardRewardIcon.js";
import { MISCELLANEOUS_EMOJIS } from "~/utility/emojis.js";
import { type ShardFilters, shardPath } from "~/utility/shard-eruptions.js";
import type { ShardDay } from "~/utility/shard-eruptions.server.js";

export function ShardAgenda({
	days,
	filters,
	focusDate,
	onSelect,
}: {
	days: readonly ShardDay[];
	filters: ShardFilters;
	focusDate: string | undefined;
	onSelect: (id: string) => void;
}) {
	const { t } = useTranslation();

	return (
		<ol className="divide-y divide-gray-200 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm dark:divide-gray-800 dark:border-gray-700 dark:bg-gray-900">
			{days.map(({ date, dateLabel, fullDate, weekday, today, shard }) => {
				const focused = date === focusDate;
				return (
					<li key={date}>
						<Link
							aria-current={focused ? "true" : undefined}
							className={clsx(
								"grid scroll-mt-[calc(var(--site-top-bar-height,0px)+1rem)] grid-cols-[4rem_minmax(0,1fr)_auto_auto] items-center gap-x-2 border-s-[3px] px-3 transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-blue-500 sm:grid-cols-[5rem_minmax(0,1fr)_auto_auto] sm:gap-x-4 sm:px-4",
								shard ? "py-3" : "py-2",
								focused
									? "border-blue-500 bg-blue-50 dark:border-blue-300 dark:bg-blue-400/15"
									: "border-transparent hover:bg-gray-50 dark:hover:bg-gray-800",
							)}
							id={`shard-${date}`}
							onClick={(event) => onSelect(event.currentTarget.id)}
							preventScrollReset
							to={shardPath({ date }, filters)}
						>
							<time className="flex flex-col" dateTime={date} title={fullDate}>
								<span
									className={clsx(
										"text-xs font-medium",
										today ? "text-blue-700 dark:text-blue-300" : "text-gray-500 dark:text-gray-400",
									)}
								>
									{today ? t("today", { ns: "general" }) : weekday}
								</span>
								<span className="text-sm font-semibold tabular-nums">{dateLabel}</span>
							</time>
							{shard ? (
								<>
									<div className="flex min-w-0 items-center gap-2">
										<EmojiIcon
											className="size-5 sm:size-6"
											emoji={
												shard.strong
													? MISCELLANEOUS_EMOJIS.ShardStrong
													: MISCELLANEOUS_EMOJIS.ShardRegular
											}
											label={t(
												shard.strong ? "shard-eruption.dangerous" : "shard-eruption.regular",
												{ ns: "features" },
											)}
										/>
										<div className="min-w-0 wrap-anywhere">
											<p className="text-sm font-semibold sm:text-base">
												{t(`areas.${shard.area}`, { ns: "general" })}
											</p>
											<p className="text-xs text-gray-600 sm:text-sm dark:text-gray-400">
												{t(`realms.${shard.realm}`, { ns: "general" })}
											</p>
										</div>
									</div>
									<div className="flex max-w-24 flex-col items-end text-end">
										<div className="flex items-center gap-1 text-sm font-semibold tabular-nums">
											{shard.reward}
											<ShardRewardIcon strong={shard.strong} />
										</div>
										{shard.memory !== null && (
											<span className="text-xs wrap-anywhere text-gray-600 sm:text-sm dark:text-gray-400">
												{t(`shard-memories.${shard.memory}`, { ns: "general" })}
											</span>
										)}
									</div>
								</>
							) : (
								<div className="col-span-2 flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
									<EmojiIcon className="size-5 sm:size-6" emoji={MISCELLANEOUS_EMOJIS.NoShard} />
									{t("shard-eruption.no-eruption", { ns: "features" })}
								</div>
							)}
							<ChevronRightIcon
								className={clsx(
									"size-4 rtl:rotate-180",
									focused ? "text-blue-600 dark:text-blue-300" : "text-gray-400 dark:text-gray-500",
								)}
							/>
						</Link>
					</li>
				);
			})}
		</ol>
	);
}
