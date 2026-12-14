import {
	catalogueEventItems,
	cataloguePercentage,
	catalogueProgress,
	catalogueSeasonItems,
	type Season,
	SeasonId,
	type SeasonIds,
	type Snowflake,
	skyEvents,
	skySeasons,
} from "@thatskyapplication/utility";
import {
	BOTTOM_GLOW,
	balancedRows,
	CARD_GAP,
	CARD_RADIUS,
	type CatalogueShareImageOptions,
	CONTENT_TOP,
	canvasContext,
	collectShelfItemEmojiIds,
	DIMMED_ITEM_OPACITY,
	drawCard,
	drawCoveringImage,
	drawFrame,
	drawGlowBackground,
	drawItemCardRows,
	drawLabel,
	drawProgressBar,
	emojiImages,
	encodeImageFile,
	FOOTER_PADDING_BOTTOM,
	FOOTER_PADDING_TOP,
	FOOTER_PADDING_X,
	itemCard,
	LABEL_HEIGHT,
	loadEventArtwork,
	loadFrameImages,
	loadSeasonBackdrop,
	MARGIN,
	PANEL_CARD_STYLE,
	placeItemShelf,
	progressLabel,
	resizeCanvas,
	rowsHeight,
	type SeasonBackdrop,
	shelfItemPieces,
	tintColour,
} from "~/utility/catalogue-share-image.js";

const CONTENT_WIDTH = 1746 as const;
const ITEM_GAP = 16 as const;
const SEASON_ART_MINIMUM_HEIGHT = 236 as const;
const SEASON_ART_MAXIMUM_ASPECT_RATIO = 3.7 as const;
const SEASON_CAPTION_HEIGHT = FOOTER_PADDING_TOP + LABEL_HEIGHT + FOOTER_PADDING_BOTTOM;
const SEASON_ITEM_ICON_SIZE = 28 as const;
const SEASON_ITEM_GAP = 6 as const;
const ITEM_EMOJI_SOURCE_SIZE = 64 as const;

const SEASON_ART_FOCUS: Partial<Record<SeasonIds, number>> = {
	[SeasonId.Lightmending]: 0.6,
	[SeasonId.DearVanGogh]: 0,
	[SeasonId.Pearl]: 0.6,
};

const SEASON_EMOJI_SIZE = 112 as const;
const SEASON_GLOW = { alpha: 0.5, lightness: 0.42, y: 0 } as const;
const SEASON_GLOW_RADIUS = 1.3 as const;

interface CatalogueShareYearImageOptions extends CatalogueShareImageOptions {
	now: Temporal.ZonedDateTime;
	year: number;
}

interface SeasonCardLayout {
	artHeight: number;
	columns: number;
	height: number;
	width: number;
	x: number;
	y: number;
}

function drawSeasonArt(
	context: CanvasRenderingContext2D,
	seasonId: SeasonIds,
	{ artwork, emoji, tint }: SeasonBackdrop,
	x: number,
	y: number,
	width: number,
	height: number,
) {
	context.save();
	context.beginPath();
	context.roundRect(x, y, width, height, [CARD_RADIUS, CARD_RADIUS, 0, 0]);
	context.clip();

	if (artwork) {
		drawCoveringImage(context, artwork, x, y, width, height, SEASON_ART_FOCUS[seasonId]);
	} else {
		context.fillStyle = tintColour(tint, SEASON_GLOW.lightness, SEASON_GLOW.alpha, 1);
		context.fillRect(x, y, width, height);

		if (emoji) {
			context.drawImage(
				emoji,
				x + (width - SEASON_EMOJI_SIZE) / 2,
				y + (height - SEASON_EMOJI_SIZE) / 2,
				SEASON_EMOJI_SIZE,
				SEASON_EMOJI_SIZE,
			);
		}
	}

	context.restore();
}

function seasonItemColumns(cardWidth: number) {
	return Math.floor(
		(cardWidth - FOOTER_PADDING_X * 2 + SEASON_ITEM_GAP) /
			(SEASON_ITEM_ICON_SIZE + SEASON_ITEM_GAP),
	);
}

function seasonItemsHeight(count: number, columns: number) {
	const rowCount = Math.ceil(count / columns);
	return rowCount * SEASON_ITEM_ICON_SIZE + (rowCount - 1) * SEASON_ITEM_GAP;
}

function drawSeasonItems(
	context: CanvasRenderingContext2D,
	pieces: ReturnType<typeof shelfItemPieces>,
	images: ReadonlyMap<Snowflake, ImageBitmap>,
	{ columns, width, x }: SeasonCardLayout,
	y: number,
) {
	const left =
		x + (width - (columns * SEASON_ITEM_ICON_SIZE + (columns - 1) * SEASON_ITEM_GAP)) / 2;

	for (const [index, { dimmed, emojiId }] of pieces.entries()) {
		context.save();
		context.globalAlpha = dimmed ? DIMMED_ITEM_OPACITY : 1;

		context.drawImage(
			images.get(emojiId)!,
			left + (index % columns) * (SEASON_ITEM_ICON_SIZE + SEASON_ITEM_GAP),
			y + Math.floor(index / columns) * (SEASON_ITEM_ICON_SIZE + SEASON_ITEM_GAP),
			SEASON_ITEM_ICON_SIZE,
			SEASON_ITEM_ICON_SIZE,
		);

		context.restore();
	}
}

function drawSeasonCard(
	context: CanvasRenderingContext2D,
	season: Season,
	backdrop: SeasonBackdrop,
	pieces: ReturnType<typeof shelfItemPieces>,
	images: ReadonlyMap<Snowflake, ImageBitmap>,
	{ data, fontFamily, localisation }: CatalogueShareYearImageOptions,
	layout: SeasonCardLayout,
) {
	const { artHeight, height, width, x, y } = layout;
	const name = localisation.t(`seasons.${season.id}`, { ns: "general" });
	const percentage = cataloguePercentage(catalogueProgress(catalogueSeasonItems([season]), data));
	const artBottom = y + artHeight;

	drawCard(context, x, y, width, height, PANEL_CARD_STYLE);

	drawSeasonArt(context, season.id, backdrop, x, y, width, artHeight);
	drawProgressBar(context, percentage, x, artBottom, width);

	drawLabel(
		context,
		progressLabel(name, percentage, localisation),
		name,
		fontFamily,
		x + width / 2,
		artBottom + FOOTER_PADDING_TOP + LABEL_HEIGHT / 2,
		width - FOOTER_PADDING_X * 2,
	);

	drawSeasonItems(context, pieces, images, layout, artBottom + SEASON_CAPTION_HEIGHT);
}

export async function renderCatalogueShareYearImage(options: CatalogueShareYearImageOptions) {
	const { data, fileName, fontFamily, localisation, now, year } = options;
	const seasons = [
		...skySeasons(now)
			.filter((season) => season.start.year === year)
			.values(),
	];

	const events = skyEvents(now).filter(
		(event) => event.start.year === year && event.offer.length > 0,
	);

	const shelves = events.map((event) =>
		placeItemShelf(
			localisation.t(event.name, { ns: "general" }),
			event.offer.map((item) => ({ ...item, cost: null })),
			data,
			localisation,
		),
	);

	const seasonPieces = seasons.map((season) =>
		catalogueSeasonItems([season]).flatMap((item) => shelfItemPieces(item, data)),
	);

	const emojiIds = new Set<Snowflake>();

	for (const shelf of shelves) {
		collectShelfItemEmojiIds(shelf.items, emojiIds);
	}

	for (const { emojiId } of seasonPieces.flat()) {
		emojiIds.add(emojiId);
	}

	const [backdrops, frameImages, images, eventArtworks] = await Promise.all([
		Promise.all(seasons.map((season) => loadSeasonBackdrop(season.id))),
		loadFrameImages(options),
		emojiImages(emojiIds, options.signal, ITEM_EMOJI_SOURCE_SIZE),
		Promise.all(events.map((event) => loadEventArtwork(event))),
	]);

	const canvas = document.createElement("canvas");
	const context = canvasContext(canvas);
	const eventArtworkStrip = eventArtworks.some((artwork) => artwork !== null);

	const rows = balancedRows(
		shelves.map((shelf, index) =>
			itemCard(
				context,
				shelf,
				ITEM_GAP,
				fontFamily,
				CONTENT_WIDTH,
				eventArtworks[index],
				eventArtworkStrip,
			),
		),
		CARD_GAP,
		CONTENT_WIDTH,
	);

	const seasonCardWidth = (CONTENT_WIDTH - CARD_GAP * (seasons.length - 1)) / seasons.length;

	const seasonArtHeight = Math.max(
		SEASON_ART_MINIMUM_HEIGHT,
		Math.round(seasonCardWidth / SEASON_ART_MAXIMUM_ASPECT_RATIO),
	);

	const seasonItemColumnCount = seasonItemColumns(seasonCardWidth);

	const seasonCardHeight =
		seasonArtHeight +
		SEASON_CAPTION_HEIGHT +
		Math.max(
			...seasonPieces.map((pieces) => seasonItemsHeight(pieces.length, seasonItemColumnCount)),
		) +
		FOOTER_PADDING_BOTTOM;

	const seasonsBottom = CONTENT_TOP + seasonCardHeight;
	const eventsTop = seasonsBottom + CARD_GAP;
	const contentBottom = rows.length > 0 ? eventsTop + rowsHeight(rows, CARD_GAP) : seasonsBottom;

	const percentage = cataloguePercentage(
		catalogueProgress(
			[...catalogueSeasonItems(seasons), ...catalogueEventItems(events.values())],
			data,
		),
	);

	resizeCanvas(canvas, CONTENT_WIDTH, contentBottom);

	drawGlowBackground(context, backdrops.at(-1)!.tint, canvas.width, canvas.height, [
		...backdrops.map(({ tint }, index) => ({
			...SEASON_GLOW,
			radius: SEASON_GLOW_RADIUS / backdrops.length,
			tint,
			x: (index + 0.5) / backdrops.length,
		})),
		BOTTOM_GLOW,
	]);

	drawFrame(context, options, frameImages, percentage, contentBottom);

	for (const [index, season] of seasons.entries()) {
		drawSeasonCard(context, season, backdrops[index]!, seasonPieces[index]!, images, options, {
			artHeight: seasonArtHeight,
			columns: seasonItemColumnCount,
			height: seasonCardHeight,
			width: seasonCardWidth,
			x: MARGIN + (seasonCardWidth + CARD_GAP) * index,
			y: CONTENT_TOP,
		});
	}

	for (const { artwork } of backdrops) {
		artwork?.close();
	}

	await drawItemCardRows(
		context,
		rows,
		images,
		fontFamily,
		eventsTop,
		CONTENT_WIDTH,
		PANEL_CARD_STYLE,
	);

	return encodeImageFile(canvas, fileName);
}
