import {
	type APIChatInputApplicationCommandGuildInteraction,
	type APIComponentInContainer,
	type APIGuildInteractionWrapper,
	type APIMessageComponentButtonInteraction,
	type APIMessageComponentMenuActionItemInteraction,
	type APIMessageTopLevelComponent,
	type APIModalSubmitGuildInteraction,
	ButtonStyle,
	ComponentType,
	MenuActionItemStyle,
	MessageFlags,
	RESTJSONErrorCodes,
	type RESTPatchAPICurrentGuildMemberJSONBody,
	SeparatorSpacingSize,
	TextInputStyle,
} from "@discordjs/core";
import { DiscordAPIError } from "@discordjs/rest";
import { t } from "i18next";
import {
	formatEmoji,
	MAXIMUM_ASSET_SIZE,
	SkyProfileEditType,
	SkyProfileEditTypeToLocaleKey,
} from "@thatskyapplication/utility";
import { client } from "../discord.js";
import { SUPPORT_SERVER_INVITE_URL } from "../utility/configuration.js";
import { CustomId } from "../utility/custom-id.js";
import { EMOTE_EMOJIS, FRIEND_ACTION_EMOJIS, MISCELLANEOUS_EMOJIS } from "../utility/emojis.js";
import { isValidImageAttachment } from "../utility/functions.js";
import { ModalResolver } from "../utility/modal-resolver.js";

const ME_BIO_MAX_LENGTH = 190 as const;

interface MeOverviewOptions {
	editReply?: boolean;
	updateMessage?: boolean;
	updating?: boolean;
	rateLimit?: boolean;
}

export async function meOverview(
	interaction:
		| APIChatInputApplicationCommandGuildInteraction
		| APIGuildInteractionWrapper<APIMessageComponentMenuActionItemInteraction>
		| APIModalSubmitGuildInteraction,
	{ editReply, updateMessage, updating, rateLimit }: MeOverviewOptions = {},
) {
	const { locale } = interaction;
	const containerComponents: APIComponentInContainer[] = [
		{
			type: ComponentType.TextDisplay,
			content: `## [${t("me.title", { lng: locale, ns: "features" })}](https://guide.thatskyapplication.com/caelus/me)`,
		},
		{
			type: ComponentType.Separator,
			divider: true,
			spacing: SeparatorSpacingSize.Small,
		},
	];

	if (rateLimit) {
		containerComponents.push({
			type: ComponentType.Section,
			accessory: {
				type: ComponentType.Button,
				style: ButtonStyle.Link,
				url: SUPPORT_SERVER_INVITE_URL,
				label: t("support-server", { lng: locale, ns: "general" }),
				emoji: FRIEND_ACTION_EMOJIS.HoldHand,
			},
			components: [
				{
					type: ComponentType.TextDisplay,
					content: t("me.rate-limit", {
						lng: locale,
						ns: "features",
						emoji: formatEmoji(EMOTE_EMOJIS.Bow),
					}),
				},
			],
		});
	} else {
		containerComponents.push(
			{
				type: ComponentType.TextDisplay,
				content: t("me.message", { lng: locale, ns: "features" }),
			},
			{
				type: ComponentType.ActionRow,
				components: [
					{
						type: ComponentType.Button,
						style: ButtonStyle.Secondary,
						custom_id: CustomId.MeCustomiseMe,
						label: t("me.customise-me-button-label", { lng: locale, ns: "features" }),
						emoji: MISCELLANEOUS_EMOJIS.Edit,
						disabled: updating === true,
					},
					{
						type: ComponentType.OverflowMenu,
						groups: [
							{
								components: [
									{
										type: ComponentType.MenuActionItem,
										style: MenuActionItemStyle.Danger,
										custom_id: CustomId.MeDeleteBio,
										label: t("me.delete-bio-button-label", { lng: locale, ns: "features" }),
										emoji: MISCELLANEOUS_EMOJIS.Trash,
										disabled: updating === true,
									},
									{
										type: ComponentType.MenuActionItem,
										style: MenuActionItemStyle.Danger,
										custom_id: CustomId.MeDeleteAvatar,
										label: t("me.delete-avatar-button-label", { lng: locale, ns: "features" }),
										emoji: MISCELLANEOUS_EMOJIS.Trash,
										disabled: updating === true,
									},
									{
										type: ComponentType.MenuActionItem,
										style: MenuActionItemStyle.Danger,
										custom_id: CustomId.MeDeleteBanner,
										label: t("me.delete-banner-button-label", { lng: locale, ns: "features" }),
										emoji: MISCELLANEOUS_EMOJIS.Trash,
										disabled: updating === true,
									},
								],
							},
						],
					},
				],
			},
		);
	}

	const components: APIMessageTopLevelComponent[] = [
		{
			type: ComponentType.Container,
			components: containerComponents,
		},
	];

	await (editReply
		? client.api.interactions.editReply(interaction.application_id, interaction.token, {
				components,
				flags: MessageFlags.Ephemeral | MessageFlags.IsComponentsV2,
			})
		: updateMessage
			? client.api.interactions.updateMessage(interaction.id, interaction.token, { components })
			: client.api.interactions.reply(interaction.id, interaction.token, {
					components,
					flags: MessageFlags.Ephemeral | MessageFlags.IsComponentsV2,
				}));
}

export async function meHandleCustomiseMeButton(
	interaction: APIGuildInteractionWrapper<APIMessageComponentButtonInteraction>,
) {
	const { locale } = interaction;

	await client.api.interactions.createModal(interaction.id, interaction.token, {
		components: [
			{
				type: ComponentType.Label,
				component: {
					type: ComponentType.TextInput,
					custom_id: CustomId.MeCustomiseMeModalBio,
					max_length: ME_BIO_MAX_LENGTH,
					min_length: 1,
					style: TextInputStyle.Paragraph,
					required: false,
				},
				label: t("me.customise-me-modal-label-bio-label", { lng: locale, ns: "features" }),
				description: t("me.customise-me-modal-label-bio-description", {
					lng: locale,
					ns: "features",
				}),
			},
			{
				type: ComponentType.Label,
				component: {
					type: ComponentType.FileUpload,
					custom_id: CustomId.MeCustomiseMeModalAvatar,
					file_types: ["image"],
					max_values: 1,
					min_values: 1,
					required: false,
				},
				label: t("me.customise-me-modal-label-avatar-label", { lng: locale, ns: "features" }),
				description: t("me.customise-me-modal-label-avatar-description", {
					lng: locale,
					ns: "features",
				}),
			},
			{
				type: ComponentType.Label,
				component: {
					type: ComponentType.FileUpload,
					custom_id: CustomId.MeCustomiseMeModalBanner,
					file_types: ["image"],
					max_values: 1,
					min_values: 1,
					required: false,
				},
				label: t(SkyProfileEditTypeToLocaleKey[SkyProfileEditType.Banner], { lng: locale }),
				description: t("me.customise-me-modal-label-banner-description", {
					lng: locale,
					ns: "features",
				}),
			},
		],
		custom_id: CustomId.MeCustomiseMeModal,
		title: t("me.customise-me-modal-title", { lng: locale, ns: "features" }),
	});
}

export async function meHandleCustomiseMeModal(interaction: APIModalSubmitGuildInteraction) {
	const components = new ModalResolver(interaction.data);
	const bio = components.getTextInputValue(CustomId.MeCustomiseMeModalBio);
	const avatar = components.getFileUploadValues(CustomId.MeCustomiseMeModalAvatar)[0];
	const banner = components.getFileUploadValues(CustomId.MeCustomiseMeModalBanner)[0];
	const payload: RESTPatchAPICurrentGuildMemberJSONBody = {};

	if (bio) {
		payload.bio = bio;
	}

	if (
		(avatar && !isValidImageAttachment(avatar, MAXIMUM_ASSET_SIZE)) ||
		(banner && !isValidImageAttachment(banner, MAXIMUM_ASSET_SIZE))
	) {
		await client.api.interactions.reply(interaction.id, interaction.token, {
			content: t("asset-image-invalid", {
				lng: interaction.locale,
				ns: "general",
				size: MAXIMUM_ASSET_SIZE / 1_000_000,
			}),
			flags: MessageFlags.Ephemeral,
		});

		return;
	}

	const [avatarURI, bannerURI] = await Promise.all([
		avatar
			? fetch(avatar.url)
					.then((response) => response.arrayBuffer())
					.then(
						(buffer) =>
							`data:${avatar.content_type};base64,${Buffer.from(buffer).toString("base64")}`,
					)
			: null,
		banner
			? fetch(banner.url)
					.then((response) => response.arrayBuffer())
					.then(
						(buffer) =>
							`data:${banner.content_type};base64,${Buffer.from(buffer).toString("base64")}`,
					)
			: null,
	]);

	if (avatarURI) {
		payload.avatar = avatarURI;
	}

	if (bannerURI) {
		payload.banner = bannerURI;
	}

	await meOverview(interaction, { updateMessage: true, updating: true });

	try {
		await client.api.users.editCurrentGuildMember(interaction.guild_id, payload);
	} catch (error) {
		if (
			error instanceof DiscordAPIError &&
			error.code === RESTJSONErrorCodes.InvalidFormBodyOrContentType &&
			error.status === 400
		) {
			await meOverview(interaction, { editReply: true, rateLimit: true });
			return;
		}

		throw error;
	}

	await meOverview(interaction, { editReply: true });
}

export async function meHandleDelete(
	interaction: APIGuildInteractionWrapper<APIMessageComponentMenuActionItemInteraction>,
	options: RESTPatchAPICurrentGuildMemberJSONBody,
) {
	await client.api.users.editCurrentGuildMember(interaction.guild_id, options);
	await meOverview(interaction, { updateMessage: true });
}
