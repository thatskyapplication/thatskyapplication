import {
	type APIChatInputApplicationCommandInteraction,
	ButtonStyle,
	ComponentType,
	MessageFlags,
} from "@discordjs/core";
import { t } from "i18next";
import { WEBSITE_URL } from "@thatskyapplication/utility";
import database from "../database.js";
import { client } from "../discord.js";
import { interactionInvoker } from "../utility/functions.js";

export async function pushNotificationsUpsell(
	interaction: APIChatInputApplicationCommandInteraction,
) {
	if (interaction.data.name !== t("schedule.command-name", { ns: "commands" })) {
		return false;
	}

	const userId = interactionInvoker(interaction).id;
	const seenAt = new Date();

	const usersPacket = await database
		.insertInto("users")
		.values({ discord_user_id: userId, push_notifications_upsell_seen_at: seenAt })
		.onConflict((oc) =>
			oc
				.column("discord_user_id")
				.doUpdateSet({ push_notifications_upsell_seen_at: seenAt })
				.where("users.push_notifications_upsell_seen_at", "is", null),
		)
		.returning("discord_user_id")
		.executeTakeFirst();

	if (!usersPacket) {
		return false;
	}

	try {
		await client.api.interactions.followUp(interaction.application_id, interaction.token, {
			components: [
				{
					type: ComponentType.Section,
					accessory: {
						type: ComponentType.Button,
						style: ButtonStyle.Link,
						url: String(new URL("schedule?notifications", WEBSITE_URL)),
						label: "Notifications",
					},
					components: [
						{
							type: ComponentType.TextDisplay,
							content:
								"## Get notified when things happen in Sky!\n\nGrandma, shard eruptions, travelling spirits, and more, on your phone or computer.\n-# You won't see this again.",
						},
					],
				},
			],
			flags: MessageFlags.Ephemeral | MessageFlags.IsComponentsV2,
		});
	} catch (error) {
		await database
			.updateTable("users")
			.set({ push_notifications_upsell_seen_at: null })
			.where("discord_user_id", "=", userId)
			.execute();

		throw error;
	}

	return true;
}
