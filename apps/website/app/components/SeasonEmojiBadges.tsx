import { useTranslation } from "react-i18next";
import { Link } from "react-router";
import { isSeasonId } from "@thatskyapplication/utility";
import { EmojiIcon } from "~/components/EmojiIcon.js";
import { Toggletip } from "~/components/Toggletip.js";
import { SeasonIdToSeasonalEmoji } from "~/utility/emojis.js";

export function SeasonEmojiBadges({
	catalogueLinks = false,
	className,
	emojiClassName,
	seasons,
}: {
	catalogueLinks?: boolean;
	className: string;
	emojiClassName: string;
	seasons: readonly number[];
}) {
	const { t } = useTranslation();

	return (
		<div className={className}>
			{seasons
				.filter((season) => isSeasonId(season))
				.sort((a, b) => a - b)
				.map((season) => {
					const seasonEmoji = SeasonIdToSeasonalEmoji[season];

					if (!seasonEmoji) {
						return null;
					}

					const seasonName = t(`seasons.${season}`, { ns: "general" });

					return catalogueLinks ? (
						<Toggletip
							content={
								<Link className="regular-link" to={`/me/catalogue?view=season&season=${season}`}>
									{seasonName}
								</Link>
							}
							key={season}
						>
							<button aria-label={seasonName} type="button">
								<EmojiIcon className={emojiClassName} emoji={seasonEmoji} />
							</button>
						</Toggletip>
					) : (
						<EmojiIcon
							className={emojiClassName}
							emoji={seasonEmoji}
							key={season}
							label={`${seasonName} icon.`}
						/>
					);
				})}
		</div>
	);
}
