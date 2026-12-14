import { cataloguePercentage, catalogueProgress, type Event } from "@thatskyapplication/utility";
import {
	BANNER_HEIGHT,
	backdropLayout,
	balancedRows,
	type CatalogueShareImageOptions,
	canvasContext,
	drawBackdrop,
	drawCard,
	drawFrame,
	drawItemRows,
	EVENT_PIXEL_RATIO,
	encodeImageFile,
	itemSlots,
	loadEventAssets,
	MARGIN,
	placeShelfItems,
	resizeCanvas,
	rowsHeight,
	SHELF_ITEM_GAP,
	SHELF_ROW_GAP,
} from "~/utility/catalogue-share-image.js";

const BANNER_ASPECT_RATIO = 3 as const;
const CONTENT_WIDTH = BANNER_HEIGHT * BANNER_ASPECT_RATIO - MARGIN * 2;
const CARD_PADDING = 40 as const;
const ITEM_SCALE = 1.6 as const;
const ITEMS_WIDTH = (CONTENT_WIDTH - CARD_PADDING * 2) / ITEM_SCALE;

interface CatalogueShareEventImageOptions extends CatalogueShareImageOptions {
	event: Event;
}

export async function renderCatalogueShareEventImage(options: CatalogueShareEventImageOptions) {
	const { data, event, fileName, fontFamily, localisation } = options;
	const items = placeShelfItems(event.offer, data, localisation);
	const { backdrop, frameImages, images } = await loadEventAssets(options, [event], items);
	const canvas = document.createElement("canvas");
	const context = canvasContext(canvas);
	const rows = balancedRows(itemSlots(context, items, fontFamily), SHELF_ITEM_GAP, ITEMS_WIDTH);
	const { contentTop, headerTop } = backdropLayout(backdrop);
	const cardHeight = CARD_PADDING * 2 + rowsHeight(rows, SHELF_ROW_GAP) * ITEM_SCALE;
	const contentBottom = contentTop + cardHeight;
	const percentage = cataloguePercentage(catalogueProgress(event.offer, data));
	resizeCanvas(canvas, CONTENT_WIDTH, contentBottom, EVENT_PIXEL_RATIO);
	drawBackdrop(context, backdrop);
	drawFrame(context, options, frameImages, percentage, contentBottom, headerTop);
	drawCard(context, MARGIN, contentTop, CONTENT_WIDTH, cardHeight);
	context.translate(MARGIN + CARD_PADDING, contentTop + CARD_PADDING);
	context.scale(ITEM_SCALE, ITEM_SCALE);
	drawItemRows(context, rows, images, fontFamily, 0, 0, ITEMS_WIDTH);
	return encodeImageFile(canvas, fileName);
}
