import {
	type APIChatInputApplicationCommandInteraction,
	type APIComponentInContainer,
	type APIDMInteractionWrapper,
	type APIGuildInteractionWrapper,
	type APIInteractionDataResolvedGuildMember,
	type APIMessageComponentButtonInteraction,
	type APIMessageTopLevelComponent,
	type APIModalSubmitGuildInteraction,
	type APIUser,
	ButtonStyle,
	ChannelType,
	ComponentType,
	Locale,
	MessageFlags,
	PermissionFlagsBits,
	type Snowflake,
} from "@discordjs/core";
import { t } from "i18next";
import { sql } from "kysely";
import {
	FriendshipActionType,
	type FriendshipActionTypes,
	formatEmoji,
} from "@thatskyapplication/utility";
import { FRIENDSHIP_ACTIONS_CACHE } from "../caches/friendship-actions.js";
import { GUILD_CACHE } from "../caches/guilds.js";
import database from "../database.js";
import { client } from "../discord.js";
import { cdn } from "../thatskyapplication.js";
import { DEVELOPER_ROLE_ID, SUPPORT_SERVER_GUILD_ID } from "../utility/configuration.js";
import { CustomId } from "../utility/custom-id.js";
import { EMOTE_EMOJIS, FRIEND_ACTION_EMOJIS } from "../utility/emojis.js";
import { interactionInvoker, userTag } from "../utility/functions.js";
import { ModalResolver } from "../utility/modal-resolver.js";
import { can, cannotUseUserInstallable } from "../utility/permissions.js";

const FriendshipActionTypeToTranslationKey = {
	[FriendshipActionType.HighFive]: "high-five",
	[FriendshipActionType.Hug]: "hug",
	[FriendshipActionType.HairTousle]: "hair-tousle",
	[FriendshipActionType.PlayFight]: "play-fight",
	[FriendshipActionType.Krill]: "krill",
} as const satisfies Readonly<Record<FriendshipActionTypes, string>>;

interface FriendshipActionOptions {
	interaction: APIChatInputApplicationCommandInteraction;
	user: APIUser;
	member: APIInteractionDataResolvedGuildMember | null;
	type: FriendshipActionTypes;
}

export async function friendshipAction({
	interaction,
	user,
	member,
	type,
}: FriendshipActionOptions) {
	const invoker = interactionInvoker(interaction);
	const userLocale = interaction.locale;
	const key = FriendshipActionTypeToTranslationKey[type];

	if (user.id === invoker.id) {
		await client.api.interactions.reply(interaction.id, interaction.token, {
			content: t(`friendship-actions.${key}-self`, { lng: userLocale, ns: "features" }),
			flags: MessageFlags.Ephemeral,
		});

		return;
	}

	if (
		await cannotUseUserInstallable(
			interaction,
			t(`friendship-actions.${key}-missing-external-apps-permission`, {
				lng: userLocale,
				ns: "features",
				user: `<@${user.id}>`,
			}),
		)
	) {
		return;
	}

	if (interaction.guild_id && !member) {
		await client.api.interactions.reply(interaction.id, interaction.token, {
			content: t(`friendship-actions.${key}-not-in-server`, {
				lng: userLocale,
				ns: "features",
				user: `<@${user.id}>`,
			}),
			flags: MessageFlags.Ephemeral,
		});

		return;
	}

	if (member) {
		const permissions = BigInt(member.permissions);

		if ((permissions & PermissionFlagsBits.ViewChannel) === 0n) {
			await client.api.interactions.reply(interaction.id, interaction.token, {
				content: t(`friendship-actions.${key}-not-around`, {
					lng: userLocale,
					ns: "features",
					user: `<@${user.id}>`,
				}),
				flags: MessageFlags.Ephemeral,
			});

			return;
		}
	}

	if (user.bot) {
		await client.api.interactions.reply(interaction.id, interaction.token, {
			content: t(`friendship-actions.${key}-app`, {
				lng: userLocale,
				ns: "features",
				user: `<@${user.id}>`,
			}),
			flags: MessageFlags.Ephemeral,
		});

		return;
	}

	await client.api.interactions.reply(interaction.id, interaction.token, {
		allowed_mentions: { users: [user.id] },
		components: friendshipActionComponents({
			invoker,
			user,
			type,
			locale: interaction.guild_locale ?? Locale.EnglishGB,
			showHugBack: type === FriendshipActionType.Hug && interaction.channel.type === ChannelType.DM,
			asset: await claimFriendshipActionAsset({ type, invokerId: invoker.id, userId: user.id }),
		}),
		flags: MessageFlags.IsComponentsV2,
	});
}

interface FriendshipActionAssetOptions {
	type: FriendshipActionTypes;
	excludedAsset?: string | undefined;
}

async function randomFriendshipActionAsset({ type, excludedAsset }: FriendshipActionAssetOptions) {
	const friendshipActionsPacket = await database
		.selectFrom("friendship_actions")
		.select("asset")
		.where("type", "=", type)
		.where("skip", "=", false)
		.$if(excludedAsset !== undefined, (builder) => builder.where("asset", "!=", excludedAsset!))
		.orderBy(sql`random()`)
		.limit(1)
		.executeTakeFirst();

	if (!friendshipActionsPacket?.asset) {
		throw new Error("Unknown friendship actions asset.");
	}

	return friendshipActionsPacket.asset;
}

interface ClaimFriendshipActionAssetOptions extends FriendshipActionAssetOptions {
	invokerId: Snowflake;
	userId: Snowflake;
}

export async function claimFriendshipActionAsset({
	type,
	invokerId,
	userId,
	excludedAsset,
}: ClaimFriendshipActionAssetOptions) {
	const pendingFriendshipActionsPacket = await database
		.selectFrom("friendship_actions")
		.select("asset")
		.where("type", "=", type)
		.where("skip", "=", false)
		.where((eb) => eb(eb.val(invokerId), "=", eb.fn.any("pending_users")))
		.$if(excludedAsset !== undefined, (builder) => builder.where("asset", "!=", excludedAsset!))
		.orderBy("created_at", "asc")
		.orderBy("asset", "asc")
		.limit(1)
		.executeTakeFirst();

	const asset =
		pendingFriendshipActionsPacket?.asset ??
		(await randomFriendshipActionAsset({ type, excludedAsset }));

	await database
		.updateTable("friendship_actions")
		.set((eb) => ({
			pending_users: eb.fn<string[]>("array_remove", [
				eb.fn<string[]>("array_remove", ["pending_users", eb.val(invokerId)]),
				eb.val(userId),
			]),
		}))
		.where("type", "=", type)
		.where("asset", "=", asset)
		.where((eb) => eb("pending_users", "&&", eb.val([invokerId, userId])))
		.execute();

	return asset;
}

interface FriendshipActionComponentOptions {
	invoker: APIUser;
	user: APIUser;
	type: FriendshipActionTypes;
	locale: Locale;
	showHugBack?: boolean;
	asset: string;
}

export function friendshipActionComponents({
	invoker,
	user,
	type,
	locale,
	showHugBack = false,
	asset,
}: FriendshipActionComponentOptions): [APIMessageTopLevelComponent] {
	const containerComponents: APIComponentInContainer[] = [
		{
			type: ComponentType.TextDisplay,
			content: t(`friendship-actions.${FriendshipActionTypeToTranslationKey[type]}-message`, {
				lng: locale,
				ns: "features",
				user: `<@${user.id}>`,
				invoker: `<@${invoker.id}>`,
			}),
		},
		{
			type: ComponentType.MediaGallery,
			items: [{ media: { url: cdn.FriendshipActionTypeToURL[type](asset) } }],
		},
	];

	if (showHugBack) {
		containerComponents.push({
			type: ComponentType.ActionRow,
			components: [
				{
					type: ComponentType.Button,
					style: ButtonStyle.Primary,
					custom_id: `${CustomId.FriendshipActionsHugBack}§${asset}`,
					emoji: FRIEND_ACTION_EMOJIS.Hug,
					label: t("friendship-actions.hug-back-button-label", {
						lng: locale,
						ns: "features",
					}),
				},
			],
		});
	}

	return [
		{
			type: ComponentType.Container,
			components: containerComponents,
		},
	];
}

export async function friendshipActionsHugBack(
	interaction: APIDMInteractionWrapper<APIMessageComponentButtonInteraction>,
	asset: string | undefined,
) {
	const originalInvoker = interaction.message.interaction_metadata!.user;
	const invoker = interaction.user;

	if (invoker.id === originalInvoker.id) {
		await client.api.interactions.reply(interaction.id, interaction.token, {
			content: t("friendship-actions.hug-self", { lng: interaction.locale, ns: "features" }),
			flags: MessageFlags.Ephemeral,
		});

		return;
	}

	const originalAsset =
		asset ?? (await randomFriendshipActionAsset({ type: FriendshipActionType.Hug }));

	await client.api.interactions.updateMessage(interaction.id, interaction.token, {
		allowed_mentions: { users: [invoker.id] },
		components: friendshipActionComponents({
			invoker: originalInvoker,
			user: invoker,
			type: FriendshipActionType.Hug,
			locale: Locale.EnglishGB,
			showHugBack: false,
			asset: originalAsset,
		}),
	});

	await client.api.interactions.followUp(interaction.application_id, interaction.token, {
		allowed_mentions: { users: [originalInvoker.id] },
		components: friendshipActionComponents({
			invoker,
			user: originalInvoker,
			type: FriendshipActionType.Hug,
			locale: Locale.EnglishGB,
			asset: await claimFriendshipActionAsset({
				type: FriendshipActionType.Hug,
				invokerId: invoker.id,
				userId: originalInvoker.id,
				excludedAsset: originalAsset,
			}),
		}),
		flags: MessageFlags.IsComponentsV2,
	});
}

export async function friendshipActionsContributeModal(
	interaction: APIGuildInteractionWrapper<APIMessageComponentButtonInteraction>,
) {
	await client.api.interactions.createModal(interaction.id, interaction.token, {
		title: "Friendship actions contribution",
		components: [
			{
				type: ComponentType.TextDisplay,
				content:
					"Thank you for your interest! This is a confirmation modal ensuring you actually want to begin the process.\n\nAre you ready to proceed?",
			},
			{
				type: ComponentType.Label,
				label: "I confirm I am ready to proceed!",
				component: {
					type: ComponentType.Checkbox,
					custom_id: CustomId.FriendshipActionsContributeModalConfirmation,
				},
			},
		],
		custom_id: CustomId.FriendshipActionsContributeModal,
	});
}

export async function friendshipActionsCreateThread(interaction: APIModalSubmitGuildInteraction) {
	const components = new ModalResolver(interaction.data);

	if (!components.getCheckboxValue(CustomId.FriendshipActionsContributeModalConfirmation)) {
		await client.api.interactions.reply(interaction.id, interaction.token, {
			content: "You did not confirm you were ready to proceed.",
			flags: MessageFlags.Ephemeral,
		});

		return;
	}

	const userId = interaction.member.user.id;

	const existingThread = FRIENDSHIP_ACTIONS_CACHE.findKey(
		(friendshipAction) => friendshipAction === userId,
	);

	if (existingThread) {
		await client.api.interactions.reply(interaction.id, interaction.token, {
			content: `Hey, awesome person! You already have <#${existingThread}> open!`,
			flags: MessageFlags.Ephemeral,
		});

		return;
	}

	const guild = GUILD_CACHE.get(SUPPORT_SERVER_GUILD_ID);

	if (!guild) {
		throw new Error(
			"Support server not found whilst creating a private thread for friendship actions.",
		);
	}

	const channel = interaction.channel && guild.channels.get(interaction.channel.id);

	if (!channel) {
		throw new Error("Channel not found whilst creating a private thread for friendship actions.");
	}

	if (
		!can({
			permission:
				PermissionFlagsBits.ViewChannel |
				PermissionFlagsBits.CreatePrivateThreads |
				PermissionFlagsBits.SendMessagesInThreads,
			guild,
			member: await guild.fetchMe(),
			channel,
		})
	) {
		throw new Error("Missing permissions to create a private thread for friendship actions.");
	}

	const { id } = await client.api.channels.createThread(channel.id, {
		type: ChannelType.PrivateThread,
		invitable: false,
		name: `${userTag(interaction.member.user)} (${userId})`,
	});

	FRIENDSHIP_ACTIONS_CACHE.set(id, userId);

	await Promise.all([
		client.api.interactions.reply(interaction.id, interaction.token, {
			content: `Let's get started! <#${id}>`,
			flags: MessageFlags.Ephemeral,
		}),
		client.api.channels.createMessage(id, {
			content: `Hey, <@${userId}>! ${formatEmoji(EMOTE_EMOJIS.Bow)} Post your media here and a <@&${DEVELOPER_ROLE_ID}> will review it. Any questions? Ask away~`,
		}),
	]);
}
