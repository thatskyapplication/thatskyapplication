import { fileURLToPath } from "node:url";
import { type AvifConfig, createCanvas, GlobalFonts, type Image, loadImage } from "@napi-rs/canvas";
import pQueue from "p-queue";
import {
	drawFriendshipTreePanel,
	type FriendshipTree,
	type FriendshipTreeLayout,
	type FriendshipTreeText,
	type FriendshipTreeVariant,
	formatEmojiURL,
	friendshipTreeEmojiIds,
	friendshipTreeFor,
	friendshipTreeLayout,
	friendshipTreeText,
	type LegacyFriendshipTree,
	type MessageFormatting,
	productionEmojis,
	type SeasonIds,
	type Snowflake,
	type Spirit,
	type SpiritIds,
} from "@thatskyapplication/utility";

const FONTS = [
	{ file: "Lato-Light.ttf", family: "Lato", weight: 300 },
	{ file: "Lato-Regular.ttf", family: "Lato", weight: 400 },
	{ file: "GenJyuuGothic-Normal.subset.ttf", family: "Gen Jyuu Gothic", weight: 300 },
	{ file: "NotoSansKR-Regular.subset.otf", family: "Noto Sans KR", weight: 400 },
	{ file: "NotoSansSC-Regular.subset.otf", family: "Noto Sans SC", weight: 400 },
] as const;

const TEXT_FONT_FAMILY = "Lato" as const;

const LEVEL_BADGE_FONT_FAMILIES: Readonly<
	Partial<Record<string, (typeof FONTS)[number]["family"]>>
> = {
	ja: "Gen Jyuu Gothic",
	ko: "Noto Sans KR",
	"zh-CN": "Noto Sans SC",
	"zh-TW": "Noto Sans SC",
};

const EMOJI_FETCH_TIMEOUT_MILLISECONDS = 10_000 as const;
const BACKGROUND_FETCH_TIMEOUT_MILLISECONDS = 10_000 as const;
const IMAGE_DIMENSION = 1750 as const;
const AVIF_ENCODING_OPTIONS = { quality: 70, speed: 6 } as const satisfies AvifConfig;
const EMOJIS = productionEmojis();

type FriendshipTreeLocalisation = Pick<MessageFormatting, "locale" | "t">;

interface FriendshipTreeRenderOptions extends FriendshipTreeLocalisation {
	tree: FriendshipTree | LegacyFriendshipTree;
	spirit: Spirit;
	background?: Uint8Array | Promise<Uint8Array | undefined> | undefined;
}

interface FriendshipTreeImageOptions extends FriendshipTreeLocalisation {
	cdnURL: string;
	logger?: { warn(object: unknown, message: string): void } | undefined;
}

for (const { file, family, weight } of FONTS) {
	if (
		!GlobalFonts.registerFromPath(
			fileURLToPath(new URL(`../assets/${file}`, import.meta.url)),
			family,
			{ weight },
		)
	) {
		throw new Error(`Failed to load ${file}.`);
	}
}

const measuringContext = createCanvas(1, 1).getContext("2d");
const emojiImages = new Map<Snowflake, Promise<Image>>();
const renderQueue = new pQueue({ concurrency: 2 });

function emojiImage(id: Snowflake) {
	const cached = emojiImages.get(id);

	if (cached) {
		return cached;
	}

	const image = fetch(formatEmojiURL(id), {
		signal: AbortSignal.timeout(EMOJI_FETCH_TIMEOUT_MILLISECONDS),
	}).then(async (response) => {
		if (!response.ok) {
			throw new Error(`The CDN returned ${response.status} for emoji ${id}.`);
		}

		return loadImage(await response.arrayBuffer());
	});

	emojiImages.set(id, image);
	image.catch(() => emojiImages.delete(id));
	return image;
}

async function emojiImagesFor(layout: FriendshipTreeLayout, seasonId: SeasonIds | undefined) {
	return new Map(
		await Promise.all(
			Array.from(
				friendshipTreeEmojiIds(layout, seasonId, EMOJIS),
				async (id) => [id, await emojiImage(id)] as const,
			),
		),
	);
}

function localisedFriendshipTreeText(
	layout: FriendshipTreeLayout,
	localisation: FriendshipTreeLocalisation,
) {
	const family = LEVEL_BADGE_FONT_FAMILIES[localisation.locale];

	return friendshipTreeText(layout, localisation, measuringContext, {
		badge: family ? `${TEXT_FONT_FAMILY}, "${family}"` : TEXT_FONT_FAMILY,
		cost: TEXT_FONT_FAMILY,
	});
}

async function drawFriendshipTree(
	layout: FriendshipTreeLayout,
	seasonId: SeasonIds | undefined,
	background: FriendshipTreeRenderOptions["background"],
	treeText: FriendshipTreeText,
) {
	const [images, backgroundBytes] = await Promise.all([
		emojiImagesFor(layout, seasonId),
		background,
	]);

	return renderQueue.add(async () => {
		const photo = backgroundBytes ? await loadImage(backgroundBytes) : null;

		if (!photo) {
			const canvas = createCanvas(layout.width, layout.height);

			drawFriendshipTreePanel(canvas.getContext("2d"), layout, images, seasonId, treeText, EMOJIS);

			return canvas.encode("avif", AVIF_ENCODING_OPTIONS);
		}

		if (photo.width !== photo.height) {
			throw new Error(
				`Friendship tree backgrounds must be square, but this one is ${photo.width}x${photo.height}.`,
			);
		}

		const canvas = createCanvas(IMAGE_DIMENSION, IMAGE_DIMENSION);
		const context = canvas.getContext("2d");
		context.drawImage(photo, 0, 0, IMAGE_DIMENSION, IMAGE_DIMENSION);

		const scale = Math.min(1, IMAGE_DIMENSION / layout.height);

		context.translate(
			IMAGE_DIMENSION - layout.width * scale,
			(IMAGE_DIMENSION - layout.height * scale) / 2,
		);

		context.scale(scale, scale);
		drawFriendshipTreePanel(context, layout, images, seasonId, treeText, EMOJIS);
		return canvas.encode("avif", AVIF_ENCODING_OPTIONS);
	});
}

export async function renderFriendshipTree({
	tree,
	spirit,
	background,
	...localisation
}: FriendshipTreeRenderOptions) {
	const layout = friendshipTreeLayout(tree, spirit);
	const seasonId =
		spirit.isSeasonalSpirit() || spirit.isGuideSpirit() ? spirit.seasonId : undefined;

	return drawFriendshipTree(
		layout,
		seasonId,
		background,
		localisedFriendshipTreeText(layout, localisation),
	);
}

const friendshipTreeImages = new Map<string, Promise<Buffer>>();
const cachedFriendshipTreeImages = new Set<string>();
const friendshipTreeBackgrounds = new Map<
	SpiritIds,
	ReturnType<typeof fetchFriendshipTreeBackground>
>();

function friendshipTreeDrawing(
	spirit: Spirit,
	variant: FriendshipTreeVariant,
	localisation: FriendshipTreeLocalisation,
) {
	const tree = friendshipTreeFor(spirit, variant);

	if (!tree || tree.length === 0) {
		return null;
	}

	const seasonId =
		spirit.isSeasonalSpirit() || spirit.isGuideSpirit() ? spirit.seasonId : undefined;

	const layout = friendshipTreeLayout(tree, spirit);
	const treeText = localisedFriendshipTreeText(layout, localisation);

	const key =
		treeText.badges.size === 0
			? `${spirit.id}-${variant}`
			: `${spirit.id}-${variant}-${treeText.badgeFont}-${[...treeText.badges.values()].join("|")}`;

	return { key, layout, seasonId, treeText };
}

async function fetchFriendshipTreeBackground(
	spiritId: SpiritIds,
	{ cdnURL, logger }: FriendshipTreeImageOptions,
) {
	try {
		const response = await fetch(`${cdnURL}/spirits/${spiritId}/friendship_tree/background.avif`, {
			signal: AbortSignal.timeout(BACKGROUND_FETCH_TIMEOUT_MILLISECONDS),
		});

		if (response.ok) {
			return { background: new Uint8Array(await response.arrayBuffer()), cacheable: true };
		}

		if (response.status === 404) {
			return { background: undefined, cacheable: true };
		}

		logger?.warn(
			{ spiritId, status: response.status },
			"Unexpected response fetching a friendship tree background.",
		);
	} catch (error) {
		logger?.warn(error, "Failed to fetch a friendship tree background.");
	}

	return { background: undefined, cacheable: false };
}

function friendshipTreeBackground(spiritId: SpiritIds, options: FriendshipTreeImageOptions) {
	const cached = friendshipTreeBackgrounds.get(spiritId);

	if (cached) {
		return cached;
	}

	const background = fetchFriendshipTreeBackground(spiritId, options).then((result) => {
		if (!result.cacheable) {
			friendshipTreeBackgrounds.delete(spiritId);
		}

		return result;
	});

	friendshipTreeBackgrounds.set(spiritId, background);
	return background;
}

export function isFriendshipTreeImageCached(
	spirit: Spirit,
	variant: FriendshipTreeVariant,
	localisation: FriendshipTreeLocalisation,
) {
	const drawing = friendshipTreeDrawing(spirit, variant, localisation);
	return drawing !== null && cachedFriendshipTreeImages.has(drawing.key);
}

export function friendshipTreeImage(
	spirit: Spirit,
	variant: FriendshipTreeVariant,
	options: FriendshipTreeImageOptions,
) {
	const drawing = friendshipTreeDrawing(spirit, variant, options);

	if (!drawing) {
		return Promise.reject(new Error(`Spirit ${spirit.id} has no ${variant} friendship tree.`));
	}

	const { key, layout, seasonId, treeText } = drawing;
	const cached = friendshipTreeImages.get(key);

	if (cached) {
		return cached;
	}

	const image = (async () => {
		const backgroundResult = friendshipTreeBackground(spirit.id, options);

		const buffer = await drawFriendshipTree(
			layout,
			seasonId,
			backgroundResult.then(({ background }) => background),
			treeText,
		);

		if ((await backgroundResult).cacheable) {
			cachedFriendshipTreeImages.add(key);
		} else {
			friendshipTreeImages.delete(key);
		}

		return buffer;
	})();

	friendshipTreeImages.set(key, image);
	image.catch(() => friendshipTreeImages.delete(key));
	return image;
}
