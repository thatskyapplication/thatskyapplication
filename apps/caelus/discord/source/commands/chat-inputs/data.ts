import {
	type APIChatInputApplicationCommandInteraction,
	ButtonStyle,
	ComponentType,
	MessageFlags,
} from "@discordjs/core";
import { t } from "i18next";
import { client } from "../../discord.js";
import { CustomId } from "../../utility/custom-id.js";
import { MISCELLANEOUS_EMOJIS } from "../../utility/emojis.js";
import { OptionResolver } from "../../utility/option-resolver.js";

export default {
	name: t("data.command-name", { ns: "commands" }),
	async chatInput(interaction: APIChatInputApplicationCommandInteraction) {
		const options = new OptionResolver(interaction);

		switch (options.requireSubcommand()) {
			case "delete": {
				await client.api.interactions.reply(interaction.id, interaction.token, {
					components: [
						{
							type: ComponentType.ActionRow,
							components: [
								{
									type: ComponentType.Button,
									custom_id: CustomId.DataDelete,
									emoji: MISCELLANEOUS_EMOJIS.Trash,
									label: t("data.delete-my-data", { lng: interaction.locale, ns: "features" }),
									style: ButtonStyle.Danger,
								},
							],
						},
					],
					content: t("data.delete-message", { lng: interaction.locale, ns: "features" }),
					flags: MessageFlags.Ephemeral,
				});
			}
		}
	},
} as const;
