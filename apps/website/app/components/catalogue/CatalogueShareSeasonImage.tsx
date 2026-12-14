import { type ReactNode, useCallback } from "react";
import { useTranslation } from "react-i18next";
import { type SeasonIds, skySeasons } from "@thatskyapplication/utility";
import {
	type CatalogueShareImageFrame,
	renderCatalogueShareSeasonImage,
} from "~/utility/catalogue-share-image.js";
import { CatalogueShareImage } from "./CatalogueShareImage";

export function CatalogueShareSeasonImage({
	data,
	locale,
	navigation,
	now,
	seasonId,
	seasonal,
}: {
	data: ReadonlySet<number>;
	locale: string;
	navigation?: ReactNode;
	now: Temporal.ZonedDateTime;
	seasonId: SeasonIds;
	seasonal: boolean;
}) {
	const { t } = useTranslation();

	const draw = useCallback(
		async (frame: CatalogueShareImageFrame) =>
			renderCatalogueShareSeasonImage({
				...frame,
				data,
				season: skySeasons(now).get(seasonId)!,
				seasonal,
			}),
		[data, now, seasonId, seasonal],
	);

	return (
		<CatalogueShareImage
			draw={draw}
			locale={locale}
			name={t(`seasons.${seasonId}`, { ns: "general" })}
			navigation={navigation}
			now={now}
		/>
	);
}
