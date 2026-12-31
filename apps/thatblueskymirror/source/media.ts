import { Buffer } from "node:buffer";
import type { AppBskyEmbedImages, AppBskyEmbedVideo, AppBskyFeedPost, BlobRef } from "@atproto/api";
import type { APIAttachment, APIEmbed } from "discord-api-types/v10";
import { imageSize } from "image-size";
import type { Video } from "./video.js";

const MAXIMUM_IMAGE_INPUT_BYTES = 20_000_000 as const;
const MAXIMUM_IMAGE_BYTES = 2_000_000 as const;
const MAXIMUM_THUMBNAIL_INPUT_BYTES = 10_000_000 as const;
const MAXIMUM_THUMBNAIL_BYTES = 1_000_000 as const;
const MAXIMUM_VIDEO_BYTES = 300_000_000 as const;
const MAXIMUM_IMAGES_EMBED = 4 as const;
const MAXIMUM_IMAGES_GALLERY = 10 as const;
const IMAGE_EDGES = [2_400, 1_800, 1_200, 800] as const;
const IMAGE_DOWNLOAD_TIMEOUT_MILLISECONDS = 60_000 as const;
const VIDEO_DOWNLOAD_TIMEOUT_MILLISECONDS = 360_000 as const;

const VIDEO_MIME_TYPES: ReadonlyMap<string, string> = new Map([
	["gif", "image/gif"],
	["mov", "video/quicktime"],
	["mp4", "video/mp4"],
	["mpeg", "video/mpeg"],
	["webm", "video/webm"],
]);

type Attachment = Pick<
	APIAttachment,
	"url" | "filename" | "size" | "content_type" | "description" | "width" | "height"
>;

type AttachmentGroup =
	| { type: "images"; attachments: Attachment[] }
	| { type: "video"; attachment: Attachment; mimeType: string };

export type Embed = NonNullable<AppBskyFeedPost.Record["embed"]>;

export interface Uploads {
	image: (data: Uint8Array, mimeType: string) => Promise<BlobRef>;
	video: (video: Video) => Promise<BlobRef>;
}

async function fetchMedia(
	url: string,
	maximumBytes: number,
	timeout: number,
	// Workers reject fetch's "error" redirect mode.
	redirect: "follow" | "manual" = "manual",
) {
	const response = await fetch(url, { redirect, signal: AbortSignal.timeout(timeout) });

	if (
		!response.ok ||
		!response.body ||
		Number(response.headers.get("content-length")) > maximumBytes
	) {
		await response.body?.cancel();
		throw new Error(`Discord media is unavailable or too large (HTTP ${response.status}).`);
	}

	return response.body;
}

async function downloadImage(url: string, maximumBytes: number, redirect?: "follow") {
	const chunks: Uint8Array[] = [];
	let length = 0;

	const body: AsyncIterable<Uint8Array> = await fetchMedia(
		url,
		maximumBytes,
		IMAGE_DOWNLOAD_TIMEOUT_MILLISECONDS,
		redirect,
	);

	for await (const chunk of body) {
		length += chunk.length;

		if (length > maximumBytes) {
			throw new Error("Discord media is too large.");
		}

		chunks.push(chunk);
	}

	return Buffer.concat(chunks);
}

function imageInformation(data: Buffer) {
	let metadata: ReturnType<typeof imageSize>;

	try {
		metadata = imageSize(data);
	} catch (error) {
		throw new Error("Could not read the attached image.", { cause: error });
	}

	const { type, width, height, orientation = 1 } = metadata;

	// APNG has an 8-byte animation control chunk. WebP uses the VP8X animation flag.
	if (
		(type === "png" && data.includes("\x00\x00\x00\x08acTL")) ||
		(type === "webp" && data.toString("ascii", 12, 16) === "VP8X" && (data[20]! & 2) !== 0)
	) {
		throw new Error("Animated PNG and WebP images cannot be mirrored.");
	}

	if (type !== "jpg" && type !== "png" && type !== "webp") {
		throw new Error("Only JPEG, PNG and WebP images are supported.");
	}

	return {
		mimeType: type === "jpg" ? "image/jpeg" : `image/${type}`,
		aspectRatio:
			orientation >= 5 && orientation <= 8 ? { width: height, height: width } : { width, height },
	};
}

async function uploadImage(
	data: Buffer,
	upload: Uploads["image"],
	images: ImagesBinding | undefined,
	maximumBytes: number,
) {
	const { mimeType, aspectRatio } = imageInformation(data);

	if (data.length <= maximumBytes) {
		return { image: await upload(data, mimeType), aspectRatio };
	}

	if (!images) {
		throw new Error("Oversized images require the Cloudflare IMAGES binding.");
	}

	for (const edge of IMAGE_EDGES) {
		const stream = new ReadableStream<Uint8Array>({
			start(controller) {
				controller.enqueue(data);
				controller.close();
			},
		});

		const output = await images
			.input(stream)
			.transform({ width: edge, height: edge, fit: "scale-down" })
			.output({ format: "image/webp", quality: 90 });

		const resized = Buffer.from(await output.response().arrayBuffer());

		if (resized.length <= maximumBytes) {
			const information = imageInformation(resized);

			return {
				image: await upload(resized, information.mimeType),
				aspectRatio: information.aspectRatio,
			};
		}
	}

	throw new Error("Image is too large to mirror.");
}

function videoMimeType({ content_type, filename }: Attachment) {
	if (!content_type) {
		return VIDEO_MIME_TYPES.get(filename.slice(filename.lastIndexOf(".") + 1).toLowerCase());
	}

	const [mimeType] = content_type.split(";");
	return VIDEO_MIME_TYPES.values().find((videoType) => videoType === mimeType);
}

export function groupAttachments(attachments: Attachment[]) {
	const groups: AttachmentGroup[] = [];
	let images: Attachment[] = [];

	for (const attachment of attachments) {
		const url = new URL(attachment.url);

		if (url.origin !== "https://cdn.discordapp.com" || !url.pathname.startsWith("/attachments/")) {
			throw new Error("Expected a Discord attachment.");
		}

		const mimeType = videoMimeType(attachment);

		if (mimeType) {
			if (attachment.size > MAXIMUM_VIDEO_BYTES) {
				throw new Error("Bluesky accepts videos up to 300 MB.");
			}

			groups.push({ type: "video", attachment, mimeType });
			continue;
		}

		if (!/\.(?:jpe?g|png|webp)$/i.test(attachment.filename)) {
			throw new Error("This attachment type is unsupported.");
		}

		if (attachment.size > MAXIMUM_IMAGE_INPUT_BYTES) {
			throw new Error("The mirror accepts images up to 20 MB each.");
		}

		if (images.length === 0 || images.length === MAXIMUM_IMAGES_GALLERY) {
			images = [];
			groups.push({ type: "images", attachments: images });
		}

		images.push(attachment);
	}

	return groups;
}

async function linkEmbed(
	embeds: APIEmbed[],
	upload: Uploads["image"],
	images: ImagesBinding | undefined,
): Promise<Embed | null> {
	const card = embeds.find(({ url, title }) => url && /^https?:\/\//i.test(url) && title);

	if (!card?.url || !card.title) {
		return null;
	}

	const external = { uri: card.url, title: card.title, description: card.description ?? "" };
	// Discord's image proxy refuses requests from Workers.
	const preview = card.thumbnail?.url ?? card.image?.url;

	if (preview) {
		try {
			const { image } = await uploadImage(
				await downloadImage(preview, MAXIMUM_THUMBNAIL_INPUT_BYTES, "follow"),
				upload,
				images,
				MAXIMUM_THUMBNAIL_BYTES,
			);

			return { $type: "app.bsky.embed.external", external: { ...external, thumb: image } };
		} catch {
			// A missing thumbnail shouldn't block publication.
		}
	}

	return { $type: "app.bsky.embed.external", external };
}

async function videoEmbed(
	{ url, size, filename, description, width, height }: Attachment,
	mimeType: string,
	upload: Uploads["video"],
): Promise<Embed> {
	const body: AsyncIterable<Uint8Array> = await fetchMedia(
		url,
		MAXIMUM_VIDEO_BYTES,
		VIDEO_DOWNLOAD_TIMEOUT_MILLISECONDS,
	);

	const embed: AppBskyEmbedVideo.Main = {
		video: await upload({ body, size, mimeType, name: filename }),
		alt: description ?? "",
	};

	if (width && height) {
		embed.aspectRatio = { width, height };
	}

	if (mimeType === "image/gif") {
		embed.presentation = "gif";
	}

	return { $type: "app.bsky.embed.video", ...embed };
}

async function imagesEmbed(
	attachments: Attachment[],
	upload: Uploads["image"],
	binding: ImagesBinding | undefined,
): Promise<Embed> {
	const images: AppBskyEmbedImages.Image[] = [];

	for (const { url, description } of attachments) {
		const data = await downloadImage(url, MAXIMUM_IMAGE_INPUT_BYTES);
		const uploaded = await uploadImage(data, upload, binding, MAXIMUM_IMAGE_BYTES);
		images.push({ ...uploaded, alt: description ?? "" });
	}

	if (images.length <= MAXIMUM_IMAGES_EMBED) {
		return { $type: "app.bsky.embed.images", images };
	}

	return {
		$type: "app.bsky.embed.gallery",
		items: images.map(({ image, alt, aspectRatio }) => ({
			$type: "app.bsky.embed.gallery#image" as const,
			image,
			alt,
			aspectRatio,
		})),
	};
}

export async function prepareEmbeds(
	attachments: Attachment[],
	embeds: APIEmbed[],
	uploads: Uploads,
	images?: ImagesBinding,
) {
	const prepared: Embed[] = [];

	if (attachments.length === 0) {
		const link = await linkEmbed(embeds, uploads.image, images);

		if (link) {
			prepared.push(link);
		}
	}

	for (const group of groupAttachments(attachments)) {
		prepared.push(
			group.type === "video"
				? await videoEmbed(group.attachment, group.mimeType, uploads.video)
				: await imagesEmbed(group.attachments, uploads.image, images),
		);
	}

	return prepared;
}
