import { useCallback } from "react";
import { type EventIds, skyEvents } from "@thatskyapplication/utility";
import { renderCatalogueShareEventImage } from "~/utility/catalogue-share-event-image.js";
import type { CatalogueShareImageFrame } from "~/utility/catalogue-share-image.js";
import { CatalogueShareImage } from "./CatalogueShareImage";

export function CatalogueShareEventImage({
	data,
	eventId,
	locale,
	name,
}: {
	data: ReadonlySet<number>;
	eventId: EventIds;
	locale: string;
	name: string;
}) {
	const draw = useCallback(
		async (frame: CatalogueShareImageFrame) =>
			renderCatalogueShareEventImage({ ...frame, data, event: skyEvents().get(eventId)! }),
		[data, eventId],
	);

	return <CatalogueShareImage draw={draw} locale={locale} name={name} />;
}
