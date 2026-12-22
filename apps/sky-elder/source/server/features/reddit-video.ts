import type { RedditVideo } from "@devvit/web/server";
import {
	BufferSource,
	BufferTarget,
	Conversion,
	CustomPathedSource,
	desc,
	HLS_FORMATS,
	Input,
	Mp4OutputFormat,
	Output,
} from "mediabunny";
import { withTimeout } from "../utility/functions.js";

const MAXIMUM_ATTACHMENT_SIZE = 20_971_520 as const;
const ADD_AUDIO_TIMEOUT = 10_000 as const;

async function addAudio(playlistURL: string, duration: number) {
	const input = new Input({
		formats: HLS_FORMATS,
		source: new CustomPathedSource(playlistURL, async ({ path }) => {
			const response = await fetch(path);

			if (!response.ok) {
				throw new Error(`${path} returned ${response.status}.`);
			}

			return new BufferSource(await response.arrayBuffer());
		}),
	});

	const maximumBitrate = (MAXIMUM_ATTACHMENT_SIZE * 8) / (duration + 1);

	const videoTrack = await input.getPrimaryVideoTrack({
		filter: async (track) => {
			const bitrate = (await track.getAverageBitrate()) ?? (await track.getBitrate());
			return bitrate !== null && bitrate <= maximumBitrate;
		},
	});

	const audioTrack = await videoTrack?.getPrimaryPairableAudioTrack({
		sortBy: async (track) => desc((await track.computePacketStats()).averageBitrate),
	});

	if (!(videoTrack && audioTrack)) {
		return null;
	}

	const output = new Output({ format: new Mp4OutputFormat(), target: new BufferTarget() });

	const conversion = await Conversion.init({
		input,
		output,
		tracks: "all",
		video: (track) => ({ discard: track !== videoTrack }),
		audio: (track) => ({ discard: track !== audioTrack }),
		copy: { mode: "forced" },
	});

	await conversion.execute();
	return output.target.buffer;
}

export async function redditVideoWithAudio(redditVideo: RedditVideo | undefined) {
	if (!redditVideo?.hlsUrl || redditVideo.duration === undefined) {
		return null;
	}

	return withTimeout(
		addAudio(redditVideo.hlsUrl, redditVideo.duration),
		ADD_AUDIO_TIMEOUT,
		"Adding audio to the video took too long.",
	);
}
