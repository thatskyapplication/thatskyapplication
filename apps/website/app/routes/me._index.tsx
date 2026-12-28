import { clsx } from "clsx";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";
import {
	catalogueItems,
	cataloguePercentage,
	catalogueProgress,
	catalogueWingBuffs,
	checklistProgress,
	fetchCataloguePacket,
	fetchChecklistPacket,
	skyNow,
	totalHearts,
} from "@thatskyapplication/utility";
import { ProgressBar } from "~/components/catalogue/ProgressBar.js";
import { EmojiIcon } from "~/components/EmojiIcon.js";
import {
	ChevronRightIcon,
	EyeIcon,
	PencilIcon,
	PlusIcon,
	SettingsIcon,
} from "~/components/InterfaceIcons.js";
import { SitePage } from "~/components/PageLayout";
import {
	CatalogueIcon,
	ChecklistIcon,
	GiftedHeartIcon,
	HeartHistoryIcon,
	ReceivedHeartIcon,
} from "~/components/SkyIcons.js";
import database from "~/database.server";
import { useCDN } from "~/hooks/use-cdn-url.js";
import { useCurrentTimestamp, useSkyDailyResetRevalidator } from "~/hooks/use-current-timestamp.js";
import { MISCELLANEOUS_EMOJIS } from "~/utility/emojis.js";
import { avatarURL } from "~/utility/functions.js";
import { requireDiscordAuthentication } from "~/utility/functions.server.js";
import type { Route } from "./+types/me._index.js";

export const loader = async ({ context, request, url }: Route.LoaderArgs) => {
	const { discordUser } = requireDiscordAuthentication({ context, request, url });
	const userId = discordUser.id;
	const [skyProfile, catalogue, checklist, gifted, received] = await Promise.all([
		database
			.selectFrom("sky_profiles")
			.select(["name", "icon", "banner"])
			.where("user_id", "=", userId)
			.executeTakeFirst(),
		fetchCataloguePacket(database, userId),
		fetchChecklistPacket(database, userId),
		totalHearts(database, "user_id", userId),
		totalHearts(database, "giftee_id", userId),
	]);

	const now = skyNow();
	const data = new Set(catalogue?.data);

	return {
		discordUser,
		skyProfile,
		initialTimestamp: now.epochMilliseconds,
		progress: cataloguePercentage(catalogueProgress(catalogueItems(now), data)) ?? 0,
		wingBuffs: catalogueWingBuffs(data, { date: now }).owned,
		checklist: checklistProgress(checklist, now),
		gifted,
		received,
	};
};

export function headers() {
	return { "Cache-Control": "no-store" };
}

const PROFILE_ACTION_CLASS =
	"inline-flex items-center justify-center gap-1.5 rounded-lg border border-white/25 bg-slate-950/80 p-2 text-sm font-medium transition-colors hover:bg-slate-950 focus-visible:outline-2 focus-visible:outline-offset-2 sm:gap-2 sm:px-3";

const TOTAL_CLASS = "text-2xl font-semibold lg:text-3xl";

function SummaryCard({
	children,
	icon,
	title,
	to,
}: {
	children: ReactNode;
	icon: ReactNode;
	title: string;
	to: string;
}) {
	return (
		<section className="relative flex flex-col justify-between gap-3 rounded-xl border border-gray-200 bg-white p-4 shadow-sm transition-colors hover:border-gray-400 md:gap-5 lg:p-5 dark:border-gray-700 dark:bg-gray-900 dark:hover:border-gray-500">
			<h2>
				<Link
					className="group flex items-center gap-3 text-lg font-semibold wrap-anywhere hyphens-auto after:absolute after:inset-0 after:rounded-xl focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-blue-500"
					to={to}
				>
					{icon}
					{title}
					<ChevronRightIcon className="ml-auto size-4 shrink-0 text-gray-500 group-hover:text-gray-900 dark:text-gray-400 dark:group-hover:text-white" />
				</Link>
			</h2>
			{children}
		</section>
	);
}

export default function Me({ loaderData }: Route.ComponentProps) {
	const {
		discordUser,
		skyProfile,
		initialTimestamp,
		progress,
		wingBuffs,
		checklist,
		gifted,
		received,
	} = loaderData;
	const { i18n, t } = useTranslation();
	const cdn = useCDN();
	const currentTimestamp = useCurrentTimestamp(initialTimestamp);
	useSkyDailyResetRevalidator(currentTimestamp, initialTimestamp);

	const banner = skyProfile?.banner
		? cdn.skyProfileBannerURL(discordUser.id, skyProfile.banner)
		: null;
	const icon = skyProfile?.icon
		? cdn.skyProfileIconURL(discordUser.id, skyProfile.icon)
		: avatarURL(discordUser, { size: 256 });
	const hearts = [
		{ icon: GiftedHeartIcon, label: "heart.history-gifted", value: gifted },
		{ icon: ReceivedHeartIcon, label: "heart.history-received", value: received },
	] as const;

	return (
		<SitePage>
			<div className="mx-auto flex w-full max-w-5xl flex-col gap-5 text-gray-900 dark:text-gray-100">
				<h1 className="sr-only">{t("my-area", { ns: "general" })}</h1>

				<section className="relative isolate overflow-hidden rounded-xl bg-slate-900 text-white shadow-sm">
					{banner && (
						<div
							aria-hidden="true"
							className="aspect-17/6 w-full bg-cover bg-center md:absolute md:top-0 md:right-0 md:-z-10 md:h-full md:w-auto md:mask-l-from-40% lg:mask-l-from-70%"
							style={{ backgroundImage: `url(${banner})` }}
						/>
					)}
					<div
						className={clsx(
							"grid grid-cols-[auto_1fr] content-center items-center gap-4 p-4 sm:min-h-48 sm:gap-x-6 sm:gap-y-3 sm:p-8",
							!banner && "min-h-44 max-sm:gap-y-2 max-sm:pt-14 max-sm:pb-2",
						)}
					>
						<div
							aria-hidden="true"
							className="size-16 rounded-full bg-slate-700 bg-cover bg-center shadow-lg ring-3 ring-white/85 sm:row-span-2 sm:size-24"
							style={{ backgroundImage: `url(${icon})` }}
						/>
						<h2 className="min-w-0 text-2xl font-bold text-balance wrap-anywhere text-shadow-md text-shadow-slate-950/80 max-[380px]:text-xl sm:max-w-3/5 sm:text-3xl">
							{skyProfile?.name ?? discordUser.username}
						</h2>
						<Link
							className={clsx(PROFILE_ACTION_CLASS, "absolute top-3 right-3")}
							to="/me/settings"
						>
							<SettingsIcon className="size-4 shrink-0" />
							{t("settings.name", { ns: "features" })}
						</Link>
						<div className="col-span-2 flex flex-wrap items-center gap-2 sm:col-span-1">
							<Link className={PROFILE_ACTION_CLASS} to="/me/sky-profile">
								{skyProfile?.name ? (
									<PencilIcon className="size-4 shrink-0" />
								) : (
									<PlusIcon className="size-4 shrink-0" />
								)}
								{t(skyProfile?.name ? "sky-profile.edit" : "sky-profile.create", {
									ns: "features",
								})}
							</Link>
							{skyProfile?.name && (
								<Link className={PROFILE_ACTION_CLASS} to={`/sky-profiles/${discordUser.id}`}>
									<EyeIcon className="size-4 shrink-0" />
									{t("sky-profile.view", { ns: "features" })}
								</Link>
							)}
						</div>
					</div>
				</section>

				<div className="grid gap-4 tabular-nums md:grid-cols-3">
					<SummaryCard
						icon={<CatalogueIcon className="size-6 shrink-0 text-blue-600 dark:text-blue-400" />}
						title={t("catalogue.main-title", { ns: "features" })}
						to="/me/catalogue"
					>
						<div className="space-y-3 md:space-y-4">
							<div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
								<p aria-hidden="true" className={TOTAL_CLASS}>
									{progress}%
								</p>
								<Link
									className="relative flex items-center gap-1.5 rounded-md py-1 text-sm font-medium text-gray-600 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 dark:text-gray-300"
									to="/me/catalogue?view=wing-buffs"
								>
									<EmojiIcon className="size-5" emoji={MISCELLANEOUS_EMOJIS.WingBuff} />
									{t("catalogue.wing-buff-count", { ns: "features", count: wingBuffs })}
								</Link>
							</div>
							<ProgressBar
								label={t("catalogue.main-title", { ns: "features" })}
								percentage={progress}
							/>
						</div>
					</SummaryCard>
					<SummaryCard
						icon={
							<ChecklistIcon className="size-6 shrink-0 text-emerald-600 dark:text-emerald-400" />
						}
						title={t("checklist.title", { ns: "features" })}
						to="/me/checklist"
					>
						{checklist.total === 0 ? (
							<p className="text-gray-600 dark:text-gray-400">
								{t("checklist.none-available", { ns: "features" })}
							</p>
						) : (
							<div className="space-y-3 md:space-y-4">
								<p className="sr-only">
									{t("checklist.progress", { ns: "features", ...checklist })}
								</p>
								<p aria-hidden="true" className={TOTAL_CLASS}>
									{checklist.completed}
									<span className="text-xl font-medium text-gray-500 dark:text-gray-400">
										{" "}
										/ {checklist.total}
									</span>
								</p>
								<div aria-hidden="true" className="flex gap-1">
									{Array.from({ length: checklist.total }, (_, index) => (
										<span
											key={index}
											className={clsx(
												"h-2 flex-1 rounded-full",
												index < checklist.completed
													? "bg-emerald-500"
													: "bg-gray-200 dark:bg-gray-700",
											)}
										/>
									))}
								</div>
							</div>
						)}
					</SummaryCard>
					<SummaryCard
						icon={<HeartHistoryIcon className="size-6 shrink-0 text-rose-500 dark:text-rose-400" />}
						title={t("heart.history-title", { ns: "features" })}
						to="/me/heart-history"
					>
						<dl className="grid grid-cols-2 divide-x divide-gray-200 dark:divide-gray-700">
							{hearts.map(({ icon: Icon, label, value }) => (
								<div
									className="flex flex-col-reverse gap-1 wrap-anywhere last:pl-3 lg:last:pl-5"
									key={label}
								>
									<dt className="flex items-center gap-1.5 text-sm hyphens-auto text-gray-600 dark:text-gray-400">
										<Icon className="size-4 shrink-0" />
										{t(label, { ns: "features" })}
									</dt>
									<dd className={TOTAL_CLASS}>{value.toLocaleString(i18n.language)}</dd>
								</div>
							))}
						</dl>
					</SummaryCard>
				</div>
			</div>
		</SitePage>
	);
}
