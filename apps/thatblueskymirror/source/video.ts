import { setTimeout } from "node:timers/promises";
import { type Agent, type AppBskyVideoDefs, BlobRef } from "@atproto/api";
import { type JsonValue, jsonToLex } from "@atproto/lex-json";

const VIDEO_SERVICE_URL = "https://video.bsky.app/xrpc" as const;
const TOKEN_LIFETIME_SECONDS = 1_800 as const;
const REQUEST_TIMEOUT_MILLISECONDS = 120_000 as const;
const REQUEST_RETRY_DELAYS_MILLISECONDS = [1_000, 3_000, 10_000, 30_000] as const;
const PROCESSING_POLL_INTERVAL_MILLISECONDS = 3_000 as const;
const PROCESSING_TIMEOUT_MILLISECONDS = 300_000 as const;

export type VideoAgent = Pick<Agent, "com"> & { dispatchUrl: URL };

export interface Video {
	body: AsyncIterable<Uint8Array>;
	size: number;
	mimeType: string;
	name: string;
}

type JobStatus = Omit<AppBskyVideoDefs.JobStatus, "blob"> & { blob?: JsonValue };

async function request<Result>(path: string, init: RequestInit = {}) {
	for (let attempt = 0; ; attempt++) {
		const delay = REQUEST_RETRY_DELAYS_MILLISECONDS[attempt];
		let response: Response;

		try {
			response = await fetch(`${VIDEO_SERVICE_URL}/${path}`, {
				...init,
				signal: AbortSignal.timeout(REQUEST_TIMEOUT_MILLISECONDS),
			});

			if (response.ok) {
				return await response.json<Result>();
			}
		} catch (error) {
			if (delay === undefined) {
				throw error;
			}

			await setTimeout(delay);
			continue;
		}

		const body = await response
			.json<{ error?: string; message?: string } | null>()
			.catch(() => null);

		const temporary =
			response.status >= 500 ||
			response.status === 429 ||
			body?.error === "UploadNotReady" ||
			body?.error === "ServiceOverloaded";

		if (temporary && delay !== undefined) {
			await setTimeout(delay);
			continue;
		}

		const reason = body?.message ?? body?.error ?? "no reason given";
		throw new Error(`Bluesky video request failed (HTTP ${response.status}): ${reason}`);
	}
}

async function* readParts(body: AsyncIterable<Uint8Array>, size: number, partSize: number) {
	let part = new Uint8Array(Math.min(partSize, size));
	let filled = 0;
	let remaining = size;

	for await (const chunk of body) {
		let offset = 0;

		while (offset < chunk.length) {
			if (remaining === 0) {
				throw new Error("Discord sent a different video size than expected.");
			}

			const slice = chunk.subarray(offset, offset + part.length - filled);
			part.set(slice, filled);
			filled += slice.length;
			offset += slice.length;

			if (filled === part.length) {
				yield part;
				remaining -= filled;
				filled = 0;
				part = new Uint8Array(Math.min(partSize, remaining));
			}
		}
	}

	if (remaining > 0) {
		throw new Error("Discord sent a different video size than expected.");
	}
}

async function processedVideo(jobId: string, initialStatus: JobStatus) {
	const deadline = Date.now() + PROCESSING_TIMEOUT_MILLISECONDS;
	let status = initialStatus;

	// Bluesky can report a video it already has as failed, alongside its blob.
	while (!status.blob) {
		if (status.state === "JOB_STATE_FAILED") {
			throw new Error(
				`Bluesky could not process the video: ${status.message ?? status.error ?? "unknown error"}`,
			);
		}

		if (Date.now() > deadline) {
			throw new Error(
				"Bluesky is still processing the video. Run the command again in a few minutes.",
			);
		}

		await setTimeout(PROCESSING_POLL_INTERVAL_MILLISECONDS);

		const { jobStatus } = await request<{ jobStatus: JobStatus }>(
			`app.bsky.video.getJobStatus?jobId=${encodeURIComponent(jobId)}`,
		);

		status = jobStatus;
	}

	const blob = BlobRef.asBlobRef(jsonToLex(status.blob));

	if (!blob) {
		throw new Error("Invalid Bluesky video response.");
	}

	return blob;
}

export async function uploadVideo(agent: VideoAgent, { body, size, mimeType, name }: Video) {
	const { data } = await agent.com.atproto.server.getServiceAuth({
		aud: `did:web:${agent.dispatchUrl.hostname}`,
		lxm: "com.atproto.repo.uploadBlob",
		exp: Math.floor(Date.now() / 1_000) + TOKEN_LIFETIME_SECONDS,
	});

	const jsonHeaders = {
		Authorization: `Bearer ${data.token}`,
		"Content-Type": "application/json",
	} as const;

	const { jobId, partSizeBytes } = await request<{ jobId: string; partSizeBytes: number }>(
		"app.bsky.video.startUpload",
		{
			method: "POST",
			headers: jsonHeaders,
			body: JSON.stringify({ sizeBytes: size, mimeType, name }),
		},
	);

	const jobBody = JSON.stringify({ jobId });
	let finished: { completedJobId: string; jobStatus: JobStatus };

	try {
		let partNumber = 1;

		for await (const part of readParts(body, size, partSizeBytes)) {
			await request(
				`app.bsky.video.uploadPart?jobId=${encodeURIComponent(jobId)}&partNumber=${partNumber}`,
				{
					method: "POST",
					headers: { ...jsonHeaders, "Content-Type": "application/octet-stream" },
					body: part,
				},
			);

			partNumber++;
		}

		finished = await request("app.bsky.video.finishUpload", {
			method: "POST",
			headers: jsonHeaders,
			body: jobBody,
		});
	} catch (error) {
		// Unfinished uploads count towards the account's daily limit.
		await request("app.bsky.video.abortUpload", {
			method: "POST",
			headers: jsonHeaders,
			body: jobBody,
		}).catch(() => null);

		throw error;
	}

	return processedVideo(finished.completedJobId, finished.jobStatus);
}
