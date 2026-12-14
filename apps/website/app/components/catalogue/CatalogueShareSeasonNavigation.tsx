import { useTranslation } from "react-i18next";
import { useSearchParams } from "react-router";
import { type SeasonIds, skySeasons } from "@thatskyapplication/utility";
import { ActionButton, ActionLink } from "~/components/ActionButton.js";
import { EmojiIcon } from "~/components/EmojiIcon.js";
import { SeasonIdToSeasonalEmoji } from "~/utility/emojis.js";

const EMOJI_CLASS = "h-4 w-4 shrink-0" as const;

export function CatalogueShareSeasonNavigation({
	now,
	seasonId,
}: {
	now: Temporal.ZonedDateTime;
	seasonId: SeasonIds;
}) {
	const { t } = useTranslation();
	const [searchParams] = useSearchParams();
	const seasonIds = [...skySeasons(now).keys()];
	const seasonIndex = seasonIds.indexOf(seasonId);

	const directions = [
		{
			key: "previous",
			label: t("catalogue.season-previous-season", { ns: "features" }),
			shortLabel: t("navigation-back", { ns: "general" }),
			targetSeasonId: seasonIds[seasonIndex - 1],
		},
		{
			key: "next",
			label: t("catalogue.season-next-season", { ns: "features" }),
			shortLabel: t("navigation-next", { ns: "general" }),
			targetSeasonId: seasonIds[seasonIndex + 1],
		},
	];

	return (
		<div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto">
			{directions.map(({ key, label, shortLabel, targetSeasonId }) => {
				const labels = (
					<>
						<span className="sm:hidden">{shortLabel}</span>
						<span className="hidden sm:inline">{label}</span>
					</>
				);

				if (targetSeasonId === undefined) {
					return (
						<ActionButton disabled key={key} variant="secondary">
							{labels}
						</ActionButton>
					);
				}

				const emoji = SeasonIdToSeasonalEmoji[targetSeasonId];
				const targetSearchParams = new URLSearchParams(searchParams);
				targetSearchParams.set("season", String(targetSeasonId));

				return (
					<ActionLink
						key={key}
						preventScrollReset
						replace
						to={`?${targetSearchParams}`}
						variant="secondary"
					>
						{emoji ? <EmojiIcon className={EMOJI_CLASS} emoji={emoji} /> : null}
						{labels}
					</ActionLink>
				);
			})}
		</div>
	);
}
