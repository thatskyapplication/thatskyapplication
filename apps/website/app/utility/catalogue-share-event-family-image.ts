import {
	cataloguePercentage,
	catalogueProgress,
	type EventFamily,
} from "@thatskyapplication/utility";
import {
	backdropLayout,
	balancedRows,
	CARD_GAP,
	type CatalogueShareImageOptions,
	canvasContext,
	drawBackdrop,
	drawFrame,
	drawItemCardRows,
	EVENT_PIXEL_RATIO,
	encodeImageFile,
	headerWidth,
	itemCard,
	loadEventAssets,
	placeItemShelf,
	resizeCanvas,
	rowsHeight,
	SHELF_ITEM_GAP,
} from "~/utility/catalogue-share-image.js";

const MINIMUM_CONTENT_WIDTH = 1000 as const;
const PREFERRED_CONTENT_WIDTH = 1392 as const;
const MAXIMUM_CONTENT_WIDTH = 1746 as const;

interface CatalogueShareEventFamilyImageOptions extends CatalogueShareImageOptions {
	family: EventFamily;
}

export async function renderCatalogueShareEventFamilyImage(
	options: CatalogueShareEventFamilyImageOptions,
) {
	const { data, family, fileName, fontFamily, localisation } = options;

	const shelves = family.occurrences
		.filter((event) => event.offer.length > 0)
		.map((event) => placeItemShelf(String(event.start.year), event.offer, data, localisation));

	const { backdrop, frameImages, images } = await loadEventAssets(
		options,
		family.occurrences,
		shelves.flatMap((shelf) => shelf.items),
	);

	const canvas = document.createElement("canvas");
	const context = canvasContext(canvas);

	const cards = shelves.map((shelf) =>
		itemCard(context, shelf, SHELF_ITEM_GAP, fontFamily, MAXIMUM_CONTENT_WIDTH),
	);

	const cardWidths = cards.map((card) => card.width);

	const singleRowWidth = cardWidths.reduce(
		(total, cardWidth) => total + cardWidth,
		CARD_GAP * (cards.length - 1),
	);

	const contentWidth = Math.min(
		Math.max(
			MINIMUM_CONTENT_WIDTH,
			headerWidth(context, options),
			...cardWidths,
			Math.min(singleRowWidth, PREFERRED_CONTENT_WIDTH),
		),
		MAXIMUM_CONTENT_WIDTH,
	);

	const rows = balancedRows(cards, CARD_GAP, contentWidth);
	const { contentTop, headerTop } = backdropLayout(backdrop);
	const contentBottom = contentTop + rowsHeight(rows, CARD_GAP);
	const percentage = cataloguePercentage(catalogueProgress(family.offer, data));
	resizeCanvas(canvas, contentWidth, contentBottom, EVENT_PIXEL_RATIO);
	drawBackdrop(context, backdrop);
	drawFrame(context, options, frameImages, percentage, contentBottom, headerTop);
	await drawItemCardRows(context, rows, images, fontFamily, contentTop, contentWidth);
	return encodeImageFile(canvas, fileName);
}
