import { enGB, epochSeconds, shardEruption, skyNow } from "@thatskyapplication/utility";
import { client } from "../fluxer.js";
import type { Command } from "./index.js";

export default {
	names: ["shard-eruption", "shard"],
	async execute(data) {
		const now = skyNow();
		const shard = shardEruption(now);

		if (!shard) {
			await client.api.channels.createMessage(data.channel_id, {
				content: "There is no shard eruption today.",
				message_reference: {
					message_id: data.id,
					channel_id: data.channel_id,
					fail_if_not_exists: false,
				},
			});

			return;
		}

		const timestamps = shard.timestamps
			.map(({ start, end }) => {
				const line = `<t:${epochSeconds(start)}:s> - <t:${epochSeconds(end)}:s>`;
				return Temporal.ZonedDateTime.compare(now, end) >= 0 ? `~~${line}~~` : line;
			})
			.join("\n");

		const reward = shard.strong
			? `${shard.reward} Ascended Candle${shard.reward === 1 ? "" : "s"}`
			: `${shard.reward} Light`;

		const memory =
			shard.memory === null ? "" : ` | ${enGB.general["shard-memories"][shard.memory]}`;

		await client.api.channels.createMessage(data.channel_id, {
			content: `**${shard.strong ? "Strong" : "Regular"} Shard** in ${shard.realm} (${shard.area})\nReward: ${reward}${memory}\n${timestamps}`,
			message_reference: {
				message_id: data.id,
				channel_id: data.channel_id,
				fail_if_not_exists: false,
			},
		});
	},
} satisfies Command;
