import { useTranslation } from "react-i18next";
import { Link, useSearchParams } from "react-router";
import {
	friendshipTreeToItems,
	friendshipTreeVariants,
	type SeasonIds,
	skySeasons,
} from "@thatskyapplication/utility";
import { EmojiIcon } from "~/components/EmojiIcon.js";
import { ExternalLink } from "~/components/ExternalLink";
import { SkeletonText } from "~/components/SkeletonText.js";
import { seasonFriendshipTrees, seasonItemsOutsideFriendshipTrees } from "~/utility/catalogue.js";
import { SeasonIdToSeasonalEmoji } from "~/utility/emojis.js";
import { SUBSECTION_HEADING_CLASS, NOTE_CLASS } from "~/utility/styles.js";
import type { DateTimeLabels } from "~/utility/time.js";
import { Tooltip } from "../Tooltip";
import { BackButton } from "./BackButton";
import { Breadcrumb } from "./Breadcrumb";
import { CatalogueShareDialogue } from "./CatalogueShareDialogue";
import { CatalogueShareSeasonImage } from "./CatalogueShareSeasonImage";
import { CatalogueShareSeasonNavigation } from "./CatalogueShareSeasonNavigation";
import { EverythingButton } from "./EverythingButton";
import { FriendshipTreeCarousel } from "./FriendshipTreeCarousel";
import { FriendshipTreeToggle } from "./FriendshipTreeToggle";
import { ItemChecklist } from "./ItemChecklist";
import { RemainingCostList } from "./RemainingCostList";
import { SpiritTreeColumn } from "./SpiritTreeColumn";

export function SeasonView({
	data,
	dateTimeLabels,
	locale,
	now,
	seasonId,
	showEverythingButton,
	timeZoneEstimated,
}: {
	data: ReadonlySet<number>;
	dateTimeLabels: DateTimeLabels;
	locale: string;
	now: Temporal.ZonedDateTime;
	seasonId: SeasonIds;
	showEverythingButton: boolean;
	timeZoneEstimated: boolean;
}) {
	const { t } = useTranslation();
	const [searchParams] = useSearchParams();
	const seasons = skySeasons(now);
	const season = seasons.get(seasonId)!;
	const hasFriendshipTreeToggle = season.spiritsWithGuide.some(
		(spirit) => friendshipTreeVariants(spirit).length > 1,
	);
	const seasonal = hasFriendshipTreeToggle && searchParams.get("tree") === "seasonal";
	const seasonEmoji = SeasonIdToSeasonalEmoji[season.id];
	const trees = seasonFriendshipTrees(season, seasonal);
	const spiritTreeColumns = [];

	const timeRange = t("time-range", {
		ns: "general",
		start: dateTimeLabels[season.start.epochMilliseconds],
		end: dateTimeLabels[season.end.epochMilliseconds],
	});

	for (const { spirit, tree } of trees) {
		spiritTreeColumns.push(
			<SpiritTreeColumn data={data} key={spirit.id} locale={locale} spirit={spirit} tree={tree} />,
		);
	}

	const itemsOutsideTrees = seasonItemsOutsideFriendshipTrees(season, trees);

	const items = [...trees.flatMap(({ tree }) => friendshipTreeToItems(tree)), ...itemsOutsideTrees];

	return (
		<>
			<Breadcrumb
				current={t(`seasons.${season.id}`, { ns: "general" })}
				trail={[
					{ label: t("catalogue.main-title", { ns: "features" }), to: "/me/catalogue" },
					{ label: t("season-plural", { ns: "general" }), to: "?view=seasons" },
				]}
			/>

			<div className="flex flex-wrap items-center gap-1.5">
				{seasons.map((option) => {
					const emoji = SeasonIdToSeasonalEmoji[option.id];

					if (!emoji) {
						return null;
					}

					const name = t(`seasons.${option.id}`, { ns: "general" });

					if (option.id === season.id) {
						return (
							<Tooltip content={name} key={option.id}>
								<span
									aria-current="page"
									aria-label={name}
									className="rounded-lg bg-gray-200 p-1.5 ring-2 ring-gray-400 dark:bg-gray-700 dark:ring-gray-500"
									role="img"
								>
									<EmojiIcon className="h-6 w-6" emoji={emoji} />
								</span>
							</Tooltip>
						);
					}

					return (
						<Tooltip content={name} key={option.id}>
							<Link
								aria-label={name}
								className="rounded-lg p-1.5 transition-colors hover:bg-gray-100 dark:hover:bg-gray-800"
								to={`?view=season&season=${option.id}`}
							>
								<EmojiIcon className="h-6 w-6" emoji={emoji} />
							</Link>
						</Tooltip>
					);
				})}
			</div>

			<div className="flex flex-wrap items-start justify-between gap-3">
				<div>
					<h1 className="inline-flex items-center gap-2 text-2xl font-bold text-gray-900 dark:text-gray-100">
						{seasonEmoji ? <EmojiIcon className="h-6 w-6" emoji={seasonEmoji} /> : null}
						<ExternalLink href={t(`season-wiki.${season.id}`, { ns: "general" })} icon>
							{t(`seasons.${season.id}`, { ns: "general" })}
						</ExternalLink>
					</h1>
					<p className={NOTE_CLASS}>
						{timeZoneEstimated ? <SkeletonText>{timeRange}</SkeletonText> : timeRange}
					</p>
				</div>
				<CatalogueShareDialogue>
					<CatalogueShareSeasonImage
						data={data}
						locale={locale}
						navigation={<CatalogueShareSeasonNavigation now={now} seasonId={season.id} />}
						now={now}
						seasonId={season.id}
						seasonal={seasonal}
					/>
				</CatalogueShareDialogue>
			</div>

			{hasFriendshipTreeToggle && (
				<FriendshipTreeToggle search={`?view=season&season=${season.id}`} seasonal={seasonal} />
			)}

			<RemainingCostList data={data} items={items} locale={locale} />

			<FriendshipTreeCarousel key={season.id}>{spiritTreeColumns}</FriendshipTreeCarousel>

			{itemsOutsideTrees.length > 0 && (
				<div className="flex flex-col gap-2">
					<h2 className={SUBSECTION_HEADING_CLASS}>{t("catalogue.items", { ns: "features" })}</h2>
					<ItemChecklist data={data} items={itemsOutsideTrees} locale={locale} />
				</div>
			)}

			{showEverythingButton && <EverythingButton data={data} items={items} />}

			<BackButton to="?view=seasons" />
		</>
	);
}
