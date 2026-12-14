import { useCallback } from "react";
import { type EventFamilyIds, skyEventFamilies } from "@thatskyapplication/utility";
import { renderCatalogueShareEventFamilyImage } from "~/utility/catalogue-share-event-family-image.js";
import type { CatalogueShareImageFrame } from "~/utility/catalogue-share-image.js";
import { CatalogueShareImage } from "./CatalogueShareImage";

export function CatalogueShareEventFamilyImage({
	data,
	familyId,
	locale,
	name,
}: {
	data: ReadonlySet<number>;
	familyId: EventFamilyIds;
	locale: string;
	name: string;
}) {
	const draw = useCallback(
		async (frame: CatalogueShareImageFrame) =>
			renderCatalogueShareEventFamilyImage({
				...frame,
				data,
				family: skyEventFamilies().get(familyId)!,
			}),
		[data, familyId],
	);

	return <CatalogueShareImage draw={draw} locale={locale} name={name} />;
}
