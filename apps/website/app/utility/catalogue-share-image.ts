import {
	BACKGROUND_PADDING,
	catalogueComplete,
	cataloguePercentage,
	catalogueProgress,
	costEntryEmoji,
	drawFriendshipTreeContent,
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
	type SeasonIds,
	type Snowflake,
	type Spirit,
	sumCosts,
} from "@thatskyapplication/utility";
import { WEBSITE_NAME } from "~/utility/constants.js";
import { EMOJIS, MISCELLANEOUS_EMOJIS, SeasonIdToSeasonalEmoji } from "~/utility/emojis.js";

const TREE_SCALE = 0.5 as const;
const PANEL_INSET = BACKGROUND_PADDING * TREE_SCALE;
const CARD_RADIUS = PANEL_RADIUS * TREE_SCALE;
const CARD_GAP = 24 as const;
const CARD_BORDER_WIDTH = 1.5 as const;
const ARTWORK_CARD_COLOUR = "rgba(255, 255, 255, 0.045)" as const;
const ARTWORK_CARD_BORDER_COLOUR = "rgba(255, 255, 255, 0.08)" as const;
const PANEL_COLOUR = "rgba(0, 0, 0, 0.8)" as const;
const PANEL_BORDER_COLOUR = "rgba(255, 255, 255, 0.12)" as const;
const MARGIN = 56 as const;
const BOTTOM_MARGIN = 36 as const;
const BANNER_HEIGHT = 470 as const;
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

const GLOWS = [
	{ alpha: 0.5, lightness: 0.42, radius: 0.62, x: 0.12, y: 0 },
	{ alpha: 0.28, lightness: 0.35, radius: 0.5, x: 0.95, y: 1 },
] as const;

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
const PROGRESS_BAR_HEIGHT = 4 as const;
const PROGRESS_TRACK_COLOUR = "rgba(255, 255, 255, 0.14)" as const;
const PROGRESS_COLOUR = "rgba(255, 255, 255, 0.85)" as const;
const FOOTER_FONT_SIZE = 24 as const;
const FOOTER_ICON_SIZE = 32 as const;
const FOOTER_ICON_GAP = 8 as const;
const FOOTER_ENTRY_GAP = 24 as const;
const FOOTER_ROW_GAP = 8 as const;
const FOOTER_PADDING_X = 20 as const;
const FOOTER_PADDING_TOP = 20 as const;
const FOOTER_PADDING_BOTTOM = 20 as const;
const COMPLETE_COLOUR = "oklch(87.1% 0.15 154.449)" as const;
const COMPLETE_ICON_PATHS = ["M21.801 10A10 10 0 1 1 17 3.335", "m9 11 3 3L22 4"] as const;
const COMPLETE_ICON_VIEW_BOX_SIZE = 24 as const;
const COMPLETE_ICON_STROKE_WIDTH = 2 as const;
const LABEL_FONT_SIZE = 26 as const;
const LABEL_HEIGHT = 32 as const;
const LABEL_GAP = 8 as const;
const ITEM_ICON_SIZE = IMAGE_SIZE * TREE_SCALE;
const DIMMED_ITEM_OPACITY = 0.25 as const;
const SHELF_PADDING_X = 24 as const;
const SHELF_PADDING_Y = 20 as const;
const SHELF_HEADING_GAP = 48 as const;
const SHELF_ITEM_GAP = 32 as const;
const SHELF_PRICE_GAP = 8 as const;
const SHELF_ROW_GAP = 16 as const;
const ASSET_LOAD_TIMEOUT_MS = 20_000 as const;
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
const IMAGE_TYPE = "image/webp" as const;
const IMAGE_QUALITY = 0.9 as const;
const CLIPBOARD_IMAGE_TYPE = "image/png" as const;

interface CatalogueShareImageTree {
	spirit: Spirit;
	tree: FriendshipTree | LegacyFriendshipTree;
}

interface CatalogueShareImageOptions {
	bannerURL: string;
	data: ReadonlySet<number>;
	date: string;
	fileName: string;
	fontFamily: string;
	heading: string;
	iconURLs: readonly string[];
	items: readonly Item[];
	localisation: Pick<MessageFormatting, "locale" | "t">;
	name: string;
	seasonId: SeasonIds;
	trees: readonly CatalogueShareImageTree[];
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

interface ShelfItem {
	dimmed: boolean;
	emojiId: Snowflake;
	price: Footer | null;
}

interface ItemShelf {
	items: readonly ShelfItem[];
	label: string;
	labelName: string;
}

interface ItemShelfSlot {
	priceRows: ReturnType<typeof footerRows>;
	row: number;
	width: number;
	x: number;
}

interface ItemShelfLayout {
	headingWidth: number;
	height: number;
	rowHeight: number;
	slots: readonly ItemShelfSlot[];
}

interface Tint {
	hue: number;
	saturation: number;
}

interface Backdrop {
	artwork: ImageBitmap | null;
	tint: Tint;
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

async function loadFont(definition: string) {
	await Promise.race([
		document.fonts.load(definition),
		new Promise((resolve) => {
			setTimeout(resolve, ASSET_LOAD_TIMEOUT_MS);
		}),
	]).catch(() => null);
}

async function emojiImages(ids: ReadonlySet<Snowflake>) {
	return new Map(
		await Promise.all(
			Array.from(ids, async (id) => [id, await loadImage(formatEmojiURL(id))] as const),
		),
	);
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

function canvasContext(canvas: HTMLCanvasElement, settings?: CanvasRenderingContext2DSettings) {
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

function tintColour(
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

async function loadBackdrop(bannerURL: string, seasonId: SeasonIds): Promise<Backdrop> {
	const artwork = await loadImage(bannerURL).catch(() => null);

	if (artwork) {
		return { artwork, tint: vividTint(artwork) };
	}

	const emoji = SeasonIdToSeasonalEmoji[seasonId];
	const emojiImage = emoji ? await loadImage(formatEmojiURL(emoji.id)).catch(() => null) : null;
	return { artwork: null, tint: emojiImage ? vividTint(emojiImage) : FALLBACK_TINT };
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

function progressLabel(
	name: string,
	percentage: number | null,
	{ t }: Pick<MessageFormatting, "t">,
) {
	return percentage === null
		? name
		: t("catalogue.main-progress-label", { name, number: percentage, ns: "features" });
}

function placeItemShelf(
	items: readonly Item[],
	data: ReadonlySet<number>,
	localisation: Pick<MessageFormatting, "locale" | "t">,
): ItemShelf {
	const labelName = localisation.t("catalogue.items", { ns: "features" });
	const percentage = cataloguePercentage(catalogueProgress(items, data));

	return {
		items: items.map((item) => ({
			dimmed: item.cosmetics.some((cosmetic) => !data.has(cosmetic)),
			emojiId: (EMOJIS.itemEmoji(item) ?? MISCELLANEOUS_EMOJIS.QuestionMark).id,
			price: item.cost
				? {
						colour: SECONDARY_TEXT_COLOUR,
						entries: costEntries(sumCosts([item.cost]), localisation.locale),
					}
				: null,
		})),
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

function placeTree(
	{ spirit, tree }: CatalogueShareImageTree,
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

function footerEntryWidth(context: CanvasRenderingContext2D, { icon, text }: FooterEntry) {
	return (icon ? FOOTER_ICON_SIZE + FOOTER_ICON_GAP : 0) + context.measureText(text).width;
}

function footerRows(
	context: CanvasRenderingContext2D,
	{ entries }: Footer,
	footerFont: string,
	maximumWidth: number,
) {
	context.font = footerFont;
	const rows: { entries: FooterEntry[]; width: number }[] = [];

	for (const entry of entries) {
		const width = footerEntryWidth(context, entry);
		const row = rows.at(-1);

		if (row && row.width + FOOTER_ENTRY_GAP + width <= maximumWidth) {
			row.entries.push(entry);
			row.width += FOOTER_ENTRY_GAP + width;
		} else {
			rows.push({ entries: [entry], width });
		}
	}

	return rows;
}

function footerContentHeight(rowCount: number) {
	return rowCount * FOOTER_ICON_SIZE + (rowCount - 1) * FOOTER_ROW_GAP;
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
	const scale = Math.max(width / artwork.width, BANNER_HEIGHT / artwork.height);
	const drawWidth = artwork.width * scale;
	const drawHeight = artwork.height * scale;
	context.save();
	context.beginPath();
	context.rect(0, 0, width, BANNER_HEIGHT);
	context.clip();
	context.imageSmoothingQuality = "high";

	context.drawImage(
		artwork,
		(width - drawWidth) / 2,
		(BANNER_HEIGHT - drawHeight) / 2,
		drawWidth,
		drawHeight,
	);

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

function drawGlowBackground(
	context: CanvasRenderingContext2D,
	tint: Tint,
	width: number,
	height: number,
) {
	context.fillStyle = tintColour(tint, GLOW_GROUND_LIGHTNESS, 1, GLOW_GROUND_SATURATION_LIMIT);
	context.fillRect(0, 0, width, height);

	for (const glow of GLOWS) {
		const x = width * glow.x;
		const y = height * glow.y;
		const gradient = context.createRadialGradient(x, y, 0, x, y, width * glow.radius);
		gradient.addColorStop(0, tintColour(tint, glow.lightness, glow.alpha, GLOW_SATURATION_LIMIT));
		gradient.addColorStop(1, tintColour(tint, glow.lightness, 0, GLOW_SATURATION_LIMIT));
		context.fillStyle = gradient;
		context.fillRect(0, 0, width, height);
	}

	const scrim = context.createLinearGradient(0, 0, 0, height);
	scrim.addColorStop(0, SCRIM_TOP_COLOUR);
	scrim.addColorStop(1, SCRIM_BOTTOM_COLOUR);
	context.fillStyle = scrim;
	context.fillRect(0, 0, width, height);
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
	context.shadowColor = TEXT_SHADOW_COLOUR;
	context.shadowBlur = META_SHADOW_BLUR;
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
	context.shadowColor = TEXT_SHADOW_COLOUR;
	context.shadowBlur = TITLE_SHADOW_BLUR;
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

function drawCard(
	context: CanvasRenderingContext2D,
	x: number,
	y: number,
	width: number,
	height: number,
	colour: string,
	borderColour: string,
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

function drawProgressBar(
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
	footerFont: string,
	x: number,
	y: number,
	width: number,
	height: number,
) {
	context.save();
	context.font = footerFont;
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
			entryX = textX + context.measureText(entry.text).width + FOOTER_ENTRY_GAP;
		}

		rowY += FOOTER_ICON_SIZE + FOOTER_ROW_GAP;
	}

	context.restore();
}

function drawLabel(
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

function itemShelfLayout(
	context: CanvasRenderingContext2D,
	shelf: ItemShelf,
	footerFont: string,
	fontFamily: string,
	width: number,
): ItemShelfLayout {
	context.font = font(LABEL_FONT_SIZE, fontFamily);
	const headingWidth = context.measureText(shelf.label).width;
	const itemsLeft = SHELF_PADDING_X + headingWidth + SHELF_HEADING_GAP;
	const itemsRight = width - SHELF_PADDING_X;
	const hasPrices = shelf.items.some(({ price }) => price !== null);
	const rowHeight = ITEM_ICON_SIZE + (hasPrices ? SHELF_PRICE_GAP + FOOTER_ICON_SIZE : 0);
	const slots: ItemShelfSlot[] = [];
	let row = 0;
	let slotX = itemsLeft;

	for (const { price } of shelf.items) {
		const priceRows = price ? footerRows(context, price, footerFont, Number.POSITIVE_INFINITY) : [];

		const slotWidth = Math.max(ITEM_ICON_SIZE, ...priceRows.map((priceRow) => priceRow.width));

		if (slotX > itemsLeft && slotX + slotWidth > itemsRight) {
			row += 1;
			slotX = itemsLeft;
		}

		slots.push({ priceRows, row, width: slotWidth, x: slotX });
		slotX += slotWidth + SHELF_ITEM_GAP;
	}

	const rowCount = row + 1;

	return {
		headingWidth,
		height: SHELF_PADDING_Y * 2 + rowCount * rowHeight + (rowCount - 1) * SHELF_ROW_GAP,
		rowHeight,
		slots,
	};
}

function drawItemShelf(
	context: CanvasRenderingContext2D,
	shelf: ItemShelf,
	layout: ItemShelfLayout,
	images: ReadonlyMap<Snowflake, ImageBitmap>,
	footerFont: string,
	fontFamily: string,
	x: number,
	y: number,
) {
	drawLabel(
		context,
		shelf.label,
		shelf.labelName,
		fontFamily,
		x + SHELF_PADDING_X + layout.headingWidth / 2,
		y + SHELF_PADDING_Y + layout.rowHeight / 2,
		layout.headingWidth,
	);

	for (const [index, { dimmed, emojiId, price }] of shelf.items.entries()) {
		const slot = layout.slots[index]!;
		const slotX = x + slot.x;
		const rowTop = y + SHELF_PADDING_Y + slot.row * (layout.rowHeight + SHELF_ROW_GAP);
		context.save();
		context.globalAlpha = dimmed ? DIMMED_ITEM_OPACITY : 1;

		context.drawImage(
			images.get(emojiId)!,
			slotX + (slot.width - ITEM_ICON_SIZE) / 2,
			rowTop,
			ITEM_ICON_SIZE,
			ITEM_ICON_SIZE,
		);

		context.restore();

		if (price) {
			drawFooter(
				context,
				price,
				slot.priceRows,
				images,
				footerFont,
				slotX,
				rowTop + ITEM_ICON_SIZE + SHELF_PRICE_GAP,
				slot.width,
				FOOTER_ICON_SIZE,
			);
		}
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

export async function renderCatalogueShareImage({
	bannerURL,
	data,
	date,
	fileName,
	fontFamily,
	heading,
	iconURLs,
	items,
	localisation,
	name,
	seasonId,
	trees,
}: CatalogueShareImageOptions) {
	const placedTrees = trees.map((tree) => placeTree(tree, data, localisation));
	const itemShelf = items.length > 0 ? placeItemShelf(items, data, localisation) : null;

	const overallPercentage = cataloguePercentage(
		catalogueProgress(
			[...trees.flatMap(({ tree }) => friendshipTreeToItems(tree)), ...items],
			data,
		),
	);

	const overallText =
		overallPercentage === null
			? null
			: new Intl.NumberFormat(localisation.locale, { style: "percent" }).format(
					overallPercentage / 100,
				);

	const emojiIds = new Set<Snowflake>();

	for (const { footer, layout, seasonId: treeSeasonId } of placedTrees) {
		for (const id of friendshipTreeEmojiIds(layout, treeSeasonId, EMOJIS)) {
			emojiIds.add(id);
		}

		collectFooterEmojiIds(footer, emojiIds);
	}

	if (itemShelf) {
		for (const { emojiId, price } of itemShelf.items) {
			emojiIds.add(emojiId);
			collectFooterEmojiIds(price, emojiIds);
		}
	}

	const [{ artwork, tint }, icon, images, logo] = await Promise.all([
		loadBackdrop(bannerURL, seasonId),
		firstLoadedImage(iconURLs),
		emojiImages(emojiIds),
		loadImage(LOGO_PATH).catch(() => null),
		loadFont(font(TITLE_FONT_SIZE, fontFamily)),
		loadFont(font(TITLE_FONT_SIZE, fontFamily, LIGHT_FONT_WEIGHT)),
	]);

	const canvas = document.createElement("canvas");
	const context = canvasContext(canvas);
	const cardWidths = placedTrees.map(({ layout }) => layout.width * TREE_SCALE - PANEL_INSET * 2);
	const treeHeights = placedTrees.map(({ layout }) => layout.height * TREE_SCALE - PANEL_INSET * 2);
	const tallestTreeHeight = Math.max(0, ...treeHeights);
	const footerFont = font(FOOTER_FONT_SIZE, fontFamily);

	const placedFooterRows = placedTrees.map(({ footer }, index) =>
		footer
			? footerRows(context, footer, footerFont, cardWidths[index]! - FOOTER_PADDING_X * 2)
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
		(treeHeight) => (artwork ? tallestTreeHeight : treeHeight) + footerHeight,
	);

	const contentWidth =
		cardWidths.reduce((total, cardWidth) => total + cardWidth, 0) +
		CARD_GAP * Math.max(placedTrees.length - 1, 0);

	const width = Math.ceil(contentWidth + MARGIN * 2);
	const headerTop = artwork ? BANNER_HEIGHT - HEADER_BOTTOM_GAP - HEADER_HEIGHT : MARGIN;

	const cardsTop = artwork
		? BANNER_HEIGHT + BANNER_CARDS_GAP
		: MARGIN + HEADER_HEIGHT + HEADER_CARDS_GAP;

	const cardsBottom = cardsTop + Math.max(0, ...cardHeights);

	const shelfLayout = itemShelf
		? itemShelfLayout(context, itemShelf, footerFont, fontFamily, contentWidth)
		: null;

	const shelfTop = cardsBottom + CARD_GAP;
	const contentBottom = shelfLayout ? shelfTop + shelfLayout.height : cardsBottom;
	const watermarkCentreY = contentBottom + WATERMARK_GAP + LOGO_SIZE / 2;
	const height = Math.ceil(watermarkCentreY + LOGO_SIZE / 2 + BOTTOM_MARGIN);
	const headerTextTop = headerTop + (HEADER_HEIGHT - HEADER_TEXT_HEIGHT) / 2;
	const headerTextMaximumWidth = contentWidth - RING_SIZE - HEADER_RING_GAP;
	canvas.width = width;
	canvas.height = height;

	if (artwork) {
		drawArtworkBackground(context, artwork, tint, width, height);
	} else {
		drawGlowBackground(context, tint, width, height);
	}

	drawMeta(
		context,
		icon,
		name,
		fontFamily,
		headerTextTop + HEADER_AVATAR_SIZE / 2,
		headerTextMaximumWidth,
	);

	drawTitle(
		context,
		heading,
		fontFamily,
		headerTextTop + HEADER_AVATAR_SIZE + HEADER_LINE_GAP + TITLE_FONT_SIZE / 2,
		headerTextMaximumWidth,
	);

	if (overallPercentage !== null && overallText !== null) {
		drawRing(
			context,
			overallPercentage,
			overallText,
			fontFamily,
			width - MARGIN - RING_SIZE / 2,
			headerTop + HEADER_HEIGHT / 2,
		);
	}

	const footerTop = cardsBottom - footerHeight;
	const cardColour = artwork ? ARTWORK_CARD_COLOUR : PANEL_COLOUR;
	const cardBorderColour = artwork ? ARTWORK_CARD_BORDER_COLOUR : PANEL_BORDER_COLOUR;
	let cardX = MARGIN;

	for (const [
		index,
		{ dimmedNodes, footer, label, layout, percentage, seasonId: treeSeasonId, spiritName },
	] of placedTrees.entries()) {
		const cardWidth = cardWidths[index]!;
		const cardHeight = cardHeights[index]!;

		drawCard(
			context,
			cardX,
			cardsBottom - cardHeight,
			cardWidth,
			cardHeight,
			cardColour,
			cardBorderColour,
		);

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
				footerFont,
				cardX,
				labelTop + LABEL_HEIGHT + LABEL_GAP,
				cardWidth,
				costsHeight,
			);
		}

		cardX += cardWidth + CARD_GAP;
	}

	if (itemShelf && shelfLayout) {
		drawCard(
			context,
			MARGIN,
			shelfTop,
			contentWidth,
			shelfLayout.height,
			cardColour,
			cardBorderColour,
		);

		drawItemShelf(
			context,
			itemShelf,
			shelfLayout,
			images,
			footerFont,
			fontFamily,
			MARGIN,
			shelfTop,
		);
	}

	const watermarkWidth = drawWatermark(context, logo, fontFamily, width - MARGIN, watermarkCentreY);

	drawDate(
		context,
		date,
		fontFamily,
		watermarkCentreY,
		width - MARGIN * 2 - watermarkWidth - FOOTER_TEXT_GAP,
	);
	const image = await encodeCanvas(canvas, IMAGE_TYPE, IMAGE_QUALITY);
	const extension = image.type === IMAGE_TYPE ? "webp" : "png";
	return new File([image], `${fileName}.${extension}`, { type: image.type });
}

export function catalogueShareImageClipboardItem(image: Blob) {
	return new ClipboardItem({ [CLIPBOARD_IMAGE_TYPE]: clipboardImage(image) });
}
