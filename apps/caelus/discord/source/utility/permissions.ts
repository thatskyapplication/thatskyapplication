import {
	type APIChatInputApplicationCommandInteraction,
	type APIGuildChannel,
	type APIMessageComponentButtonInteraction,
	type APIUserApplicationCommandInteraction,
	ApplicationIntegrationType,
	ChannelType,
	InteractionContextType,
	MessageFlags,
	PermissionFlagsBits,
} from "@discordjs/core";
import { t } from "i18next";
import { client } from "../discord.js";
import type { GuildMember } from "../models/discord/guild-member.js";
import type { Guild, GuildChannel } from "../models/discord/guild.js";

const ACTIVITY_CHANNEL_TYPES: ReadonlySet<ChannelType> = new Set<ChannelType>([
	ChannelType.GuildText,
	ChannelType.DM,
	ChannelType.GuildVoice,
	ChannelType.GroupDM,
]);

const ALL_PERMISSIONS = Object.values(PermissionFlagsBits).reduce(
	(bitField, permission) => bitField | permission,
	0n,
);

const computeBasePermissions = ({
	guild,
	member,
}: {
	guild: Guild;
	member: GuildMember;
}): bigint => {
	if (guild.ownerId === member.user.id) {
		return ALL_PERMISSIONS;
	}

	const everyoneRole = guild.roles.get(guild.id);

	if (!everyoneRole) {
		throw new Error("No @everyone role found.");
	}

	let permissions = everyoneRole.permissions;

	for (const roleId of member.roles) {
		const role = guild.roles.get(roleId);

		if (!role) {
			throw new Error(`Could not find role id ${roleId}.`);
		}

		permissions |= role.permissions;
	}

	if (permissions & PermissionFlagsBits.Administrator) {
		return ALL_PERMISSIONS;
	}

	return permissions;
};

const computeOverwrites = ({
	basePermissions,
	guild,
	member,
	channel,
}: {
	basePermissions: bigint;
	guild: Guild;
	member: GuildMember;
	channel: APIGuildChannel;
}): bigint => {
	if (basePermissions & PermissionFlagsBits.Administrator) {
		return ALL_PERMISSIONS;
	}

	let permissions = basePermissions;

	const overwritesMap = new Map(
		(channel.permission_overwrites ?? []).map((overwrite) => [overwrite.id, overwrite]),
	);

	const everyoneOverwrite = overwritesMap.get(guild.id);

	if (everyoneOverwrite) {
		permissions &= ~BigInt(everyoneOverwrite.deny);
		permissions |= BigInt(everyoneOverwrite.allow);
	}

	let allow = 0n;
	let deny = 0n;

	for (const roleId of member.roles) {
		const roleOverwrite = overwritesMap.get(roleId);

		if (roleOverwrite) {
			allow |= BigInt(roleOverwrite.allow);
			deny |= BigInt(roleOverwrite.deny);
		}
	}

	permissions &= ~deny;
	permissions |= allow;
	const memberOverwrite = overwritesMap.get(member.user.id);

	if (memberOverwrite) {
		permissions &= ~BigInt(memberOverwrite.deny);
		permissions |= BigInt(memberOverwrite.allow);
	}

	return permissions;
};

const computePermissions = ({
	guild,
	member,
	channel,
}: {
	guild: Guild;
	member: GuildMember;
	channel?: APIGuildChannel | undefined;
}): bigint => {
	const basePermissions = computeBasePermissions({ guild, member });

	if (!channel) {
		return basePermissions;
	}

	return computeOverwrites({ basePermissions, guild, member, channel });
};

export const can = ({
	permission,
	guild,
	member,
	channel,
}: {
	permission: bigint;
	guild: Guild;
	member: GuildMember;
	channel?: APIGuildChannel;
}): boolean => {
	const permissions = computePermissions({ guild, member, channel });
	return (permissions & permission) === permission;
};

export function isChannelPublic(guild: Guild, channel: GuildChannel) {
	const basePermissionOverwrite = channel.permission_overwrites?.find(
		(permissionOverwrite) => permissionOverwrite.id === guild.id,
	);

	const everyoneRole = guild.roles.get(guild.id);

	if (!everyoneRole) {
		throw new Error("No @everyone role found.");
	}

	const everyoneRoleCanViewChannel =
		(everyoneRole.permissions & PermissionFlagsBits.ViewChannel) ===
		PermissionFlagsBits.ViewChannel;

	return basePermissionOverwrite
		? (BigInt(basePermissionOverwrite.allow) & PermissionFlagsBits.ViewChannel) ===
				PermissionFlagsBits.ViewChannel ||
				((BigInt(basePermissionOverwrite.deny) & PermissionFlagsBits.ViewChannel) === 0n &&
					everyoneRoleCanViewChannel)
		: everyoneRoleCanViewChannel;
}

export async function cannotUseUserInstallable(
	interaction: APIChatInputApplicationCommandInteraction | APIUserApplicationCommandInteraction,
	message: string,
) {
	if (
		interaction.context === InteractionContextType.Guild &&
		!interaction.authorizing_integration_owners[ApplicationIntegrationType.GuildInstall] &&
		interaction.authorizing_integration_owners[ApplicationIntegrationType.UserInstall] &&
		interaction.member &&
		(BigInt(interaction.member.permissions) & PermissionFlagsBits.UseExternalApps) === 0n
	) {
		await client.api.interactions.reply(interaction.id, interaction.token, {
			content: message,
			flags: MessageFlags.Ephemeral,
		});

		return true;
	}

	return false;
}

export async function cannotUseActivities(interaction: APIMessageComponentButtonInteraction) {
	if (!ACTIVITY_CHANNEL_TYPES.has(interaction.channel.type)) {
		await client.api.interactions.reply(interaction.id, interaction.token, {
			content: t("unsupported-activities-channel", { lng: interaction.locale, ns: "general" }),
			flags: MessageFlags.Ephemeral,
		});

		return true;
	}

	if (
		interaction.member &&
		(BigInt(interaction.member.permissions) & PermissionFlagsBits.UseEmbeddedActivities) === 0n
	) {
		await client.api.interactions.reply(interaction.id, interaction.token, {
			content: t("missing-use-activities-permission", { lng: interaction.locale, ns: "general" }),
			flags: MessageFlags.Ephemeral,
		});

		return true;
	}

	return false;
}
