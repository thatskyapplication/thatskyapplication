import { deepEqual, equal, ok, rejects } from "node:assert/strict";
import { test, type TestContext } from "node:test";
import { AppBskyFeedPost, BlobRef } from "@atproto/api";
import { jsonToLex } from "@atproto/lex-json";
import sharp from "sharp";
import { groupAttachments, prepareEmbeds, type Uploads } from "../source/media.js";

function createPNG(width: number, height: number) {
	return sharp({ create: { width, height, channels: 3, background: "red" } })
		.png({ compressionLevel: 0 })
		.toBuffer();
}

const png = await createPNG(3, 2);
const image = {
	filename: "sky.png",
	url: "https://cdn.discordapp.com/attachments/1/2/sky.png?signature=abc",
	size: png.length,
	description: "A cloud above the village.",
};
const video = {
	filename: "sky.MP4",
	url: "https://cdn.discordapp.com/attachments/1/3/sky.MP4",
	size: 4,
};
const card = {
	url: "https://example.org/announcement",
	title: "An update",
	description: "Coming soon",
};
const external = { uri: card.url, title: card.title, description: card.description };
const thumbnail = {
	url: "https://example.org/image",
	proxy_url: "https://images-ext-1.discordapp.net/external/preview",
};

const imagesBinding = {
	input(stream: ReadableStream<Uint8Array>) {
		return {
			transform({ width, height, fit }: ImageTransform) {
				equal(fit, "scale-down");
				return {
					async output({ format, quality }: ImageOutputOptions) {
						equal(format, "image/webp");
						const data = await new Response(stream).arrayBuffer();
						const result = await sharp(data)
							.resize(width, height, { fit: "inside", withoutEnlargement: true })
							.webp({ quality: quality ?? 80 })
							.toBuffer();
						return { response: () => new Response(result) };
					},
				};
			},
		};
	},
} as unknown as ImagesBinding;

function mockMedia(t: TestContext, response = () => new Response(png)) {
	const requests: string[] = [];
	const uploads: { data: Uint8Array; blob: BlobRef }[] = [];
	t.mock.method(globalThis, "fetch", async (url: string, options: RequestInit) => {
		requests.push(url);
		equal(options.redirect, url === thumbnail.url ? "follow" : "manual");
		return response();
	});
	async function store(data: Uint8Array, mimeType: string) {
		const blob = BlobRef.asBlobRef(
			jsonToLex({
				$type: "blob",
				ref: { $link: "bafkreihdwdcefgh4dqkjv67uzcmw7ojee6xedzdetojuzjevtenxquvyku" },
				mimeType,
				size: data.length,
			}),
		);
		ok(blob instanceof BlobRef);
		uploads.push({ data, blob });
		return blob;
	}

	const upload: Uploads = {
		image: store,
		async video({ body, mimeType }) {
			return store(Buffer.concat(await Array.fromAsync(body)), mimeType);
		},
	};

	return { requests, uploads, upload };
}

for (const count of [1, 4, 5, 10]) {
	test(`Preserves order and alt text for a set of ${count} and prefers attachments to a preview.`, async (t) => {
		const { requests, uploads, upload } = mockMedia(t);
		const attachments = Array.from({ length: count }, (_, index) => ({
			...image,
			url: `${image.url}${index}`,
			description: `Cloud ${index}`,
		}));
		const [embed] = await prepareEmbeds(attachments, [{ ...card, thumbnail }], upload);
		deepEqual(
			requests,
			attachments.map(({ url }) => url),
		);
		equal(uploads.length, count);
		const images = uploads.map(({ data, blob }, index) => {
			deepEqual(data, png);
			equal(blob.mimeType, "image/png");
			return {
				image: blob,
				alt: attachments[index]!.description,
				aspectRatio: { width: 3, height: 2 },
			};
		});
		if (count <= 4) {
			deepEqual(embed, { $type: "app.bsky.embed.images", images });
		} else {
			deepEqual(embed, {
				$type: "app.bsky.embed.gallery",
				items: images.map(({ image, alt, aspectRatio }) => ({
					$type: "app.bsky.embed.gallery#image",
					image,
					alt,
					aspectRatio,
				})),
			});
		}
		ok(
			AppBskyFeedPost.validateRecord({
				$type: "app.bsky.feed.post",
				createdAt: "2026-01-01T00:00:00Z",
				text: "",
				embed,
			}).success,
		);
	});
}

test("Retains JPEG bytes and reports the dimensions after EXIF rotation.", async (t) => {
	const jpeg = await sharp(png).withMetadata({ orientation: 6 }).jpeg().toBuffer();
	const { uploads, upload } = mockMedia(t, () => new Response(jpeg));
	const [embed] = await prepareEmbeds(
		[{ filename: "photo.jpg", url: image.url, size: jpeg.length }],
		[],
		upload,
	);
	const { data, blob } = uploads[0]!;
	deepEqual(data, jpeg);
	equal(blob.mimeType, "image/jpeg");
	deepEqual(embed, {
		$type: "app.bsky.embed.images",
		images: [{ image: blob, alt: "", aspectRatio: { width: 2, height: 3 } }],
	});
});

test("Scales oversized images to WebP and reports their new dimensions.", async (t) => {
	const large = await createPNG(3000, 300);
	ok(large.length > 2_000_000);
	const { uploads, upload } = mockMedia(t, () => new Response(large));
	const attachments = [{ ...image, size: large.length }];
	await rejects(prepareEmbeds(attachments, [], upload), /IMAGES binding/);
	equal(uploads.length, 0);
	const [embed] = await prepareEmbeds(attachments, [], upload, imagesBinding);
	const { data, blob } = uploads[0]!;
	ok(data.length <= 2_000_000);
	equal(blob.mimeType, "image/webp");
	const { format, width, height } = await sharp(data).metadata();
	deepEqual({ format, width, height }, { format: "webp", width: 2400, height: 240 });
	deepEqual(embed, {
		$type: "app.bsky.embed.images",
		images: [{ image: blob, alt: image.description, aspectRatio: { width, height } }],
	});
});

test("Keeps a 1.5 MB attachment whole but compresses the same link preview below 1 MB.", async (t) => {
	const medium = await createPNG(1000, 500);
	ok(medium.length > 1_000_000 && medium.length < 2_000_000);
	const { uploads, upload } = mockMedia(t, () => new Response(medium));
	await prepareEmbeds([{ ...image, size: medium.length }], [], upload);
	ok(medium.equals(uploads[0]!.data));
	const [embed] = await prepareEmbeds([], [{ ...card, thumbnail }], upload, imagesBinding);
	const thumb = uploads[1]!.blob;
	ok(thumb.size <= 1_000_000);
	equal(thumb.mimeType, "image/webp");
	const { width, height } = await sharp(uploads[1]!.data).metadata();
	deepEqual({ width, height }, { width: 1000, height: 500 });
	deepEqual(embed, { $type: "app.bsky.embed.external", external: { ...external, thumb } });
});

test("Rejects animated WebP and APNG before any transforms or uploads.", async (t) => {
	const frames = sharp(Buffer.from([255, 0, 0, 0, 0, 255]), {
		raw: { width: 1, height: 2, channels: 3, pageHeight: 1 },
	});
	// APNG animation control appears after the PNG header and before pixel data.
	const apng = Buffer.concat([
		png.subarray(0, 33),
		Buffer.from("000000086163544c0000000200000000f38d9370", "hex"),
		png.subarray(33),
	]);
	const files = [await frames.webp().toBuffer(), apng];
	const { uploads, upload } = mockMedia(t, () => new Response(files.shift()));
	for (const filename of ["animation.webp", "animation.png"]) {
		await rejects(prepareEmbeds([{ ...image, filename }], [], upload, imagesBinding), /Animated/);
	}
	equal(uploads.length, 0);
});

test("Reports a video's dimensions, description and real type.", async (t) => {
	const bytes = Buffer.from("ftyp");
	const { requests, uploads, upload } = mockMedia(t, () => new Response(bytes));
	const embeds = await prepareEmbeds(
		[
			{
				...video,
				content_type: "video/quicktime",
				description: "Flight",
				width: 1920,
				height: 1080,
			},
		],
		[],
		upload,
	);
	deepEqual(requests, [video.url]);
	const { data, blob } = uploads[0]!;
	deepEqual(data, bytes);
	equal(blob.mimeType, "video/quicktime");
	deepEqual(embeds, [
		{
			$type: "app.bsky.embed.video",
			video: blob,
			alt: "Flight",
			aspectRatio: { width: 1920, height: 1080 },
		},
	]);
});

test("Presents a GIF as a looping video.", async (t) => {
	const { uploads, upload } = mockMedia(t, () => new Response("GIF89a"));
	const embeds = await prepareEmbeds([{ ...video, filename: "wave.gif" }], [], upload);
	const { blob } = uploads[0]!;
	equal(blob.mimeType, "image/gif");
	deepEqual(embeds, [{ $type: "app.bsky.embed.video", video: blob, alt: "", presentation: "gif" }]);
});

test("Groups images by ten and gives every video its own post.", () => {
	const groups = groupAttachments([
		image,
		video,
		...Array.from({ length: 10 }, () => image),
		video,
	]);
	deepEqual(
		groups.map((group) => (group.type === "images" ? group.attachments.length : group.mimeType)),
		[10, "video/mp4", 1, "video/mp4"],
	);
});

test("Rejects unsupported attachments and unsafe URLs before starting any downloads.", async (t) => {
	const { requests, uploads, upload } = mockMedia(t);
	for (const url of [
		"http://cdn.discordapp.com/attachments/image.png",
		"https://cdn.discordapp.com.example.org/attachments/image.png",
		"https://cdn.discordapp.com/unrelated/image.png",
	]) {
		await rejects(prepareEmbeds([{ ...image, url }], [], upload), /Discord attachment/);
	}
	await rejects(
		prepareEmbeds([image, { ...image, filename: "doc.pdf" }], [], upload),
		/unsupported/,
	);
	await rejects(prepareEmbeds([{ ...image, size: 20_000_001 }], [], upload), /20 MB/);
	await rejects(prepareEmbeds([{ ...video, size: 300_000_001 }], [], upload), /300 MB/);
	deepEqual(requests, []);
	deepEqual(uploads, []);
});

test("Aborts the post if a required attachment expires or exceeds the download budget.", async (t) => {
	const responses = [
		Response.redirect("https://example.org/untrusted"),
		new Response(null, { status: 403 }),
		new Response(png, { headers: { "content-length": "20000001" } }),
	];
	const { uploads, upload } = mockMedia(t, () => responses.shift()!);
	await rejects(prepareEmbeds([image], [card], upload), /unavailable/);
	await rejects(prepareEmbeds([image], [card], upload), /unavailable/);
	await rejects(prepareEmbeds([image], [card], upload), /too large/);
	equal(uploads.length, 0);
});

test("Propagates a failed attachment upload even when a link preview is available.", async (t) => {
	const { requests, upload } = mockMedia(t);
	await rejects(
		prepareEmbeds([image], [{ ...card, thumbnail }], {
			...upload,
			async image() {
				throw new Error("Upload failed");
			},
		}),
		/Upload failed/,
	);
	deepEqual(requests, [image.url]);
});

test("Fails instead of posting a link without its thumbnail when the upload fails.", async (t) => {
	const { upload } = mockMedia(t);
	await rejects(
		prepareEmbeds([], [{ ...card, thumbnail }], {
			...upload,
			async image() {
				throw new Error("Upload failed");
			},
		}),
		/Upload failed/,
	);
});

test("Loads a thumbnail from its own address and keeps the link if the thumbnail is gone.", async (t) => {
	const responses = [new Response(png), new Response(null, { status: 404 })];
	const { requests, uploads, upload } = mockMedia(t, () => responses.shift()!);
	const [embed] = await prepareEmbeds([], [{ ...card, thumbnail }], upload);
	deepEqual(embed, {
		$type: "app.bsky.embed.external",
		external: { ...external, thumb: uploads[0]!.blob },
	});
	deepEqual(await prepareEmbeds([], [{ ...card, thumbnail }], upload), [
		{ $type: "app.bsky.embed.external", external },
	]);
	deepEqual(await prepareEmbeds([], [{ url: card.url }], upload), []);
	deepEqual(requests, [thumbnail.url, thumbnail.url]);
	equal(uploads.length, 1);
});
