import { clsx } from "clsx";
import type { Ref } from "react";
import { useTranslation } from "react-i18next";
import { Link, useLocation } from "react-router";
import { EmojiIcon } from "~/components/EmojiIcon.js";
import { ShardRewardIcon } from "~/components/ShardRewardIcon.js";
import { ShardEruptionsIcon } from "~/components/SkyIcons.js";
import { MISCELLANEOUS_EMOJIS } from "~/utility/emojis.js";
import { shardCountdown, shardPath, type ShardFilters } from "~/utility/shard-eruptions.js";
import type { ShardDay } from "~/utility/shard-eruptions.server.js";
import { ShardMap } from "./ShardMap.js";
import { ShardWindows } from "./ShardWindows.js";

interface ShardDetailProps {
	day: ShardDay;
	automatic: boolean;
	outsideFilters: boolean;
	outsideRange: boolean;
	filters: ShardFilters;
	initialRelative: Readonly<Record<number, string>> | null;
	locale: string;
	now: number;
	ref: Ref<HTMLElement>;
	timeZone: string;
	timeZoneEstimated: boolean;
}

export function ShardDetail({
	day,
	automatic,
	outsideFilters,
	outsideRange,
	filters,
	initialRelative,
	locale,
	now,
	ref,
	timeZone,
	timeZoneEstimated,
}: ShardDetailProps) {
	const { t } = useTranslation();
	const { key } = useLocation();
	const { shard } = day;
	const filtered = filters.memories.length > 0 || filters.types.length > 0;
	const current =
		automatic || day.today ? shard?.timestamps.find(({ end }) => end.timestamp > now) : undefined;
	const active = !!current && current.start.timestamp <= now;
	const target = current && (active ? current.end : current.start);
	const label = active ? "live" : automatic && filtered ? "next-matching" : "next";
	const relative = target
		? initialRelative
			? initialRelative[target.timestamp]
			: shardCountdown(target.timestamp, now, active, { locale, timeZone, t })
		: null;

	return (
		<section
			aria-label={day.fullDate}
			className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 sm:p-5 dark:border-gray-700 dark:bg-gray-900"
			id="shard-detail"
			ref={ref}
			tabIndex={-1}
		>
			<header className="flex items-start justify-between gap-3">
				<h2 className="flex min-w-0 items-center gap-2 text-xl leading-tight font-bold text-balance wrap-anywhere sm:text-2xl xl:text-3xl">
					{!shard && <ShardEruptionsIcon className="size-6 shrink-0 text-gray-400" />}
					{shard
						? t(`areas.${shard.area}`, { ns: "general" })
						: t("shard-eruption.no-eruption", { ns: "features" })}
				</h2>
				<time
					aria-label={day.fullDate}
					className="mt-1 shrink-0 text-xs font-medium text-gray-600 tabular-nums sm:text-sm xl:mt-2 dark:text-gray-300"
					dateTime={day.date}
					title={day.fullDate}
				>
					{day.today ? `${t("today", { ns: "general" })} ·` : day.weekday} {day.dateLabel}
				</time>
			</header>
			<div className={clsx("flex flex-col gap-3 empty:hidden", !shard && "mt-3")}>
				{shard && (
					<>
						<div className="grid grid-cols-[minmax(0,1fr)_min(36%,12rem)] items-start gap-3 lg:contents">
							<div className="min-w-0">
								<p className="mt-0.5 text-sm text-gray-600 dark:text-gray-300">
									{t(`realms.${shard.realm}`, { ns: "general" })}
								</p>
								<div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
									<div
										className={clsx(
											"inline-flex items-center gap-1 font-semibold",
											shard.strong
												? "text-red-700 dark:text-red-300"
												: "text-gray-700 dark:text-gray-200",
										)}
									>
										<EmojiIcon
											className="size-5"
											emoji={
												shard.strong
													? MISCELLANEOUS_EMOJIS.ShardStrong
													: MISCELLANEOUS_EMOJIS.ShardRegular
											}
										/>
										{t(shard.strong ? "shard-eruption.dangerous" : "shard-eruption.regular", {
											ns: "features",
										})}
									</div>
									<div className="inline-flex flex-wrap items-center gap-x-2">
										<span className="inline-flex items-center gap-1 font-semibold">
											{shard.reward}
											<ShardRewardIcon strong={shard.strong} />
										</span>
										{shard.memory !== null && (
											<span>{t(`shard-memories.${shard.memory}`, { ns: "general" })}</span>
										)}
									</div>
								</div>
							</div>
							<ShardMap key={`${key}:${day.date}`} shard={shard} />
						</div>
						<div className="flex flex-col gap-2">
							{current && (
								<div
									className={clsx(
										"flex flex-wrap items-center justify-between gap-x-2 gap-y-1 text-sm font-semibold",
										active
											? "text-emerald-800 dark:text-emerald-200"
											: "text-blue-800 dark:text-blue-200",
									)}
								>
									<span className="inline-flex items-center gap-2">
										<span
											className={clsx(
												"size-2 rounded-full",
												active ? "bg-emerald-500" : "bg-blue-500 dark:bg-blue-300",
											)}
										/>
										{t(`shard-eruption.${label}`, { ns: "features" })}
									</span>
									<span className="tabular-nums">{relative}</span>
								</div>
							)}
							{day.today && !current && (
								<p className="text-sm text-gray-600 dark:text-gray-300">
									{t("shard-eruption.ended", { ns: "features" })}
								</p>
							)}
							<ShardWindows
								current={current}
								estimated={timeZoneEstimated}
								now={now}
								windows={shard.timestamps}
							/>
						</div>
					</>
				)}
				{outsideFilters && (
					<p className="text-sm text-gray-600 dark:text-gray-300">
						{t("shard-eruption.outside-filters", { ns: "features" })}
					</p>
				)}
				{outsideRange && (
					<p className="text-sm text-gray-600 dark:text-gray-300">
						{t("shard-eruption.outside-range", { ns: "features" })}{" "}
						<Link className="regular-link" to={shardPath({ date: day.date }, filters)}>
							{t("calendar.view-date", { ns: "features", date: day.dateLabel })}
						</Link>
					</p>
				)}
				{!automatic && (
					<Link
						className="regular-link order-last -mt-2 -mb-3 inline-flex min-h-8 items-center self-start text-sm"
						to={shardPath({ page: 0 }, filters)}
					>
						{t("shard-eruption.back-to-now", { ns: "features" })}
					</Link>
				)}
			</div>
		</section>
	);
}
