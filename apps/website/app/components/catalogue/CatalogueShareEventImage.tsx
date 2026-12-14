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
	now,
}: {
	data: ReadonlySet<number>;
	eventId: EventIds;
	locale: string;
	name: string;
	now: Temporal.ZonedDateTime;
}) {
	const draw = useCallback(
		async (frame: CatalogueShareImageFrame) =>
			renderCatalogueShareEventImage({ ...frame, data, event: skyEvents(now).get(eventId)! }),
		[data, eventId, now],
	);

	return <CatalogueShareImage draw={draw} locale={locale} name={name} now={now} />;
}
