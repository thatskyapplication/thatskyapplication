import { captureException } from "@sentry/react-router";
import pQueue, { TimeoutError } from "p-queue";
import {
	BACKGROUND_PADDING,
	catalogueComplete,
	cataloguePercentage,
	catalogueProgress,
	costEntryEmoji,
	drawFriendshipTreeContent,
	type Event,
	type EventFamilyOccurrences,
	type FriendshipTree,
	type FriendshipTreeLayout,
	formatEmojiURL,
	friendshipTreeEmojiIds,
	friendshipTreeLayout,
	friendshipTreeText,
	friendshipTreeToItems,
	friendshipTreeTotalCost,
	IMAGE_SIZE,
	type Item,
	type LegacyFriendshipTree,
	type MessageFormatting,
	PANEL_RADIUS,
	partitionItemCosts,
	type PlacedFriendshipTreeNode,
	type Season,
	type SeasonIds,
	type Snowflake,
	sumCosts,
} from "@thatskyapplication/utility";
import { seasonFriendshipTrees, seasonItemsOutsideFriendshipTrees } from "~/utility/catalogue.js";
import { WEBSITE_NAME } from "~/utility/constants.js";
import {
	CosmeticToEmoji,
	EMOJIS,
	itemEmoji,
	MISCELLANEOUS_EMOJIS,
	SeasonIdToSeasonalEmoji,
} from "~/utility/emojis.js";

const TREE_SCALE = 0.5 as const;
const PANEL_INSET = BACKGROUND_PADDING * TREE_SCALE;
export const CARD_RADIUS = PANEL_RADIUS * TREE_SCALE;
export const CARD_GAP = 24 as const;
const CARD_BORDER_WIDTH = 1.5 as const;

const ARTWORK_CARD_STYLE = {
	borderColour: "rgba(255, 255, 255, 0.08)",
	colour: "rgba(255, 255, 255, 0.045)",
} as const;

export const PANEL_CARD_STYLE = {
	borderColour: "rgba(255, 255, 255, 0.12)",
	colour: "rgba(0, 0, 0, 0.8)",
} as const;

export const MARGIN = 56 as const;
const BOTTOM_MARGIN = 36 as const;
export const BANNER_HEIGHT = 470 as const;
const BANNER_CARDS_GAP = 8 as const;
const BANNER_FADE_START = 0.15 as const;

const BANNER_FADE_STOPS = [
	[0, 0],
	[0.55, 0.55],
	[1, 1],
] as const;

const BANNER_SIDE_FADE_WIDTH = 0.6 as const;
const BANNER_SIDE_FADE_ALPHA = 0.45 as const;
const ARTWORK_GROUND_LIGHTNESS = 0.075 as const;
const ARTWORK_GROUND_SATURATION_LIMIT = 0.35 as const;
const GLOW_GROUND_LIGHTNESS = 0.06 as const;
const GLOW_GROUND_SATURATION_LIMIT = 0.4 as const;
const GLOW_SATURATION_LIMIT = 0.85 as const;

export const BOTTOM_GLOW = { alpha: 0.28, lightness: 0.35, radius: 0.5, x: 0.95, y: 1 } as const;
const GLOWS = [{ alpha: 0.5, lightness: 0.42, radius: 0.62, x: 0.12, y: 0 }, BOTTOM_GLOW] as const;

const SCRIM_TOP_COLOUR = "rgba(0, 0, 0, 0.12)" as const;
const SCRIM_BOTTOM_COLOUR = "rgba(0, 0, 0, 0.5)" as const;
const TINT_SAMPLE_SIZE = 48 as const;
const FALLBACK_TINT = { hue: 220, saturation: 0.3 } as const;
const REGULAR_FONT_WEIGHT = 400 as const;
const LIGHT_FONT_WEIGHT = 300 as const;
const CAP_HEIGHT_REFERENCE = "H" as const;
const HEADER_AVATAR_SIZE = 72 as const;
const HEADER_AVATAR_GAP = 16 as const;
const HEADER_AVATAR_BORDER_WIDTH = 2 as const;
const HEADER_AVATAR_BORDER_COLOUR = "rgba(255, 255, 255, 0.35)" as const;
const HEADER_LINE_GAP = 16 as const;
const HEADER_RING_GAP = 48 as const;
const HEADER_BOTTOM_GAP = 56 as const;
const HEADER_CARDS_GAP = 44 as const;
const META_FONT_SIZE = 40 as const;
const META_SHADOW_BLUR = 10 as const;
const TITLE_FONT_SIZE = 76 as const;
const TITLE_OPTICAL_INSET = 3 as const;
const TITLE_SHADOW_BLUR = 14 as const;
const HEADER_TEXT_HEIGHT = HEADER_AVATAR_SIZE + HEADER_LINE_GAP + TITLE_FONT_SIZE;
const RING_SIZE = 148 as const;
const RING_WIDTH = 10 as const;
const RING_FONT_SIZE = 44 as const;
const RING_TEXT_WIDTH_RATIO = 1.5 as const;
const RING_MINIMUM_GAP = 6 as const;
const RING_DISC_COLOUR = "rgba(0, 0, 0, 0.35)" as const;
const HEADER_HEIGHT = Math.max(RING_SIZE, HEADER_TEXT_HEIGHT);
export const CONTENT_TOP = MARGIN + HEADER_HEIGHT + HEADER_CARDS_GAP;
const PROGRESS_BAR_HEIGHT = 4 as const;
const PROGRESS_TRACK_COLOUR = "rgba(255, 255, 255, 0.14)" as const;
const PROGRESS_COLOUR = "rgba(255, 255, 255, 0.85)" as const;
const FOOTER_FONT_SIZE = 24 as const;
const FOOTER_ICON_SIZE = 32 as const;
const FOOTER_ICON_GAP = 8 as const;
const FOOTER_ENTRY_GAP = 24 as const;
const FOOTER_ROW_GAP = 8 as const;
export const FOOTER_PADDING_X = 20 as const;
export const FOOTER_PADDING_TOP = 20 as const;
export const FOOTER_PADDING_BOTTOM = 20 as const;
const COMPLETE_COLOUR = "oklch(87.1% 0.15 154.449)" as const;
const COMPLETE_ICON_PATHS = ["M21.801 10A10 10 0 1 1 17 3.335", "m9 11 3 3L22 4"] as const;
const COMPLETE_ICON_VIEW_BOX_SIZE = 24 as const;
const COMPLETE_ICON_STROKE_WIDTH = 2 as const;
const LABEL_FONT_SIZE = 26 as const;
export const LABEL_HEIGHT = 32 as const;
const LABEL_GAP = 8 as const;
const ITEM_ICON_SIZE = IMAGE_SIZE * TREE_SCALE;
export const DIMMED_ITEM_OPACITY = 0.25 as const;
const SHELF_PADDING_X = 24 as const;
const SHELF_PADDING_Y = 20 as const;
const SHELF_HEADING_GAP = 48 as const;
export const SHELF_ITEM_GAP = 32 as const;
const SHELF_PIECE_GAP = 8 as const;
const SHELF_PRICE_GAP = 8 as const;
export const SHELF_ROW_GAP = 16 as const;
const ITEM_CARD_LABEL_GAP = 16 as const;
const ITEM_CARD_ARTWORK_HEIGHT = 130 as const;
const ITEM_CARD_ARTWORK_FOCUS_Y = 0.35 as const;
const ITEM_CARD_ARTWORK_FADE_START = 0.3 as const;
const ITEM_CARD_ARTWORK_LABEL_OVERLAP = 26 as const;
const ROW_BALANCE_STEP = 8 as const;
const ASSET_LOAD_TIMEOUT_MS = 20_000 as const;
const EMOJI_DOWNLOAD_CONCURRENCY = 32 as const;
const EMOJI_RETRY_DELAYS_MS = [1_000, 2_000] as const;
const MISSING_EMOJI_FINGERPRINT = "catalogue-share-missing-emoji" as const;
const LOGO_PATH = "/android-chrome-192x192.png" as const;
const LOGO_SIZE = 30 as const;
const LOGO_RADIUS = 8 as const;
const LOGO_GAP = 12 as const;
const LOGO_OPACITY = 0.8 as const;
const WATERMARK_FONT_SIZE = 22 as const;
const WATERMARK_GAP = 28 as const;
const FOOTER_TEXT_GAP = 32 as const;
const TEXT_SHADOW_COLOUR = "rgba(0, 0, 0, 0.6)" as const;
const TEXT_COLOUR = "#FFFFFF" as const;
const SECONDARY_TEXT_COLOUR = "rgba(255, 255, 255, 0.8)" as const;
const MUTED_TEXT_COLOUR = "rgba(255, 255, 255, 0.6)" as const;
const FAINT_TEXT_COLOUR = "rgba(255, 255, 255, 0.45)" as const;
export const EVENT_PIXEL_RATIO = 2 as const;
const IMAGE_TYPE = "image/webp" as const;
const IMAGE_QUALITY = 0.9 as const;
const CLIPBOARD_IMAGE_TYPE = "image/png" as const;

const reportedMissingEmojis = new Set<Snowflake>();
const emojiDownloadQueue = new pQueue({ concurrency: EMOJI_DOWNLOAD_CONCURRENCY });

export interface CatalogueShareImageFrame {
	date: string;
	fileName: string;
	fontFamily: string;
	heading: string;
	iconURLs: readonly string[];
	localisation: Pick<MessageFormatting, "locale" | "t">;
	signal: AbortSignal;
	userDisplayName: string;
}

export interface CatalogueShareImageOptions extends CatalogueShareImageFrame {
	data: ReadonlySet<number>;
}

interface CatalogueShareSeasonImageOptions extends CatalogueShareImageOptions {
	season: Season;
	seasonal: boolean;
}

interface FooterEntry {
	icon: Snowflake | "complete" | null;
	text: string;
}

interface Footer {
	colour: string;
	entries: readonly FooterEntry[];
}

interface PlacedTree {
	dimmedNodes: ReadonlySet<PlacedFriendshipTreeNode>;
	footer: Footer | null;
	label: string;
	layout: FriendshipTreeLayout;
	percentage: number | null;
	seasonId: SeasonIds | undefined;
	spiritName: string;
}

interface ShelfItemPiece {
	dimmed: boolean;
	emojiId: Snowflake;
}

interface ShelfItem {
	pieces: readonly ShelfItemPiece[];
	price: Footer | null;
}

interface ItemShelf {
	items: readonly ShelfItem[];
	label: string;
	labelName: string;
}

interface Row<Entry> {
	entries: Entry[];
	gap: number;
	width: number;
}

interface ItemSlot extends ShelfItem {
	height: number;
	piecesWidth: number;
	priceRows: ReturnType<typeof footerRows>;
	width: number;
}

interface ItemShelfLayout {
	headingWidth: number;
	height: number;
	itemsLeft: number;
	rows: readonly Row<ItemSlot>[];
}

interface ItemCard {
	artwork: Blob | null;
	artworkStrip: boolean;
	height: number;
	labelWidth: number;
	rows: readonly Row<ItemSlot>[];
	shelf: ItemShelf;
	width: number;
}

interface CardStyle {
	borderColour: string;
	colour: string;
}

interface Tint {
	hue: number;
	saturation: number;
}

interface Glow {
	alpha: number;
	lightness: number;
	radius: number;
	tint?: Tint;
	x: number;
	y: number;
}

interface Backdrop {
	artwork: ImageBitmap | null;
	tint: Tint;
}

export interface SeasonBackdrop extends Backdrop {
	emoji: ImageBitmap | null;
}

async function loadImage(url: string) {
	const response = await fetch(url, { signal: AbortSignal.timeout(ASSET_LOAD_TIMEOUT_MS) });

	if (!response.ok) {
		throw new Error(`Failed to load ${url} (${response.status}).`);
	}

	return createImageBitmap(await response.blob());
}

async function firstLoadedImage(urls: readonly string[]) {
	const results = await Promise.allSettled(urls.map((url) => loadImage(url)));

	for (const result of results) {
		if (result.status === "fulfilled") {
			return result.value;
		}
	}

	return null;
}

async function firstExistingFile(urls: readonly string[]) {
	const signal = AbortSignal.timeout(ASSET_LOAD_TIMEOUT_MS);

	for (const url of urls) {
		const response = await fetch(url, { signal });

		if (response.status !== 404) {
			return response.ok ? response.blob() : null;
		}
	}

	return null;
}

async function firstExistingImage(urls: readonly string[]) {
	const file = await firstExistingFile(urls);
	return file ? createImageBitmap(file) : null;
}

async function loadFont(definition: string) {
	await Promise.race([
		document.fonts.load(definition),
		new Promise((resolve) => {
			setTimeout(resolve, ASSET_LOAD_TIMEOUT_MS);
		}),
	]).catch(() => null);
}

export async function loadFrameImages({ fontFamily, iconURLs }: CatalogueShareImageFrame) {
	const [icon, logo] = await Promise.all([
		firstLoadedImage(iconURLs),
		loadImage(LOGO_PATH).catch(() => null),
		loadFont(font(TITLE_FONT_SIZE, fontFamily)),
		loadFont(font(TITLE_FONT_SIZE, fontFamily, LIGHT_FONT_WEIGHT)),
	]);

	return { icon, logo };
}

function reportMissingEmoji(id: Snowflake, reason: string) {
	if (reportedMissingEmojis.has(id)) {
		return;
	}

	reportedMissingEmojis.add(id);
	const message = `Emoji ${id} could not be drawn in a share picture (${reason}).`;
	console.warn(message);

	captureException(new Error(message), {
		extra: { id },
		fingerprint: [MISSING_EMOJI_FINGERPRINT, id],
	});
}

function downloadEmoji(url: string, signal: AbortSignal, cache: RequestCache = "default") {
	return emojiDownloadQueue.add(
		async ({ signal: downloadSignal }) => {
			const response = await fetch(url, { cache, signal: downloadSignal ?? null });
			return response.ok ? response.blob() : `HTTP ${response.status}`;
		},
		{ signal, timeout: ASSET_LOAD_TIMEOUT_MS },
	);
}

async function downloadEmojiWithRetries(url: string, signal: AbortSignal) {
	for (const delay of EMOJI_RETRY_DELAYS_MS) {
		try {
			const download = await downloadEmoji(url, signal);

			if (typeof download !== "string") {
				return download;
			}
		} catch (error) {
			if (!(error instanceof TypeError) && !(error instanceof TimeoutError)) {
				throw error;
			}
		}

		await new Promise((resolve) => {
			setTimeout(resolve, delay);
		});
	}

	try {
		return await downloadEmoji(url, signal);
	} catch (error) {
		if (error instanceof TypeError) {
			return "unreachable";
		}

		throw error;
	}
}

async function questionMarkImage(query: string, signal: AbortSignal) {
	const download = await downloadEmoji(
		`${formatEmojiURL(MISCELLANEOUS_EMOJIS.QuestionMark.id)}${query}`,
		signal,
		"no-cache",
	);

	if (typeof download === "string") {
		throw new Error(`The question mark emoji could not be loaded (${download}).`);
	}

	return createImageBitmap(download);
}

export async function emojiImages(ids: ReadonlySet<Snowflake>, signal: AbortSignal, size?: number) {
	const query = size === undefined ? "" : `?size=${size}`;
	const failures = new Map<Snowflake, string>();
	let questionMark: Promise<ImageBitmap> | undefined;

	const images = new Map(
		await Promise.all(
			Array.from(ids, async (id) => {
				const download = await downloadEmojiWithRetries(`${formatEmojiURL(id)}${query}`, signal);

				const image =
					typeof download === "string" ? null : await createImageBitmap(download).catch(() => null);

				if (image) {
					return [id, image] as const;
				}

				failures.set(id, typeof download === "string" ? download : "undecodable");
				questionMark ??= questionMarkImage(query, signal).then((questionMarkBitmap) => {
					questionMark = undefined;
					return questionMarkBitmap;
				});

				return [id, await questionMark] as const;
			}),
		),
	);

	for (const [id, reason] of failures) {
		reportMissingEmoji(id, reason);
	}

	return images;
}

function encodeCanvas(canvas: HTMLCanvasElement, type: string, quality?: number) {
	return new Promise<Blob>((resolve, reject) => {
		canvas.toBlob(
			(blob) => {
				if (blob) {
					resolve(blob);
				} else {
					reject(new Error("Failed to encode the catalogue share image."));
				}
			},
			type,
			quality,
		);
	});
}

export async function encodeImageFile(canvas: HTMLCanvasElement, fileName: string) {
	const image = await encodeCanvas(canvas, IMAGE_TYPE, IMAGE_QUALITY);
	const extension = image.type === IMAGE_TYPE ? "webp" : "png";
	return new File([image], `${fileName}.${extension}`, { type: image.type });
}

export function canvasContext(
	canvas: HTMLCanvasElement,
	settings?: CanvasRenderingContext2DSettings,
) {
	const context = canvas.getContext("2d", settings);

	if (!context) {
		throw new Error("The canvas 2D context is unavailable.");
	}

	return context;
}

async function clipboardImage(image: Blob) {
	if (image.type === CLIPBOARD_IMAGE_TYPE) {
		return image;
	}

	const bitmap = await createImageBitmap(image);
	const canvas = document.createElement("canvas");
	canvas.width = bitmap.width;
	canvas.height = bitmap.height;
	canvasContext(canvas).drawImage(bitmap, 0, 0);
	bitmap.close();
	return encodeCanvas(canvas, CLIPBOARD_IMAGE_TYPE);
}

function layoutSize(context: CanvasRenderingContext2D) {
	const { a: pixelRatio } = context.getTransform();

	return {
		height: context.canvas.height / pixelRatio,
		width: context.canvas.width / pixelRatio,
	};
}

function setTextShadow(context: CanvasRenderingContext2D, blur: number) {
	context.shadowColor = TEXT_SHADOW_COLOUR;
	context.shadowBlur = blur * context.getTransform().a;
}

function font(size: number, family: string, weight: number = REGULAR_FONT_WEIGHT) {
	return `${weight} ${size}px ${family}`;
}

function fittedFont(
	context: CanvasRenderingContext2D,
	text: string,
	size: number,
	family: string,
	maximumWidth: number,
	weight: number = REGULAR_FONT_WEIGHT,
) {
	context.font = font(size, family, weight);
	const { width } = context.measureText(text);
	return font(width > maximumWidth ? size * (maximumWidth / width) : size, family, weight);
}

function fillVerticallyCentredText(
	context: CanvasRenderingContext2D,
	text: string,
	x: number,
	centreY: number,
	referenceText: string = CAP_HEIGHT_REFERENCE,
) {
	context.textBaseline = "alphabetic";
	const { actualBoundingBoxAscent, actualBoundingBoxDescent } = context.measureText(referenceText);
	context.fillText(text, x, centreY + (actualBoundingBoxAscent - actualBoundingBoxDescent) / 2);
}

function vividTint(image: ImageBitmap): Tint {
	const canvas = document.createElement("canvas");
	canvas.width = TINT_SAMPLE_SIZE;
	canvas.height = TINT_SAMPLE_SIZE;
	const context = canvasContext(canvas, { willReadFrequently: true });
	context.drawImage(image, 0, 0, TINT_SAMPLE_SIZE, TINT_SAMPLE_SIZE);
	const pixels = context.getImageData(0, 0, TINT_SAMPLE_SIZE, TINT_SAMPLE_SIZE).data;
	let hueX = 0;
	let hueY = 0;
	let saturationTotal = 0;
	let weightTotal = 0;

	for (let index = 0; index < pixels.length; index += 4) {
		const red = pixels[index]! / 255;
		const green = pixels[index + 1]! / 255;
		const blue = pixels[index + 2]! / 255;
		const alpha = pixels[index + 3]! / 255;
		const maximum = Math.max(red, green, blue);
		const minimum = Math.min(red, green, blue);
		const chroma = maximum - minimum;

		if (chroma === 0) {
			continue;
		}

		const lightnessWeight = 1 - Math.abs(maximum + minimum - 1);
		const saturation = chroma / lightnessWeight;

		const sector =
			maximum === red
				? ((green - blue) / chroma + 6) % 6
				: maximum === green
					? (blue - red) / chroma + 2
					: (red - green) / chroma + 4;

		const angle = (sector * Math.PI) / 3;
		const weight = alpha * saturation * saturation * lightnessWeight;
		hueX += Math.cos(angle) * weight;
		hueY += Math.sin(angle) * weight;
		saturationTotal += saturation * weight;
		weightTotal += weight;
	}

	if (weightTotal === 0) {
		return FALLBACK_TINT;
	}

	return {
		hue: ((Math.atan2(hueY, hueX) * 180) / Math.PI + 360) % 360,
		saturation: saturationTotal / weightTotal,
	};
}

function mostVividTint(images: Iterable<ImageBitmap>) {
	let mostVivid: Tint = FALLBACK_TINT;

	for (const image of images) {
		const tint = vividTint(image);

		if (tint.saturation > mostVivid.saturation) {
			mostVivid = tint;
		}
	}

	return mostVivid;
}

export function tintColour(
	{ hue, saturation }: Tint,
	lightness: number,
	alpha: number,
	saturationLimit: number,
) {
	return `hsla(${hue}, ${Math.min(saturation, saturationLimit) * 100}%, ${lightness * 100}%, ${alpha})`;
}

function groundColour(tint: Tint, alpha: number) {
	return tintColour(tint, ARTWORK_GROUND_LIGHTNESS, alpha, ARTWORK_GROUND_SATURATION_LIMIT);
}

async function loadArtworkBackdrop(urls: readonly string[]): Promise<Backdrop | null> {
	const artwork = await firstExistingImage(urls).catch(() => null);
	return artwork ? { artwork, tint: vividTint(artwork) } : null;
}

export async function loadSeasonBackdrop(seasonId: SeasonIds): Promise<SeasonBackdrop> {
	const backdrop = await loadArtworkBackdrop([`/seasons/${seasonId}/banner`]);

	if (backdrop) {
		return { ...backdrop, emoji: null };
	}

	const seasonalEmoji = SeasonIdToSeasonalEmoji[seasonId];
	const emoji = seasonalEmoji
		? await loadImage(formatEmojiURL(seasonalEmoji.id)).catch(() => null)
		: null;

	return { artwork: null, emoji, tint: emoji ? vividTint(emoji) : FALLBACK_TINT };
}

function costEntries(costs: ReturnType<typeof sumCosts>, locale: string): FooterEntry[] {
	return costs.map((entry) =>
		entry.type === "money"
			? {
					icon: null,
					text: `$${entry.amount.toLocaleString(locale, { minimumFractionDigits: 2 })}`,
				}
			: {
					icon: costEntryEmoji(entry, EMOJIS)?.id ?? null,
					text: entry.amount.toLocaleString(locale),
				},
	);
}

function treeFooter(
	tree: FriendshipTree | LegacyFriendshipTree,
	data: ReadonlySet<number>,
	{ locale, t }: Pick<MessageFormatting, "locale" | "t">,
): Footer | null {
	if (friendshipTreeTotalCost(tree).length === 0) {
		return null;
	}

	const items = friendshipTreeToItems(tree);

	if (catalogueComplete(catalogueProgress(items, data))) {
		return {
			colour: COMPLETE_COLOUR,
			entries: [
				{ icon: "complete", text: t("catalogue.friendship-tree-complete", { ns: "features" }) },
			],
		};
	}

	const remaining = sumCosts(partitionItemCosts(items, data).remaining);

	if (remaining.length === 0) {
		return {
			colour: SECONDARY_TEXT_COLOUR,
			entries: [
				{
					icon: null,
					text: t("catalogue.friendship-tree-no-remaining-cost", { ns: "features" }),
				},
			],
		};
	}

	return { colour: SECONDARY_TEXT_COLOUR, entries: costEntries(remaining, locale) };
}

export function progressLabel(
	name: string,
	percentage: number | null,
	{ t }: Pick<MessageFormatting, "t">,
) {
	return percentage === null
		? name
		: t("catalogue.main-progress-label", { name, number: percentage, ns: "features" });
}

export function shelfItemPieces(item: Item, data: ReadonlySet<number>): ShelfItemPiece[] {
	const { cosmeticDisplay, cosmetics } = item;

	return [cosmeticDisplay, ...cosmetics.filter((cosmetic) => cosmetic !== cosmeticDisplay)].map(
		(cosmetic) => ({
			dimmed: !data.has(cosmetic),
			emojiId: (
				(cosmetic === cosmeticDisplay ? itemEmoji(item) : CosmeticToEmoji[cosmetic]) ??
				MISCELLANEOUS_EMOJIS.QuestionMark
			).id,
		}),
	);
}

export function placeShelfItems(
	items: readonly Item[],
	data: ReadonlySet<number>,
	{ locale }: Pick<MessageFormatting, "locale">,
): ShelfItem[] {
	return items.map((item) => ({
		pieces: shelfItemPieces(item, data),
		price: item.cost
			? {
					colour: SECONDARY_TEXT_COLOUR,
					entries: costEntries(sumCosts([item.cost]), locale),
				}
			: null,
	}));
}

export function placeItemShelf(
	labelName: string,
	items: readonly Item[],
	data: ReadonlySet<number>,
	localisation: Pick<MessageFormatting, "locale" | "t">,
): ItemShelf {
	const percentage = cataloguePercentage(catalogueProgress(items, data));

	return {
		items: placeShelfItems(items, data, localisation),
		label: progressLabel(labelName, percentage, localisation),
		labelName,
	};
}

function collectFooterEmojiIds(footer: Footer | null, emojiIds: Set<Snowflake>) {
	for (const entry of footer?.entries ?? []) {
		if (entry.icon && entry.icon !== "complete") {
			emojiIds.add(entry.icon);
		}
	}
}

export function collectShelfItemEmojiIds(items: readonly ShelfItem[], emojiIds: Set<Snowflake>) {
	for (const { pieces, price } of items) {
		for (const { emojiId } of pieces) {
			emojiIds.add(emojiId);
		}

		collectFooterEmojiIds(price, emojiIds);
	}
}

export async function loadEventArtwork({ family, id }: Event) {
	return firstExistingFile([`/events/${id}/banner`, `/event-families/${family}/banner`]).catch(
		() => null,
	);
}

export async function loadEventAssets(
	frame: CatalogueShareImageFrame,
	events: EventFamilyOccurrences,
	items: readonly ShelfItem[],
) {
	const emojiIds = new Set<Snowflake>();
	collectShelfItemEmojiIds(items, emojiIds);

	const [artworkBackdrop, frameImages, images] = await Promise.all([
		loadArtworkBackdrop([
			...events.map(({ id }) => `/events/${id}/banner`),
			`/event-families/${events[0].family}/banner`,
		]),
		loadFrameImages(frame),
		emojiImages(emojiIds, frame.signal),
	]);

	const backdrop = artworkBackdrop ?? {
		artwork: null,
		tint: mostVividTint(
			items.flatMap(({ pieces }) => pieces.map(({ emojiId }) => images.get(emojiId)!)),
		),
	};

	return { backdrop, frameImages, images };
}

function placeTree(
	{ spirit, tree }: ReturnType<typeof seasonFriendshipTrees>[number],
	data: ReadonlySet<number>,
	localisation: Pick<MessageFormatting, "locale" | "t">,
): PlacedTree {
	const layout = friendshipTreeLayout(tree, spirit);
	const spiritName = localisation.t(`spirits.${spirit.id}`, { ns: "general" });
	const percentage = cataloguePercentage(catalogueProgress(friendshipTreeToItems(tree), data));
	const dimmedNodes = new Set<PlacedFriendshipTreeNode>();

	for (const node of layout.nodes) {
		if (node.item.cosmetics.some((cosmetic) => !data.has(cosmetic))) {
			dimmedNodes.add(node);
		}
	}

	return {
		dimmedNodes,
		footer: treeFooter(tree, data, localisation),
		label: progressLabel(spiritName, percentage, localisation),
		layout,
		percentage,
		seasonId: spirit.isSeasonalSpirit() || spirit.isGuideSpirit() ? spirit.seasonId : undefined,
		spiritName,
	};
}

function wrapRows<Entry extends { width: number }>(
	entries: readonly Entry[],
	gap: number,
	maximumWidth: number,
) {
	const rows: Row<Entry>[] = [];

	for (const entry of entries) {
		const row = rows.at(-1);

		if (row && row.width + gap + entry.width <= maximumWidth) {
			row.entries.push(entry);
			row.width += gap + entry.width;
		} else {
			rows.push({ entries: [entry], gap, width: entry.width });
		}
	}

	return rows;
}

export function balancedRows<Entry extends { width: number }>(
	entries: readonly Entry[],
	gap: number,
	width: number,
) {
	let rows = wrapRows(entries, gap, width);

	for (
		let maximumWidth = width - ROW_BALANCE_STEP;
		maximumWidth > 0;
		maximumWidth -= ROW_BALANCE_STEP
	) {
		const narrowerRows = wrapRows(entries, gap, maximumWidth);

		if (narrowerRows.length > rows.length) {
			break;
		}

		rows = narrowerRows;
	}

	return rows;
}

function rowHeight({ entries }: Row<{ height: number }>) {
	return Math.max(...entries.map(({ height }) => height));
}

export function rowsHeight(rows: readonly Row<{ height: number }>[], gap: number) {
	return rows.reduce((total, row) => total + rowHeight(row), gap * (rows.length - 1));
}

function footerRows(
	context: CanvasRenderingContext2D,
	{ entries }: Footer,
	fontFamily: string,
	maximumWidth: number,
) {
	context.font = font(FOOTER_FONT_SIZE, fontFamily);

	const slots = entries.map(({ icon, text }) => ({
		icon,
		text,
		width: (icon ? FOOTER_ICON_SIZE + FOOTER_ICON_GAP : 0) + context.measureText(text).width,
	}));

	return wrapRows(slots, FOOTER_ENTRY_GAP, maximumWidth);
}

function footerContentHeight(rowCount: number) {
	return rowCount * FOOTER_ICON_SIZE + (rowCount - 1) * FOOTER_ROW_GAP;
}

export function drawCoveringImage(
	context: CanvasRenderingContext2D,
	image: ImageBitmap,
	x: number,
	y: number,
	width: number,
	height: number,
	focusX = 0.5,
	focusY = 0,
) {
	const scale = Math.max(width / image.width, height / image.height);
	const drawWidth = image.width * scale;
	const drawHeight = image.height * scale;
	context.imageSmoothingQuality = "high";

	context.drawImage(
		image,
		x + (width - drawWidth) * focusX,
		y + (height - drawHeight) * focusY,
		drawWidth,
		drawHeight,
	);
}

async function drawFadingArtwork(
	context: CanvasRenderingContext2D,
	artwork: Blob,
	x: number,
	y: number,
	width: number,
	height: number,
) {
	const image = await createImageBitmap(artwork).catch(() => null);

	if (!image) {
		return;
	}

	const { a: pixelRatio } = context.getTransform();
	const layer = document.createElement("canvas");
	layer.width = Math.ceil(width * pixelRatio);
	layer.height = Math.ceil(height * pixelRatio);
	const layerContext = canvasContext(layer);
	layerContext.scale(pixelRatio, pixelRatio);
	drawCoveringImage(layerContext, image, 0, 0, width, height, 0.5, ITEM_CARD_ARTWORK_FOCUS_Y);
	image.close();
	layerContext.globalCompositeOperation = "destination-in";
	const mask = layerContext.createLinearGradient(0, 0, 0, height);
	mask.addColorStop(ITEM_CARD_ARTWORK_FADE_START, "rgba(0, 0, 0, 1)");
	mask.addColorStop(1, "rgba(0, 0, 0, 0)");
	layerContext.fillStyle = mask;
	layerContext.fillRect(0, 0, width, height);
	context.save();
	context.beginPath();
	context.roundRect(x, y, width, height, [CARD_RADIUS, CARD_RADIUS, 0, 0]);
	context.clip();
	context.drawImage(layer, x, y, width, height);
	context.restore();
}

function drawArtworkBackground(
	context: CanvasRenderingContext2D,
	artwork: ImageBitmap,
	tint: Tint,
	width: number,
	height: number,
) {
	context.fillStyle = groundColour(tint, 1);
	context.fillRect(0, 0, width, height);
	context.save();
	context.beginPath();
	context.rect(0, 0, width, BANNER_HEIGHT);
	context.clip();
	drawCoveringImage(context, artwork, 0, 0, width, BANNER_HEIGHT);
	context.restore();
	const fade = context.createLinearGradient(0, BANNER_HEIGHT * BANNER_FADE_START, 0, BANNER_HEIGHT);

	for (const [offset, alpha] of BANNER_FADE_STOPS) {
		fade.addColorStop(offset, groundColour(tint, alpha));
	}

	context.fillStyle = fade;
	context.fillRect(0, 0, width, BANNER_HEIGHT);
	const sideFade = context.createLinearGradient(0, 0, width * BANNER_SIDE_FADE_WIDTH, 0);
	sideFade.addColorStop(0, groundColour(tint, BANNER_SIDE_FADE_ALPHA));
	sideFade.addColorStop(1, groundColour(tint, 0));
	context.fillStyle = sideFade;
	context.fillRect(0, 0, width * BANNER_SIDE_FADE_WIDTH, BANNER_HEIGHT);
}

export function drawGlowBackground(
	context: CanvasRenderingContext2D,
	tint: Tint,
	width: number,
	height: number,
	glows: readonly Glow[] = GLOWS,
) {
	context.fillStyle = tintColour(tint, GLOW_GROUND_LIGHTNESS, 1, GLOW_GROUND_SATURATION_LIMIT);
	context.fillRect(0, 0, width, height);

	for (const { tint: glowTint = tint, ...glow } of glows) {
		const x = width * glow.x;
		const y = height * glow.y;
		const gradient = context.createRadialGradient(x, y, 0, x, y, width * glow.radius);
		gradient.addColorStop(
			0,
			tintColour(glowTint, glow.lightness, glow.alpha, GLOW_SATURATION_LIMIT),
		);
		gradient.addColorStop(1, tintColour(glowTint, glow.lightness, 0, GLOW_SATURATION_LIMIT));
		context.fillStyle = gradient;
		context.fillRect(0, 0, width, height);
	}

	const scrim = context.createLinearGradient(0, 0, 0, height);
	scrim.addColorStop(0, SCRIM_TOP_COLOUR);
	scrim.addColorStop(1, SCRIM_BOTTOM_COLOUR);
	context.fillStyle = scrim;
	context.fillRect(0, 0, width, height);
}

export function drawBackdrop(context: CanvasRenderingContext2D, { artwork, tint }: Backdrop) {
	const { height, width } = layoutSize(context);

	if (artwork) {
		drawArtworkBackground(context, artwork, tint, width, height);
	} else {
		drawGlowBackground(context, tint, width, height);
	}
}

export function backdropLayout({ artwork }: Backdrop) {
	return artwork
		? {
				contentTop: BANNER_HEIGHT + BANNER_CARDS_GAP,
				headerTop: BANNER_HEIGHT - HEADER_BOTTOM_GAP - HEADER_HEIGHT,
			}
		: { contentTop: CONTENT_TOP, headerTop: MARGIN };
}

function drawAvatar(context: CanvasRenderingContext2D, icon: ImageBitmap, centreY: number) {
	const centreX = MARGIN + HEADER_AVATAR_SIZE / 2;
	context.save();
	context.imageSmoothingQuality = "high";
	context.beginPath();
	context.arc(centreX, centreY, HEADER_AVATAR_SIZE / 2, 0, Math.PI * 2);
	context.clip();

	context.drawImage(
		icon,
		MARGIN,
		centreY - HEADER_AVATAR_SIZE / 2,
		HEADER_AVATAR_SIZE,
		HEADER_AVATAR_SIZE,
	);

	context.restore();
	context.save();
	context.lineWidth = HEADER_AVATAR_BORDER_WIDTH;
	context.strokeStyle = HEADER_AVATAR_BORDER_COLOUR;
	context.beginPath();

	context.arc(
		centreX,
		centreY,
		(HEADER_AVATAR_SIZE - HEADER_AVATAR_BORDER_WIDTH) / 2,
		0,
		Math.PI * 2,
	);

	context.stroke();
	context.restore();
}

function drawMeta(
	context: CanvasRenderingContext2D,
	icon: ImageBitmap | null,
	name: string,
	fontFamily: string,
	centreY: number,
	maximumWidth: number,
) {
	const textX = icon ? MARGIN + HEADER_AVATAR_SIZE + HEADER_AVATAR_GAP : MARGIN;

	if (icon) {
		drawAvatar(context, icon, centreY);
	}

	context.save();

	context.font = fittedFont(
		context,
		name,
		META_FONT_SIZE,
		fontFamily,
		maximumWidth - (textX - MARGIN),
	);

	context.textAlign = "left";
	setTextShadow(context, META_SHADOW_BLUR);
	context.fillStyle = TEXT_COLOUR;
	fillVerticallyCentredText(context, name, textX, centreY);
	context.restore();
}

function drawTitle(
	context: CanvasRenderingContext2D,
	heading: string,
	fontFamily: string,
	centreY: number,
	maximumWidth: number,
) {
	context.save();

	context.font = fittedFont(
		context,
		heading,
		TITLE_FONT_SIZE,
		fontFamily,
		maximumWidth,
		LIGHT_FONT_WEIGHT,
	);

	context.textAlign = "left";
	context.textBaseline = "middle";
	setTextShadow(context, TITLE_SHADOW_BLUR);
	context.fillStyle = TEXT_COLOUR;
	context.fillText(heading, MARGIN - TITLE_OPTICAL_INSET, centreY);
	context.restore();
}

function drawRing(
	context: CanvasRenderingContext2D,
	percentage: number,
	text: string,
	fontFamily: string,
	centreX: number,
	centreY: number,
) {
	const radius = (RING_SIZE - RING_WIDTH) / 2;
	const start = -Math.PI / 2;
	context.save();
	context.fillStyle = RING_DISC_COLOUR;
	context.beginPath();
	context.arc(centreX, centreY, radius, 0, Math.PI * 2);
	context.fill();
	context.lineWidth = RING_WIDTH;
	context.lineCap = "round";
	context.strokeStyle = PROGRESS_TRACK_COLOUR;
	context.beginPath();
	context.arc(centreX, centreY, radius, 0, Math.PI * 2);
	context.stroke();

	if (percentage > 0) {
		const complete = percentage === 100;
		const largestIncompleteFraction = 1 - (RING_WIDTH + RING_MINIMUM_GAP) / (Math.PI * 2 * radius);
		const fraction = complete ? 1 : Math.min(percentage / 100, largestIncompleteFraction);
		context.strokeStyle = complete ? COMPLETE_COLOUR : TEXT_COLOUR;
		context.beginPath();
		context.arc(centreX, centreY, radius, start, start + Math.PI * 2 * fraction);
		context.stroke();
	}

	context.font = fittedFont(
		context,
		text,
		RING_FONT_SIZE,
		fontFamily,
		radius * RING_TEXT_WIDTH_RATIO,
		LIGHT_FONT_WEIGHT,
	);

	context.textAlign = "center";
	context.fillStyle = TEXT_COLOUR;
	fillVerticallyCentredText(context, text, centreX, centreY);
	context.restore();
}

export function drawCard(
	context: CanvasRenderingContext2D,
	x: number,
	y: number,
	width: number,
	height: number,
	{ borderColour, colour }: CardStyle = ARTWORK_CARD_STYLE,
) {
	context.save();
	context.fillStyle = colour;
	context.beginPath();
	context.roundRect(x, y, width, height, CARD_RADIUS);
	context.fill();
	context.lineWidth = CARD_BORDER_WIDTH;
	context.strokeStyle = borderColour;
	context.beginPath();

	context.roundRect(
		x + CARD_BORDER_WIDTH / 2,
		y + CARD_BORDER_WIDTH / 2,
		width - CARD_BORDER_WIDTH,
		height - CARD_BORDER_WIDTH,
		CARD_RADIUS - CARD_BORDER_WIDTH / 2,
	);

	context.stroke();
	context.restore();
}

export function drawProgressBar(
	context: CanvasRenderingContext2D,
	percentage: number | null,
	x: number,
	y: number,
	width: number,
) {
	const top = y - PROGRESS_BAR_HEIGHT / 2;
	context.save();
	context.fillStyle = PROGRESS_TRACK_COLOUR;
	context.beginPath();
	context.roundRect(x, top, width, PROGRESS_BAR_HEIGHT, PROGRESS_BAR_HEIGHT / 2);
	context.fill();

	if (percentage) {
		context.fillStyle = percentage === 100 ? COMPLETE_COLOUR : PROGRESS_COLOUR;
		context.beginPath();

		context.roundRect(
			x,
			top,
			Math.max(PROGRESS_BAR_HEIGHT, (width * percentage) / 100),
			PROGRESS_BAR_HEIGHT,
			PROGRESS_BAR_HEIGHT / 2,
		);

		context.fill();
	}

	context.restore();
}

function drawCompleteIcon(context: CanvasRenderingContext2D, x: number, y: number, colour: string) {
	const scale = FOOTER_ICON_SIZE / COMPLETE_ICON_VIEW_BOX_SIZE;
	context.save();
	context.translate(x, y);
	context.scale(scale, scale);
	context.lineCap = "round";
	context.lineJoin = "round";
	context.lineWidth = COMPLETE_ICON_STROKE_WIDTH;
	context.strokeStyle = colour;

	for (const path of COMPLETE_ICON_PATHS) {
		context.stroke(new Path2D(path));
	}

	context.restore();
}

function drawFooter(
	context: CanvasRenderingContext2D,
	footer: Footer,
	rows: ReturnType<typeof footerRows>,
	images: ReadonlyMap<Snowflake, ImageBitmap>,
	fontFamily: string,
	x: number,
	y: number,
	width: number,
	height: number,
) {
	context.save();
	context.font = font(FOOTER_FONT_SIZE, fontFamily);
	context.textAlign = "left";
	context.fillStyle = footer.colour;
	let rowY = y + (height - footerContentHeight(rows.length)) / 2;

	for (const row of rows) {
		let entryX = x + (width - row.width) / 2;

		for (const entry of row.entries) {
			if (entry.icon === "complete") {
				drawCompleteIcon(context, entryX, rowY, footer.colour);
			} else if (entry.icon) {
				context.drawImage(
					images.get(entry.icon)!,
					entryX,
					rowY,
					FOOTER_ICON_SIZE,
					FOOTER_ICON_SIZE,
				);
			}

			const textX = entryX + (entry.icon ? FOOTER_ICON_SIZE + FOOTER_ICON_GAP : 0);
			fillVerticallyCentredText(context, entry.text, textX, rowY + FOOTER_ICON_SIZE / 2);
			entryX += entry.width + row.gap;
		}

		rowY += FOOTER_ICON_SIZE + FOOTER_ROW_GAP;
	}

	context.restore();
}

export function drawLabel(
	context: CanvasRenderingContext2D,
	label: string,
	labelName: string,
	fontFamily: string,
	x: number,
	y: number,
	maximumWidth: number,
) {
	const nameStart = label.indexOf(labelName);

	const segments =
		nameStart === -1
			? [{ colour: TEXT_COLOUR, text: label }]
			: [
					{ colour: MUTED_TEXT_COLOUR, text: label.slice(0, nameStart) },
					{ colour: TEXT_COLOUR, text: labelName },
					{ colour: MUTED_TEXT_COLOUR, text: label.slice(nameStart + labelName.length) },
				];

	context.save();
	context.font = fittedFont(context, label, LABEL_FONT_SIZE, fontFamily, maximumWidth);
	context.textAlign = "left";
	let segmentX = x - context.measureText(label).width / 2;

	for (const { colour, text } of segments) {
		context.fillStyle = colour;
		fillVerticallyCentredText(context, text, segmentX, y);
		segmentX += context.measureText(text).width;
	}

	context.restore();
}

export function itemSlots(
	context: CanvasRenderingContext2D,
	items: readonly ShelfItem[],
	fontFamily: string,
): ItemSlot[] {
	return items.map(({ pieces, price }) => {
		const piecesWidth = pieces.length * ITEM_ICON_SIZE + (pieces.length - 1) * SHELF_PIECE_GAP;
		const priceRows = price ? footerRows(context, price, fontFamily, Number.POSITIVE_INFINITY) : [];

		return {
			height: ITEM_ICON_SIZE + (price ? SHELF_PRICE_GAP + FOOTER_ICON_SIZE : 0),
			pieces,
			piecesWidth,
			price,
			priceRows,
			width: Math.max(piecesWidth, ...priceRows.map((row) => row.width)),
		};
	});
}

export function drawItemRows(
	context: CanvasRenderingContext2D,
	rows: readonly Row<ItemSlot>[],
	images: ReadonlyMap<Snowflake, ImageBitmap>,
	fontFamily: string,
	x: number,
	y: number,
	centredWidth?: number,
) {
	let rowTop = y;

	for (const row of rows) {
		let slotX = centredWidth === undefined ? x : x + (centredWidth - row.width) / 2;

		for (const { pieces, piecesWidth, price, priceRows, width } of row.entries) {
			let pieceX = slotX + (width - piecesWidth) / 2;

			for (const { dimmed, emojiId } of pieces) {
				context.save();
				context.globalAlpha = dimmed ? DIMMED_ITEM_OPACITY : 1;

				context.drawImage(images.get(emojiId)!, pieceX, rowTop, ITEM_ICON_SIZE, ITEM_ICON_SIZE);

				context.restore();
				pieceX += ITEM_ICON_SIZE + SHELF_PIECE_GAP;
			}

			if (price) {
				drawFooter(
					context,
					price,
					priceRows,
					images,
					fontFamily,
					slotX,
					rowTop + ITEM_ICON_SIZE + SHELF_PRICE_GAP,
					width,
					FOOTER_ICON_SIZE,
				);
			}

			slotX += width + row.gap;
		}

		rowTop += rowHeight(row) + SHELF_ROW_GAP;
	}
}

function itemShelfLayout(
	context: CanvasRenderingContext2D,
	shelf: ItemShelf,
	fontFamily: string,
	width: number,
): ItemShelfLayout {
	context.font = font(LABEL_FONT_SIZE, fontFamily);
	const headingWidth = context.measureText(shelf.label).width;
	const itemsLeft = SHELF_PADDING_X + headingWidth + SHELF_HEADING_GAP;
	const slots = itemSlots(context, shelf.items, fontFamily);
	const rows = wrapRows(slots, SHELF_ITEM_GAP, width - itemsLeft - SHELF_PADDING_X);

	return {
		headingWidth,
		height: SHELF_PADDING_Y * 2 + rowsHeight(rows, SHELF_ROW_GAP),
		itemsLeft,
		rows,
	};
}

function drawItemShelf(
	context: CanvasRenderingContext2D,
	shelf: ItemShelf,
	{ headingWidth, itemsLeft, rows }: ItemShelfLayout,
	images: ReadonlyMap<Snowflake, ImageBitmap>,
	fontFamily: string,
	x: number,
	y: number,
) {
	drawLabel(
		context,
		shelf.label,
		shelf.labelName,
		fontFamily,
		x + SHELF_PADDING_X + headingWidth / 2,
		y + SHELF_PADDING_Y + rowHeight(rows[0]!) / 2,
		headingWidth,
	);

	drawItemRows(context, rows, images, fontFamily, x + itemsLeft, y + SHELF_PADDING_Y);
}

export function itemCard(
	context: CanvasRenderingContext2D,
	shelf: ItemShelf,
	gap: number,
	fontFamily: string,
	maximumWidth: number,
	artwork: Blob | null = null,
	artworkStrip = artwork !== null,
): ItemCard {
	const maximumContentWidth = maximumWidth - SHELF_PADDING_X * 2;
	context.font = font(LABEL_FONT_SIZE, fontFamily);
	const labelWidth = Math.min(context.measureText(shelf.label).width, maximumContentWidth);
	const slots = itemSlots(context, shelf.items, fontFamily);
	const rows = wrapRows(slots, gap, maximumContentWidth);

	return {
		artwork,
		artworkStrip,
		height:
			SHELF_PADDING_Y * 2 +
			LABEL_HEIGHT +
			ITEM_CARD_LABEL_GAP +
			rowsHeight(rows, SHELF_ROW_GAP) +
			(artworkStrip
				? ITEM_CARD_ARTWORK_HEIGHT - ITEM_CARD_ARTWORK_LABEL_OVERLAP - SHELF_PADDING_Y
				: 0),
		labelWidth,
		rows,
		shelf,
		width: SHELF_PADDING_X * 2 + Math.max(labelWidth, ...rows.map((row) => row.width)),
	};
}

export async function drawItemCardRows(
	context: CanvasRenderingContext2D,
	rows: readonly Row<ItemCard>[],
	images: ReadonlyMap<Snowflake, ImageBitmap>,
	fontFamily: string,
	y: number,
	width: number,
	style: CardStyle = ARTWORK_CARD_STYLE,
) {
	let cardY = y;

	for (const row of rows) {
		const height = rowHeight(row);
		const spareWidth = (width - row.width) / row.entries.length;
		let cardX = MARGIN;

		for (const {
			artwork,
			artworkStrip,
			labelWidth,
			rows: cardItemRows,
			shelf,
			width: cardWidth,
		} of row.entries) {
			drawCard(context, cardX, cardY, cardWidth + spareWidth, height, style);

			if (artwork) {
				await drawFadingArtwork(
					context,
					artwork,
					cardX,
					cardY,
					cardWidth + spareWidth,
					ITEM_CARD_ARTWORK_HEIGHT,
				);
			}

			const labelY = artworkStrip
				? cardY + ITEM_CARD_ARTWORK_HEIGHT - ITEM_CARD_ARTWORK_LABEL_OVERLAP
				: cardY + SHELF_PADDING_Y;

			drawLabel(
				context,
				shelf.label,
				shelf.labelName,
				fontFamily,
				cardX + SHELF_PADDING_X + labelWidth / 2,
				labelY + LABEL_HEIGHT / 2,
				labelWidth,
			);

			drawItemRows(
				context,
				cardItemRows,
				images,
				fontFamily,
				cardX + SHELF_PADDING_X,
				labelY + LABEL_HEIGHT + ITEM_CARD_LABEL_GAP,
			);

			cardX += cardWidth + spareWidth + row.gap;
		}

		cardY += height + CARD_GAP;
	}
}

function drawWatermark(
	context: CanvasRenderingContext2D,
	logo: ImageBitmap | null,
	fontFamily: string,
	right: number,
	centreY: number,
) {
	context.save();
	context.font = font(WATERMARK_FONT_SIZE, fontFamily);
	context.textAlign = "right";
	context.fillStyle = FAINT_TEXT_COLOUR;
	fillVerticallyCentredText(context, WEBSITE_NAME, right, centreY, WEBSITE_NAME);
	const textWidth = context.measureText(WEBSITE_NAME).width;

	if (logo) {
		const logoX = right - textWidth - LOGO_GAP - LOGO_SIZE;
		const logoY = centreY - LOGO_SIZE / 2;
		context.globalAlpha = LOGO_OPACITY;
		context.beginPath();
		context.roundRect(logoX, logoY, LOGO_SIZE, LOGO_SIZE, LOGO_RADIUS);
		context.clip();
		context.drawImage(logo, logoX, logoY, LOGO_SIZE, LOGO_SIZE);
	}

	context.restore();
	return logo ? textWidth + LOGO_GAP + LOGO_SIZE : textWidth;
}

function drawDate(
	context: CanvasRenderingContext2D,
	date: string,
	fontFamily: string,
	centreY: number,
	maximumWidth: number,
) {
	context.save();
	context.font = fittedFont(context, date, WATERMARK_FONT_SIZE, fontFamily, maximumWidth);
	context.textAlign = "left";
	context.fillStyle = FAINT_TEXT_COLOUR;
	fillVerticallyCentredText(context, date, MARGIN, centreY);
	context.restore();
}

export function headerWidth(
	context: CanvasRenderingContext2D,
	{ fontFamily, heading }: CatalogueShareImageFrame,
) {
	context.font = font(TITLE_FONT_SIZE, fontFamily, LIGHT_FONT_WEIGHT);
	return context.measureText(heading).width + HEADER_RING_GAP + RING_SIZE;
}

export function resizeCanvas(
	canvas: HTMLCanvasElement,
	contentWidth: number,
	contentBottom: number,
	pixelRatio = 1,
) {
	canvas.width = Math.ceil(contentWidth + MARGIN * 2) * pixelRatio;
	canvas.height = Math.ceil(contentBottom + WATERMARK_GAP + LOGO_SIZE + BOTTOM_MARGIN) * pixelRatio;
	canvasContext(canvas).scale(pixelRatio, pixelRatio);
}

export function drawFrame(
	context: CanvasRenderingContext2D,
	{ date, fontFamily, heading, localisation, userDisplayName }: CatalogueShareImageFrame,
	{ icon, logo }: Awaited<ReturnType<typeof loadFrameImages>>,
	percentage: number | null,
	contentBottom: number,
	headerTop: number = MARGIN,
) {
	const right = layoutSize(context).width - MARGIN;
	const textTop = headerTop + (HEADER_HEIGHT - HEADER_TEXT_HEIGHT) / 2;
	const textMaximumWidth = right - MARGIN - RING_SIZE - HEADER_RING_GAP;
	const watermarkCentreY = contentBottom + WATERMARK_GAP + LOGO_SIZE / 2;

	drawMeta(
		context,
		icon,
		userDisplayName,
		fontFamily,
		textTop + HEADER_AVATAR_SIZE / 2,
		textMaximumWidth,
	);

	drawTitle(
		context,
		heading,
		fontFamily,
		textTop + HEADER_AVATAR_SIZE + HEADER_LINE_GAP + TITLE_FONT_SIZE / 2,
		textMaximumWidth,
	);

	if (percentage !== null) {
		drawRing(
			context,
			percentage,
			new Intl.NumberFormat(localisation.locale, { style: "percent" }).format(percentage / 100),
			fontFamily,
			right - RING_SIZE / 2,
			headerTop + HEADER_HEIGHT / 2,
		);
	}

	const watermarkWidth = drawWatermark(context, logo, fontFamily, right, watermarkCentreY);

	drawDate(
		context,
		date,
		fontFamily,
		watermarkCentreY,
		right - MARGIN - watermarkWidth - FOOTER_TEXT_GAP,
	);
}

export async function renderCatalogueShareSeasonImage(options: CatalogueShareSeasonImageOptions) {
	const { data, fileName, fontFamily, localisation, season, seasonal } = options;
	const trees = seasonFriendshipTrees(season, seasonal);
	const items = seasonItemsOutsideFriendshipTrees(season, trees);
	const placedTrees = trees.map((tree) => placeTree(tree, data, localisation));

	const itemShelf =
		items.length > 0
			? placeItemShelf(
					localisation.t("catalogue.items", { ns: "features" }),
					items,
					data,
					localisation,
				)
			: null;

	const overallPercentage = cataloguePercentage(
		catalogueProgress(
			[...trees.flatMap(({ tree }) => friendshipTreeToItems(tree)), ...items],
			data,
		),
	);

	const emojiIds = new Set<Snowflake>();

	for (const { footer, layout, seasonId: treeSeasonId } of placedTrees) {
		for (const id of friendshipTreeEmojiIds(layout, treeSeasonId, EMOJIS)) {
			emojiIds.add(id);
		}

		collectFooterEmojiIds(footer, emojiIds);
	}

	if (itemShelf) {
		collectShelfItemEmojiIds(itemShelf.items, emojiIds);
	}

	const [backdrop, frameImages, images] = await Promise.all([
		loadSeasonBackdrop(season.id),
		loadFrameImages(options),
		emojiImages(emojiIds, options.signal),
	]);

	const canvas = document.createElement("canvas");
	const context = canvasContext(canvas);
	const cardWidths = placedTrees.map(({ layout }) => layout.width * TREE_SCALE - PANEL_INSET * 2);
	const treeHeights = placedTrees.map(({ layout }) => layout.height * TREE_SCALE - PANEL_INSET * 2);
	const tallestTreeHeight = Math.max(0, ...treeHeights);

	const placedFooterRows = placedTrees.map(({ footer }, index) =>
		footer
			? footerRows(context, footer, fontFamily, cardWidths[index]! - FOOTER_PADDING_X * 2)
			: [],
	);

	const footerRowCount = Math.max(0, ...placedFooterRows.map((rows) => rows.length));
	const costsHeight = footerRowCount === 0 ? 0 : footerContentHeight(footerRowCount);

	const footerHeight =
		FOOTER_PADDING_TOP +
		LABEL_HEIGHT +
		(costsHeight === 0 ? 0 : LABEL_GAP + costsHeight) +
		FOOTER_PADDING_BOTTOM;

	const cardHeights = treeHeights.map(
		(treeHeight) => (backdrop.artwork ? tallestTreeHeight : treeHeight) + footerHeight,
	);

	const contentWidth =
		cardWidths.reduce((total, cardWidth) => total + cardWidth, 0) +
		CARD_GAP * Math.max(placedTrees.length - 1, 0);

	const { contentTop, headerTop } = backdropLayout(backdrop);
	const cardsBottom = contentTop + Math.max(0, ...cardHeights);

	const shelfLayout = itemShelf
		? itemShelfLayout(context, itemShelf, fontFamily, contentWidth)
		: null;

	const shelfTop = cardsBottom + CARD_GAP;
	const contentBottom = shelfLayout ? shelfTop + shelfLayout.height : cardsBottom;
	resizeCanvas(canvas, contentWidth, contentBottom);
	drawBackdrop(context, backdrop);
	drawFrame(context, options, frameImages, overallPercentage, contentBottom, headerTop);
	const footerTop = cardsBottom - footerHeight;
	const cardStyle = backdrop.artwork ? ARTWORK_CARD_STYLE : PANEL_CARD_STYLE;
	let cardX = MARGIN;

	for (const [
		index,
		{ dimmedNodes, footer, label, layout, percentage, seasonId: treeSeasonId, spiritName },
	] of placedTrees.entries()) {
		const cardWidth = cardWidths[index]!;
		const cardHeight = cardHeights[index]!;

		drawCard(context, cardX, cardsBottom - cardHeight, cardWidth, cardHeight, cardStyle);

		context.save();
		context.translate(cardX - PANEL_INSET, footerTop - treeHeights[index]! - PANEL_INSET);
		context.scale(TREE_SCALE, TREE_SCALE);

		drawFriendshipTreeContent(
			context,
			layout,
			images,
			treeSeasonId,
			friendshipTreeText(layout, localisation, context, { badge: fontFamily, cost: fontFamily }),
			EMOJIS,
			dimmedNodes,
		);

		context.restore();

		drawProgressBar(
			context,
			percentage,
			cardX + FOOTER_PADDING_X,
			footerTop,
			cardWidth - FOOTER_PADDING_X * 2,
		);

		const labelTop = footerTop + FOOTER_PADDING_TOP;

		drawLabel(
			context,
			label,
			spiritName,
			fontFamily,
			cardX + cardWidth / 2,
			labelTop + LABEL_HEIGHT / 2,
			cardWidth - FOOTER_PADDING_X * 2,
		);

		if (footer) {
			drawFooter(
				context,
				footer,
				placedFooterRows[index]!,
				images,
				fontFamily,
				cardX,
				labelTop + LABEL_HEIGHT + LABEL_GAP,
				cardWidth,
				costsHeight,
			);
		}

		cardX += cardWidth + CARD_GAP;
	}

	if (itemShelf && shelfLayout) {
		drawCard(context, MARGIN, shelfTop, contentWidth, shelfLayout.height, cardStyle);
		drawItemShelf(context, itemShelf, shelfLayout, images, fontFamily, MARGIN, shelfTop);
	}

	return encodeImageFile(canvas, fileName);
}

export function catalogueShareImageClipboardItem(image: Blob) {
	return new ClipboardItem({ [CLIPBOARD_IMAGE_TYPE]: clipboardImage(image) });
}
