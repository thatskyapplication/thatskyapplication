import {
	type APIChatInputApplicationCommandInteraction,
	type APIUserApplicationCommandInteraction,
	ButtonStyle,
	ComponentType,
	MessageFlags,
} from "@discordjs/core";
import { t } from "i18next";
import { formatEmoji, WEBSITE_URL } from "@thatskyapplication/utility";
import database from "../database.js";
import { client } from "../discord.js";
import { EMOTE_EMOJIS, MISCELLANEOUS_EMOJIS } from "../utility/emojis.js";
import { interactionInvoker } from "../utility/functions.js";

export async function surveyUpsell(
	interaction: APIChatInputApplicationCommandInteraction | APIUserApplicationCommandInteraction,
) {
	if (interaction.data.name === t("data.command-name", { ns: "commands" })) {
		return;
	}

	const userId = interactionInvoker(interaction).id;
	const now = new Date();

	const survey = await database
		.selectFrom("surveys")
		.select(["id", "title"])
		.where("caelus_upsell", "=", true)
		.where((eb) =>
			eb.or([
				eb(eb.fn("cardinality", ["caelus_upsell_command_ids"]), "=", 0),
				eb(eb.val(interaction.data.id), "=", eb.fn.any("caelus_upsell_command_ids")),
			]),
		)
		.where("opened_at", "<=", now)
		.where((eb) => eb.or([eb("closed_at", "is", null), eb("closed_at", ">", now)]))
		.where((eb) =>
			eb.not(
				eb.exists(
					eb
						.selectFrom("survey_upsells")
						.select("survey_upsells.survey_id")
						.whereRef("survey_upsells.survey_id", "=", "surveys.id")
						.where("survey_upsells.user_id", "=", userId),
				),
			),
		)
		.where((eb) =>
			eb.not(
				eb.exists(
					eb
						.selectFrom("survey_responses")
						.select("survey_responses.id")
						.whereRef("survey_responses.survey_id", "=", "surveys.id")
						.where("survey_responses.user_id", "=", userId),
				),
			),
		)
		.orderBy("id", "desc")
		.limit(1)
		.executeTakeFirst();

	if (!survey) {
		return;
	}

	const surveyUpsellPacket = await database
		.insertInto("survey_upsells")
		.values({ survey_id: survey.id, user_id: userId })
		.onConflict((oc) => oc.doNothing())
		.returning("survey_id")
		.executeTakeFirst();

	if (!surveyUpsellPacket) {
		return;
	}

	const { locale } = interaction;

	try {
		await client.api.interactions.followUp(interaction.application_id, interaction.token, {
			components: [
				{
					type: ComponentType.Section,
					accessory: {
						type: ComponentType.Button,
						style: ButtonStyle.Link,
						url: String(new URL(`surveys/${survey.id}`, WEBSITE_URL)),
						emoji: MISCELLANEOUS_EMOJIS.Surveys,
						label: t("surveys.take-part", { lng: locale, ns: "features" }),
					},
					components: [
						{
							type: ComponentType.TextDisplay,
							content: `## ${survey.title}\n\n${t("surveys.upsell", { lng: locale, ns: "features" })} ${formatEmoji(EMOTE_EMOJIS.Grateful)}\n-# ${t("surveys.upsell-once", { lng: locale, ns: "features" })}`,
						},
					],
				},
			],
			flags: MessageFlags.Ephemeral | MessageFlags.IsComponentsV2,
		});
	} catch (error) {
		await database
			.deleteFrom("survey_upsells")
			.where("survey_id", "=", survey.id)
			.where("user_id", "=", userId)
			.execute();

		throw error;
	}
}
