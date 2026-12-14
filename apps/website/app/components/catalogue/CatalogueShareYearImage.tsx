import { useCallback } from "react";
import { useTranslation } from "react-i18next";
import type { CatalogueShareImageFrame } from "~/utility/catalogue-share-image.js";
import { renderCatalogueShareYearImage } from "~/utility/catalogue-share-year-image.js";
import { CatalogueShareImage } from "./CatalogueShareImage";

export function CatalogueShareYearImage({
	data,
	locale,
	now,
	year,
}: {
	data: ReadonlySet<number>;
	locale: string;
	now: Temporal.ZonedDateTime;
	year: number;
}) {
	const { t } = useTranslation();
	const heading = t("catalogue.share-image-year", { ns: "features", year });

	const draw = useCallback(
		async (frame: CatalogueShareImageFrame) =>
			renderCatalogueShareYearImage({ ...frame, data, fileName: heading, heading, now, year }),
		[data, heading, now, year],
	);

	return <CatalogueShareImage draw={draw} locale={locale} name={String(year)} now={now} />;
}
