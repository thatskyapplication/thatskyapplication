import { clsx } from "clsx";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Link, useFetcher } from "react-router";
import {
	CLOTHING_SHOP,
	catalogueEventItems,
	catalogueItems,
	cataloguePercentage,
	catalogueProgress,
	catalogueSeasonItems,
	catalogueSpiritItems,
	catalogueWingBuffs,
	type Emoji,
	type Item,
	KINGDOM,
	LOYALTY,
	NESTING_WORKSHOP,
	resolveReturningSpirits,
	resolveTravellingSpirit,
	SECRET_AREA,
	STARTER_PACKS,
	skyCurrentEvents,
	skyCurrentSeason,
	skyEvents,
	skySeasons,
	CatalogueCollection,
	CatalogueCollectionToLocaleKey,
} from "@thatskyapplication/utility";
import { EmojiIcon } from "~/components/EmojiIcon.js";
import { ChevronRightIcon, ReceiptIcon } from "~/components/InterfaceIcons.js";
import { CARD_CLASS, eventAnchor, LINK_CARD_CLASS } from "~/utility/catalogue.js";
import {
	EventIdToEventTicketEmoji,
	MISCELLANEOUS_EMOJIS,
	SeasonIdToSeasonalEmoji,
} from "~/utility/emojis.js";
import { PAGE_TITLE_CLASS } from "~/utility/styles.js";
import { CatalogueIntroduction } from "./CatalogueIntroduction";
import { CatalogueSearch } from "./CatalogueSearch";
import { CatalogueShareDialogue } from "./CatalogueShareDialogue";
import { CatalogueShareYearImage } from "./CatalogueShareYearImage";
import { SectionCard } from "./SectionCard";

export function StartView({
	data,
	displayIntroduction,
	locale,
	now,
	showEverythingButton,
}: {
	data: ReadonlySet<number>;
	displayIntroduction: boolean;
	locale: string;
	now: Temporal.ZonedDateTime;
	showEverythingButton: boolean;
}) {
	const { t } = useTranslation();
	const fetcher = useFetcher();

	const optimisticShowEverythingButton = fetcher.formData
		? fetcher.formData.get("enabled") === "true"
		: showEverythingButton;

	const currentSeason = skyCurrentSeason(now);
	const currentEvents = skyCurrentEvents(now);
	const travellingSpirit = resolveTravellingSpirit(now);
	const returningSpirits = resolveReturningSpirits(now);
	const latestYear = skySeasons(now).last()!.start.year;

	const overallProgress = useMemo(
		() => cataloguePercentage(catalogueProgress(catalogueItems(now), data)),
		[data, now],
	);
	const wingBuffs = useMemo(() => catalogueWingBuffs(data, { date: now }), [data, now]);

	const sections = useMemo(() => {
		const percentage = (items: readonly Item[]) =>
			cataloguePercentage(catalogueProgress(items, data));

		return [
			{
				percentage: percentage(catalogueSpiritItems(KINGDOM.standardSpirits.values())),
				title: t("catalogue.standard-spirits", { ns: "features" }),
				to: "?view=realms",
			},
			{
				percentage: percentage(catalogueSpiritItems(KINGDOM.elderSpirits.values())),
				title: t("catalogue.elders", { ns: "features" }),
				to: "?view=elders",
			},
			{
				percentage: percentage(catalogueSeasonItems(skySeasons(now).values())),
				title: t("season-plural", { ns: "general" }),
				to: "?view=seasons",
			},
			{
				percentage: percentage(catalogueEventItems(skyEvents(now).values())),
				title: t("events", { ns: "general" }),
				to: "?view=events",
			},
			{
				percentage: percentage(STARTER_PACKS.items),
				title: t("catalogue.starter-packs", { ns: "features" }),
				to: "?view=starter-packs",
			},
			{
				percentage: percentage(SECRET_AREA.items),
				title: t("catalogue.secret-area", { ns: "features" }),
				to: "?view=secret-area",
			},
			{
				percentage: percentage(CLOTHING_SHOP.items),
				title: t("catalogue.clothing-shop", { ns: "features" }),
				to: "?view=clothing-shop",
			},
			{
				percentage: percentage(NESTING_WORKSHOP.items),
				title: t(CatalogueCollectionToLocaleKey[CatalogueCollection.NestingWorkshop]),
				to: "?view=nesting-workshop",
			},
			{
				percentage: percentage(LOYALTY.items),
				title: t("catalogue.loyalty", { ns: "features" }),
				to: "?view=loyalty",
			},
		];
	}, [data, now, t]);

	const quickAccess: { emoji: Emoji | null | undefined; label: string; to: string }[] = [];

	if (currentSeason) {
		quickAccess.push({
			emoji: SeasonIdToSeasonalEmoji[currentSeason.id],
			label: t(`seasons.${currentSeason.id}`, { ns: "general" }),
			to: `?view=season&season=${currentSeason.id}`,
		});
	}

	for (const event of currentEvents.values()) {
		quickAccess.push({
			emoji: EventIdToEventTicketEmoji[event.id],
			label: t(event.name, { ns: "general" }),
			to: `?view=event-family&family=${event.family}#${eventAnchor(event.id)}`,
		});
	}

	if (travellingSpirit) {
		quickAccess.push({
			emoji: SeasonIdToSeasonalEmoji[travellingSpirit.seasonId],
			label: t("travelling-spirit", { ns: "general" }),
			to: `?view=spirit&spirit=${travellingSpirit.id}`,
		});
	}

	if (returningSpirits) {
		const sharedSeason = KINGDOM.commonSeasonOf(returningSpirits.keys());

		quickAccess.push({
			emoji: sharedSeason ? SeasonIdToSeasonalEmoji[sharedSeason.id] : undefined,
			label: t("returning-spirits", { ns: "general" }),
			to: "?view=returning-spirits",
		});
	}

	return (
		<>
			<header className="flex flex-wrap items-center justify-between gap-3">
				<div>
					<div className="flex items-center gap-1">
						<h1 className={clsx(PAGE_TITLE_CLASS, "text-gray-900 dark:text-gray-100")}>
							{t("catalogue.main-title", { ns: "features" })}
						</h1>
						<CatalogueIntroduction highlight={displayIntroduction} />
					</div>
					<p className="mt-1 text-base text-gray-600 tabular-nums dark:text-gray-400">
						{t("catalogue.total-progress", { ns: "features", progress: overallProgress ?? 0 })}
					</p>
				</div>
				<CatalogueShareDialogue
					label={t("catalogue.share-image-year", { ns: "features", year: latestYear })}
					primary
				>
					<CatalogueShareYearImage data={data} locale={locale} now={now} year={latestYear} />
				</CatalogueShareDialogue>
			</header>

			<CatalogueSearch now={now} />

			{quickAccess.length > 0 && (
				<div className="flex flex-wrap gap-2">
					{quickAccess.map(({ emoji, label, to }) => (
						<Link
							className="inline-flex items-center gap-2 rounded-full border border-gray-200 bg-gray-100 px-3 py-1.5 text-sm font-medium text-gray-900 transition-colors hover:bg-gray-200 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100 dark:hover:bg-gray-800"
							key={to}
							to={to}
						>
							{emoji ? <EmojiIcon emoji={emoji} /> : null}
							{label}
						</Link>
					))}
				</div>
			)}

			<div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 md:max-lg:[&>*:nth-child(odd):last-child]:col-span-2">
				{sections.map((section) => (
					<SectionCard key={section.to} {...section} />
				))}
			</div>

			<Link className={clsx(LINK_CARD_CLASS, "flex items-center gap-3")} to="?view=wing-buffs">
				<EmojiIcon className="size-7" emoji={MISCELLANEOUS_EMOJIS.WingBuff} />
				<div className="flex flex-1 flex-wrap items-center justify-between gap-x-4 gap-y-1 tabular-nums">
					<span className="font-semibold text-gray-900 dark:text-gray-100">
						{t("catalogue.wing-buff-count", { ns: "features", count: wingBuffs.owned })}
					</span>
					<div className="flex flex-wrap gap-x-4 gap-y-0.5 text-sm text-gray-600 dark:text-gray-400">
						{wingBuffs.sections.map(({ title, owned, total }) => (
							<span key={title}>
								{t(title, { ns: "features" })}{" "}
								<span className="font-medium text-gray-900 dark:text-gray-100">
									{owned}/{total}
								</span>
							</span>
						))}
					</div>
				</div>
				<ChevronRightIcon className="size-4 shrink-0 text-gray-600 dark:text-gray-400" />
			</Link>

			<Link
				className="inline-flex w-fit items-center gap-2 rounded-lg border border-gray-200 bg-gray-100 px-4 py-2.5 text-sm font-medium text-gray-900 transition-colors hover:bg-gray-100/50 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100 dark:hover:bg-gray-900/50"
				to="?view=total-spent"
			>
				<ReceiptIcon className="h-4 w-4 text-gray-600 dark:text-gray-400" />
				{t("catalogue.total-spent", { ns: "features" })}
				<ChevronRightIcon className="h-4 w-4 text-gray-600 dark:text-gray-400" />
			</Link>

			<div className={clsx(CARD_CLASS, "flex flex-wrap items-center justify-between gap-3")}>
				<p className="text-sm text-gray-600 dark:text-gray-400">
					{t("catalogue.settings-everything", { ns: "features" })}
				</p>
				<fetcher.Form method="post">
					<input name="intent" type="hidden" value="settings-everything" />
					<input name="enabled" type="hidden" value={String(!optimisticShowEverythingButton)} />
					<button
						className={clsx(
							"rounded-md px-3 py-1.5 text-sm font-medium text-white transition-colors",
							optimisticShowEverythingButton
								? "bg-red-600 hover:bg-red-700"
								: "bg-green-600 hover:bg-green-700",
						)}
						type="submit"
					>
						{optimisticShowEverythingButton
							? t("catalogue.settings-button-label-disable", { ns: "features" })
							: t("catalogue.settings-button-label-enable", { ns: "features" })}
					</button>
				</fetcher.Form>
			</div>
		</>
	);
}
