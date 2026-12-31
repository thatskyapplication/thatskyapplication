import { deepEqual, equal, rejects } from "node:assert/strict";
import { syncBuiltinESMExports } from "node:module";
import { test, type TestContext } from "node:test";
import { Agent } from "@atproto/api";
import { uploadVideo } from "../source/video.js";

const bytes = Buffer.from("0123456789");

const blob = {
	$type: "blob",
	ref: { $link: "bafkreihdwdcefgh4dqkjv67uzcmw7ojee6xedzdetojuzjevtenxquvyku" },
	mimeType: "video/mp4",
	size: bytes.length,
};

const agent = Object.assign(
	new Agent({
		did: "did:plc:abcdefghijklmnopqrstuvwx",
		fetchHandler: async () => Response.json({ token: "service-token" }),
	}),
	{ dispatchUrl: new URL("https://pds.example.org") },
);

function mockService(t: TestContext, overrides: Record<string, (() => Response)[]> = {}) {
	const requests: { method: string; parameters: object; body: string }[] = [];
	t.mock.timers.enable({ apis: ["setTimeout"] });
	syncBuiltinESMExports();
	t.after(() => {
		t.mock.timers.reset();
		syncBuiltinESMExports();
	});

	t.mock.method(globalThis, "fetch", async (input: string, init: RequestInit) => {
		const { origin, pathname, searchParams } = new URL(input);
		equal(origin, "https://video.bsky.app");
		const method = pathname.split(".").at(-1)!;

		if (method !== "getJobStatus") {
			equal(new Headers(init.headers).get("authorization"), "Bearer service-token");
		}

		requests.push({
			method,
			parameters: Object.fromEntries(searchParams),
			body: await new Response(init.body).text(),
		});

		const override = overrides[method]?.shift();

		if (override) {
			return override();
		}

		switch (method) {
			case "startUpload":
				return Response.json({ jobId: "upload", partSizeBytes: 4 });
			case "finishUpload":
				return Response.json({
					completedJobId: "processing",
					jobStatus: { state: "JOB_STATE_CREATED" },
				});
			case "getJobStatus":
				return Response.json({ jobStatus: { state: "JOB_STATE_COMPLETED", blob } });
			default:
				return Response.json({});
		}
	});

	return requests;
}

async function upload(t: TestContext, body = bytes) {
	const ticker = setInterval(() => t.mock.timers.tick(10_000), 1);

	try {
		return await uploadVideo(agent, {
			body: new Response(body).body as AsyncIterable<Uint8Array>,
			size: bytes.length,
			mimeType: "video/mp4",
			name: "flight.mp4",
		});
	} finally {
		clearInterval(ticker);
	}
}

test("Uploads a video in ordered parts and waits for its processed file.", async (t) => {
	const requests = mockService(t);
	const video = await upload(t);
	equal(video.mimeType, "video/mp4");
	equal(video.size, bytes.length);

	deepEqual(requests, [
		{
			method: "startUpload",
			parameters: {},
			body: JSON.stringify({ sizeBytes: 10, mimeType: "video/mp4", name: "flight.mp4" }),
		},
		{ method: "uploadPart", parameters: { jobId: "upload", partNumber: "1" }, body: "0123" },
		{ method: "uploadPart", parameters: { jobId: "upload", partNumber: "2" }, body: "4567" },
		{ method: "uploadPart", parameters: { jobId: "upload", partNumber: "3" }, body: "89" },
		{ method: "finishUpload", parameters: {}, body: JSON.stringify({ jobId: "upload" }) },
		{ method: "getJobStatus", parameters: { jobId: "processing" }, body: "" },
	]);
});

test("Sends the same part again after a temporary failure.", async (t) => {
	const requests = mockService(t, {
		uploadPart: [
			() => {
				throw new TypeError("Connection lost.");
			},
			() => new Response(null, { status: 503 }),
			() => new Response("{"),
		],
	});

	await upload(t);

	deepEqual(
		requests.filter(({ method }) => method === "uploadPart").map(({ body }) => body),
		["0123", "0123", "0123", "0123", "4567", "89"],
	);
});

test("Keeps a finished upload through a short outage.", async (t) => {
	const outage = () => new Response(null, { status: 502 });
	const notReady = () => Response.json({ error: "UploadNotReady" }, { status: 400 });
	const overloaded = () =>
		Response.json({ error: "ServiceOverloaded", message: "Busy." }, { status: 400 });
	const requests = mockService(t, {
		finishUpload: [notReady, overloaded, notReady],
		getJobStatus: [outage, outage, outage, outage],
	});

	equal((await upload(t)).size, bytes.length);
	equal(requests.filter(({ method }) => method === "startUpload").length, 1);
});

test("Shows why Bluesky refused a video.", async (t) => {
	const requests = mockService(t, {
		startUpload: [
			() =>
				Response.json(
					{ error: "DailyLimitExceeded", message: "Daily limit reached." },
					{ status: 400 },
				),
		],
	});

	await rejects(upload(t), {
		message: "Bluesky video request failed (HTTP 400): Daily limit reached.",
	});

	equal(requests.length, 1);
});

test("Includes Bluesky's reason when a request keeps failing.", async (t) => {
	const busy = () => Response.json({ message: "At capacity." }, { status: 503 });
	mockService(t, { startUpload: [busy, busy, busy, busy, busy] });

	await rejects(upload(t), {
		message: "Bluesky video request failed (HTTP 503): At capacity.",
	});
});

test("Aborts an upload that Bluesky does not finish.", async (t) => {
	const requests = mockService(t, {
		finishUpload: [() => Response.json({ error: "MissingParts" }, { status: 400 })],
	});

	await rejects(upload(t), { message: "Bluesky video request failed (HTTP 400): MissingParts" });
	equal(requests.at(-1)?.method, "abortUpload");
});

test("Shows why processing failed, but accepts a video Bluesky already has.", async (t) => {
	mockService(t, {
		getJobStatus: [
			() => Response.json({ jobStatus: { state: "JOB_STATE_FAILED", message: "Too long." } }),
			() =>
				Response.json({
					jobStatus: { state: "JOB_STATE_FAILED", error: "already_exists", blob },
				}),
		],
	});

	await rejects(upload(t), {
		message: "Bluesky could not process the video: Too long.",
	});

	equal((await upload(t)).size, bytes.length);
});

test("Aborts the upload when Discord sends too much or too little.", async (t) => {
	const requests = mockService(t);

	for (const body of [bytes.subarray(0, 9), Buffer.concat([bytes, bytes])]) {
		await rejects(upload(t, body), /different video size/);
		equal(requests.at(-1)?.method, "abortUpload");
	}
});
