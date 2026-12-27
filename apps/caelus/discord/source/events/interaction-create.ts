import {
	type APIInteraction,
	type APIMessageComponentButtonInteraction,
	type APIMessageComponentSelectMenuInteraction,
	ApplicationCommandType,
	ComponentType,
	GatewayDispatchEvents,
	InteractionType,
	type Locale,
	MessageFlags,
	PermissionFlagsBits,
	RESTJSONErrorCodes,
} from "@discordjs/core";
import { DiscordAPIError } from "@discordjs/rest";
import { DiscordSnowflake } from "@sapphire/snowflake";
import { t } from "i18next";
import {
	isRealm,
	isSeasonId,
	parsePlainDate,
	type ScheduleTypes,
	type SpiritIds,
	SpiritsHistoryOrderType,
} from "@thatskyapplication/utility";
import { GUILD_CACHE } from "../caches/guilds.js";
import {
	AUTOCOMPLETE_COMMANDS,
	CHAT_INPUT_COMMANDS,
	USER_CONTEXT_MENU_COMMANDS,
} from "../commands/index.js";
import { client } from "../discord.js";
import { adminHandleCustomStatus } from "../features/admin.js";
import {
	catalogueTraversal,
	parseSetItems,
	parseViewEvent,
	parseViewSpirit,
	setElders,
	setRealm,
	setSeason,
	setSeasonItems,
	updateEverythingButtonSetting,
	viewClothingShop,
	viewElders,
	viewEvents,
	viewLoyalty,
	viewNestingWorkshop,
	viewRealm,
	viewRealms,
	viewReturningSpirits,
	viewSeason,
	viewSeasons,
	viewSecretArea,
	viewSettings,
	viewStart,
	viewStarterPacks,
	viewTotalSpent,
	viewWingBuffs,
} from "../features/catalogue.js";
import {
	checklistSettings,
	checklistSettingsVisibility,
	checklistToggle,
	checklistView,
} from "../features/checklist.js";
import {
	dailyGuidesNavigation,
	dailyGuidesResponse,
	dailyGuidesSetupChannel,
	dailyGuidesSetupType,
	handleDistributeButton,
	InteractiveType,
	interactive,
	nestingWorkshopReorder,
	questsReorder,
	setNestingWorkshop,
} from "../features/daily-guides.js";
import { deleteUserData } from "../features/data.js";
import {
	friendshipActionsContributeModal,
	friendshipActionsCreateThread,
	friendshipActionsHugBack,
} from "../features/friendship-actions.js";
import { history } from "../features/heart.js";
import {
	meHandleCustomiseMeButton,
	meHandleCustomiseMeModal,
	meHandleDelete,
} from "../features/me.js";
import {
	displayNotificationType,
	handleChannelSelectMenu as handleNotificationsChannelSelectMenu,
	handleRoleSelectMenu as handleNotificationsRoleSelectMenu,
	handleStringSelectMenu as handleNotificationsStringSelectMenu,
	isNotificationType,
	setupResponse,
} from "../features/notifications.js";
import { scheduleDetailedBreakdown, scheduleOverview } from "../features/schedule.js";
import { browse, resolveShardEruptionDate, today } from "../features/shard-eruption.js";
import { shopSuggestionModal, shopSuggestionSubmission } from "../features/shop.js";
import {
	isSkyProfileMissingNameSource,
	skyProfileEdit,
	skyProfileExplore,
	skyProfileExploreLikedProfile,
	skyProfileExploreLikes,
	skyProfileExploreProfile,
	skyProfileHandleMissingNameModal,
	skyProfileLike,
	skyProfileReport,
	skyProfileReportModalPrompt,
	skyProfileReset,
	skyProfileSendReport,
	skyProfileSetBanner,
	skyProfileSetDescription,
	skyProfileSetHangout,
	skyProfileSetIcon,
	skyProfileSetName,
	skyProfileSetPersonality,
	skyProfileSetPlatform,
	skyProfileSetSeasons,
	skyProfileSetWingedLight,
	skyProfileShowEdit,
	skyProfileShowReset,
} from "../features/sky-profile/index.js";
import {
	spiritsHistory,
	spiritsHistoryOrder,
	spiritsParseSpiritsHistoryCustomId,
	spiritsViewSpirit,
} from "../features/spirits.js";
import { surveyUpsell } from "../features/survey-upsell.js";
import {
	welcomeHandleAssetSettingDeleteButton,
	welcomeHandleEditButton,
	welcomeHandleEditModal,
	welcomeHandleHugButton,
	welcomeHandleSuppressJoinNotificationsButton,
} from "../features/welcome.js";
import pino from "../pino.js";
import { SUPPORT_SERVER_INVITE_URL } from "../utility/configuration.js";
import {
	CustomId,
	RETIRED_GUESS_CUSTOM_IDS,
	SHARD_ERUPTION_DATES,
	SKY_PROFILE_EXPLORER_LIKES,
	SKY_PROFILE_EXPLORERS,
} from "../utility/custom-id.js";
import {
	interactionInvoker,
	isAutocomplete,
	isButton,
	isChatInputCommand,
	isDMButton,
	isGuildButton,
	isGuildChannelSelectMenu,
	isGuildMenuActionItem,
	isGuildModalSubmit,
	isGuildRoleSelectMenu,
	isGuildStringSelectMenu,
	isMenuActionItem,
	isModalSubmit,
	isStringSelectMenu,
	isUserContextMenuCommand,
	notInCachedGuildResponse,
} from "../utility/functions.js";
import { OptionResolver } from "../utility/option-resolver.js";
import { cannotUseActivities } from "../utility/permissions.js";
import type { Event } from "./index.js";

const name = GatewayDispatchEvents.InteractionCreate;

function errorResponse(locale: Locale) {
	return {
		content: t("interaction-error", { lng: locale, ns: "general", url: SUPPORT_SERVER_INVITE_URL }),
		components: [],
		embeds: [],
		flags: MessageFlags.SuppressEmbeds | MessageFlags.Ephemeral,
	};
}

function errorResponseV2(locale: Locale) {
	return {
		components: [
			{
				type: ComponentType.TextDisplay as const,
				content: t("interaction-error", {
					lng: locale,
					ns: "general",
					url: SUPPORT_SERVER_INVITE_URL,
				}),
			},
		],
		flags: MessageFlags.SuppressEmbeds | MessageFlags.Ephemeral | MessageFlags.IsComponentsV2,
	};
}

async function retireStaleMessage(interaction: APIMessageComponentButtonInteraction) {
	if (
		(BigInt(interaction.app_permissions) & PermissionFlagsBits.ViewChannel) !==
		PermissionFlagsBits.ViewChannel
	) {
		return;
	}

	try {
		await client.api.channels.deleteMessage(interaction.channel.id, interaction.message.id);
		return;
	} catch (error) {
		pino.warn(error, "Could not delete a retired message. Editing it instead.");
	}

	const content = t("interaction-response-retired", {
		lng: interaction.locale,
		ns: "general",
		url: SUPPORT_SERVER_INVITE_URL,
	});

	try {
		await client.api.channels.editMessage(
			interaction.channel.id,
			interaction.message.id,
			((interaction.message.flags ?? MessageFlags.None) & MessageFlags.IsComponentsV2) ===
				MessageFlags.IsComponentsV2
				? { components: [{ type: ComponentType.TextDisplay, content }] }
				: { content, components: [], embeds: [] },
		);
	} catch (error) {
		pino.warn(error, "Could not retire a stale message.");
	}
}

async function isNotComponentsV2(
	interaction: APIMessageComponentButtonInteraction | APIMessageComponentSelectMenuInteraction,
) {
	if (
		((interaction.message.flags ?? MessageFlags.None) & MessageFlags.IsComponentsV2) ===
		MessageFlags.IsComponentsV2
	) {
		return false;
	}

	const promises = [];

	if (
		(BigInt(interaction.app_permissions) & PermissionFlagsBits.ViewChannel) ===
		PermissionFlagsBits.ViewChannel
	) {
		promises.push(
			client.api.channels.deleteMessage(interaction.channel.id, interaction.message.id),
		);
	}

	promises.push(
		client.api.interactions.reply(interaction.id, interaction.token, {
			content: t("interaction-response-too-old", { lng: interaction.locale, ns: "general" }),
			flags: MessageFlags.Ephemeral,
		}),
	);

	await Promise.all(promises);
	return true;
}

async function isOldId(
	interaction: APIMessageComponentButtonInteraction | APIMessageComponentSelectMenuInteraction,
	id: string,
) {
	if (Number.isInteger(Number(id))) {
		return false;
	}

	const promises = [];

	if (
		(BigInt(interaction.app_permissions) & PermissionFlagsBits.ViewChannel) ===
		PermissionFlagsBits.ViewChannel
	) {
		promises.push(
			client.api.channels.deleteMessage(interaction.channel.id, interaction.message.id),
		);
	}

	promises.push(
		client.api.interactions.reply(interaction.id, interaction.token, {
			content: t("interaction-response-too-old", { lng: interaction.locale, ns: "general" }),
			flags: MessageFlags.Ephemeral,
		}),
	);

	await Promise.all(promises);
	return true;
}

/**
 * @see {@link https://github.com/discord/discord-api-docs/issues/5558}
 */
function isSpuriousUnknownInteraction(interaction: APIInteraction, error: unknown) {
	return (
		error instanceof DiscordAPIError &&
		error.code === RESTJSONErrorCodes.UnknownInteraction &&
		Date.now() - DiscordSnowflake.timestampFrom(interaction.id) < 3_000
	);
}

async function originalReply(interaction: APIInteraction) {
	try {
		return await client.api.interactions.getOriginalReply(
			interaction.application_id,
			interaction.token,
		);
	} catch (error) {
		if (
			error instanceof DiscordAPIError &&
			(error.code === RESTJSONErrorCodes.UnknownWebhook ||
				error.code === RESTJSONErrorCodes.UnknownMessage)
		) {
			return null;
		}

		throw error;
	}
}

async function respondWithInteractionError(
	interaction: APIInteraction,
	response: ReturnType<typeof errorResponseV2>,
) {
	try {
		await client.api.interactions.reply(interaction.id, interaction.token, response);
		return;
	} catch (error) {
		if (
			!(error instanceof DiscordAPIError) ||
			error.code !== RESTJSONErrorCodes.InteractionHasAlreadyBeenAcknowledged
		) {
			throw error;
		}
	}

	const original = await originalReply(interaction);

	if (
		original &&
		((original.flags ?? MessageFlags.None) & MessageFlags.Loading) === MessageFlags.Loading
	) {
		await client.api.interactions.editReply(
			interaction.application_id,
			interaction.token,
			response,
		);
	} else {
		await client.api.interactions.followUp(interaction.application_id, interaction.token, response);
	}
}

async function recoverInteractionError(interaction: APIInteraction, error: unknown) {
	let errorTypeString = "Error from ";

	switch (interaction.type) {
		case InteractionType.ApplicationCommand: {
			const options = new OptionResolver(interaction);
			errorTypeString += `running command ${interaction.data.type === ApplicationCommandType.ChatInput ? options.chatInputCommandText() : interaction.data.name}.`;
			break;
		}
		case InteractionType.MessageComponent: {
			errorTypeString += `interacting with a \`${interaction.data.custom_id}\` component.`;
			break;
		}
		case InteractionType.ApplicationCommandAutocomplete: {
			const focused = new OptionResolver(interaction).getFocusedOption();
			errorTypeString += `autocompleting \`/${interaction.data.name}\` (\`${focused?.name ?? "unknown"}\`).`;
			break;
		}
		case InteractionType.ModalSubmit: {
			errorTypeString += `submitting \`${interaction.data.custom_id}\`.`;
			break;
		}
		case InteractionType.Ping: {
			errorTypeString += "responding to a ping.";
			break;
		}
	}

	if (isSpuriousUnknownInteraction(interaction, error)) {
		pino.warn(error, errorTypeString);
	} else {
		pino.error(error, errorTypeString);
	}

	// We cannot respond to this.
	if (
		error instanceof DiscordAPIError &&
		(error.code === RESTJSONErrorCodes.UnknownInteraction ||
			error.code === RESTJSONErrorCodes.CannotSendAnEmptyMessage)
	) {
		return;
	}

	try {
		if (isAutocomplete(interaction)) {
			await client.api.interactions.createAutocompleteResponse(interaction.id, interaction.token, {
				choices: [],
			});

			return;
		}

		if (interaction.type === InteractionType.Ping) {
			return;
		}

		await respondWithInteractionError(interaction, errorResponseV2(interaction.locale));
	} catch (error) {
		pino.error(error, "Failed to respond from recovering an interaction error.");
	}
}

export default {
	name,
	async fire({ api, data }) {
		if (isChatInputCommand(data)) {
			pino.info(data, `Chat input command: ${new OptionResolver(data).chatInputCommandText()}`);
			const command = CHAT_INPUT_COMMANDS.find(({ name }) => name === data.data.name);

			if (!command) {
				pino.warn(data, "Received an unknown chat input command interaction.");
				await api.interactions.reply(data.id, data.token, errorResponseV2(data.locale));
				return;
			}

			try {
				await command.chatInput(data);
			} catch (error) {
				void recoverInteractionError(data, error);
				return;
			}

			try {
				await surveyUpsell(data);
			} catch (error) {
				pino.error(error, "Failed to send the survey upsell.");
			}

			return;
		}

		if (isUserContextMenuCommand(data)) {
			pino.info(data, `User context menu command: ${data.data.name}`);
			const command = USER_CONTEXT_MENU_COMMANDS.find(({ name }) => name === data.data.name);

			if (!command) {
				pino.warn(data, "Received an unknown user context menu command interaction.");
				await api.interactions.reply(data.id, data.token, errorResponseV2(data.locale));
				return;
			}

			try {
				await command.userContextMenu(data);
			} catch (error) {
				void recoverInteractionError(data, error);
				return;
			}

			try {
				await surveyUpsell(data);
			} catch (error) {
				pino.error(error, "Failed to send the survey upsell.");
			}

			return;
		}

		if (isButton(data)) {
			pino.info(data, `Button: ${data.data.custom_id}`);
			const [id, ...parts] = data.data.custom_id.split("§") as [string, ...string[]];

			if (await isOldId(data, id)) {
				return;
			}

			try {
				if (id === CustomId.DataDelete) {
					await deleteUserData(data);
					return;
				}

				if (id === CustomId.CatalogueViewStart || id === CustomId.CatalogueBackToStart) {
					await viewStart(data);
					return;
				}

				if (id === CustomId.CatalogueSettings) {
					await viewSettings(data);
					return;
				}

				if (id === CustomId.CatalogueSettingsEverything) {
					await updateEverythingButtonSetting(data);
					return;
				}

				if (id === CustomId.CatalogueViewTotalSpent) {
					await viewTotalSpent(data);
					return;
				}

				if (id === CustomId.CatalogueViewWingBuffs) {
					await viewWingBuffs(data, parts[0], Number(parts[1] ?? 1), parts[2]);
					return;
				}

				if (id === CustomId.CatalogueViewRealms) {
					await viewRealms(data);
					return;
				}

				if (id === CustomId.CatalogueViewRealm) {
					const realmName = parts[0]!;

					if (isRealm(realmName)) {
						await viewRealm(data, realmName);
						return;
					}
				}

				if (id === CustomId.CatalogueViewElders) {
					await viewElders(data);
					return;
				}

				if (id === CustomId.CatalogueViewSeasons) {
					await viewSeasons(
						data,
						Number(data.data.custom_id.slice(data.data.custom_id.indexOf("§") + 1)),
					);

					return;
				}

				if (id === CustomId.CatalogueViewSeason) {
					const seasonId = Number(parts[0]!);

					if (isSeasonId(seasonId)) {
						await viewSeason(data, seasonId);
						return;
					}
				}

				if (id === CustomId.CatalogueViewEvents) {
					await viewEvents(
						data,
						Number(data.data.custom_id.slice(data.data.custom_id.indexOf("§") + 1)),
					);

					return;
				}

				if (id === CustomId.CatalogueViewEvent) {
					await parseViewEvent(data);
					return;
				}

				if (id === CustomId.CatalogueViewStarterPacks) {
					await viewStarterPacks(data);
					return;
				}

				if (id === CustomId.CatalogueViewSecretArea) {
					await viewSecretArea(data);
					return;
				}

				if (id === CustomId.CatalogueViewClothingShop) {
					await viewClothingShop(data);
					return;
				}

				if (id === CustomId.CatalogueViewNestingWorkshop) {
					await viewNestingWorkshop(data);
					return;
				}

				if (id === CustomId.CatalogueViewLoyalty) {
					await viewLoyalty(data);
					return;
				}

				if (id === CustomId.CatalogueViewReturningSpirits) {
					await viewReturningSpirits(data);
					return;
				}

				if (id === CustomId.CatalogueViewSpirit) {
					await parseViewSpirit(data);
					return;
				}

				if (id === CustomId.CatalogueRealmEverything) {
					await setRealm(data);
					return;
				}

				if (id === CustomId.CatalogueEldersEverything) {
					await setElders(data);
					return;
				}

				if (id === CustomId.CatalogueSeasonEverything) {
					await setSeason(data);
					return;
				}

				if (id === CustomId.CatalogueItemsEverything) {
					await parseSetItems(data);
					return;
				}

				if (id === CustomId.DailyGuidesShardEruptionsMore) {
					await browse(data, {
						date: parsePlainDate(parts[0]),
						newMessage: true,
						ephemeral: true,
					});

					return;
				}

				if (id === CustomId.ScheduleViewOverview) {
					await scheduleOverview(data);
					return;
				}

				if (id === CustomId.ChecklistDailyQuestsComplete) {
					await checklistToggle(data, "daily_quests");
					return;
				}

				if (id === CustomId.ChecklistSeasonalCandlesComplete) {
					await checklistToggle(data, "seasonal_candles");
					return;
				}

				if (id === CustomId.ChecklistEyeOfEdenComplete) {
					await checklistToggle(data, "eye_of_eden");
					return;
				}

				if (id === CustomId.ChecklistEventTicketsComplete) {
					await checklistToggle(data, "event_tickets");
					return;
				}

				if (id === CustomId.ChecklistShardEruptionsComplete) {
					await checklistToggle(data, "shard_eruptions");
					return;
				}

				if (id === CustomId.ChecklistDyeWorkshopComplete) {
					await checklistToggle(data, "dye_workshop");
					return;
				}

				if (id === CustomId.ChecklistNestingWorkshopComplete) {
					await checklistToggle(data, "nesting_workshop");
					return;
				}

				if (id === CustomId.ChecklistDoNotDisturbBlessingComplete) {
					await checklistToggle(data, "do_not_disturb");
					return;
				}

				if (id === CustomId.ChecklistLightmendingComplete) {
					await checklistToggle(data, "lightmending");
					return;
				}

				if (id === CustomId.ChecklistAviaryVillageCafeBunComplete) {
					await checklistToggle(data, "aviary_village_cafe_bun");
					return;
				}

				if (id === CustomId.ChecklistSettings) {
					await checklistSettings(data);
					return;
				}

				if (id === CustomId.ChecklistSettingsVisibility) {
					await checklistSettingsVisibility(data, parts[0], parts[1]);
					return;
				}

				if (id === CustomId.ChecklistView) {
					await checklistView(data);
					return;
				}

				if (
					id === CustomId.ChecklistDailyQuestsShow ||
					id === CustomId.ScheduleDetailedBreakdownViewDailyGuides
				) {
					await dailyGuidesResponse(data);
					return;
				}

				if (
					id === CustomId.ChecklistShardEruptionsShow ||
					id === CustomId.ScheduleDetailedBreakdownViewShardEruptions
				) {
					await today(data, {
						ephemeral:
							((data.message.flags ?? MessageFlags.None) & MessageFlags.Ephemeral) ===
							MessageFlags.Ephemeral,
						newMessage: true,
					});

					return;
				}

				if (id === CustomId.ScheduleDetailedBreakdownViewSpirit) {
					let flags = MessageFlags.IsComponentsV2;

					if (
						((data.message.flags ?? MessageFlags.None) & MessageFlags.Ephemeral) ===
						MessageFlags.Ephemeral
					) {
						flags |= MessageFlags.Ephemeral;
					}

					await spiritsViewSpirit(data, Number(parts[0]) as SpiritIds, { flags });
					return;
				}

				if (id === CustomId.ScheduleDetailedBreakdownViewSpiritHistory) {
					await spiritsHistory(data, {
						type: SpiritsHistoryOrderType.Natural,
						page: 1,
						ephemeral:
							((data.message.flags ?? MessageFlags.None) & MessageFlags.Ephemeral) ===
							MessageFlags.Ephemeral,
						newMessage: true,
					});

					return;
				}

				if (id === CustomId.DailyGuidesToday) {
					await dailyGuidesNavigation(data, undefined, parts[0]);
					return;
				}

				if (id === CustomId.DailyGuidesBack || id === CustomId.DailyGuidesNext) {
					await dailyGuidesNavigation(data, parts[0], parts[1]);
					return;
				}

				if (id === CustomId.ShardEruptionTodayToday) {
					if (await isNotComponentsV2(data)) {
						return;
					}

					await today(data);
					return;
				}

				if (
					id === CustomId.ShardEruptionTodayBack ||
					id === CustomId.ShardEruptionTodayNext ||
					id === CustomId.ShardEruptionTodayNextDangerous
				) {
					if (await isNotComponentsV2(data)) {
						return;
					}

					await today(data, { date: resolveShardEruptionDate(parts[0]) });
					return;
				}

				if (id === CustomId.ShardEruptionBrowseToday) {
					if (await isNotComponentsV2(data)) {
						return;
					}

					await browse(data);
					return;
				}

				if (
					id === CustomId.ShardEruptionBrowseBack ||
					id === CustomId.ShardEruptionBrowseNext ||
					id === CustomId.ShardEruptionBrowse
				) {
					if (await isNotComponentsV2(data)) {
						return;
					}

					await browse(data, { date: resolveShardEruptionDate(parts[0]) });
					return;
				}

				if (id === CustomId.SkyProfileViewReset) {
					await skyProfileShowReset(data);
					return;
				}

				if (id === CustomId.SkyProfileViewEdit) {
					await skyProfileShowEdit(data);
					return;
				}

				if (
					id === CustomId.SkyProfileViewExplorer ||
					id === CustomId.SkyProfileExplorerBack ||
					id === CustomId.SkyProfileExplorerNext
				) {
					await skyProfileExplore(data);
					return;
				}

				if (
					id === CustomId.SkyProfileExplorerViewLikes ||
					id === CustomId.SkyProfileExplorerLikesBack ||
					id === CustomId.SkyProfileExplorerLikesNext
				) {
					await skyProfileExploreLikes(data);
					return;
				}

				if (
					id === CustomId.SkyProfileExplorerProfileBack ||
					id === CustomId.SkyProfileExplorerProfileNext ||
					id === CustomId.SkyProfileExplorerViewProfile
				) {
					await skyProfileExploreProfile(data, parts[0]!);
					return;
				}

				if (
					id === CustomId.SkyProfileExplorerLikesProfileBack ||
					id === CustomId.SkyProfileExplorerLikesProfileNext ||
					id === CustomId.SkyProfileExplorerLikesViewProfile
				) {
					await skyProfileExploreLikedProfile(data);
					return;
				}

				if (id === CustomId.SkyProfileExplorerProfileLike) {
					await skyProfileLike(data);
					return;
				}

				if (id === CustomId.SkyProfileExplorerLikesProfileLike) {
					await skyProfileLike(data, true);
					return;
				}

				if (id === CustomId.SkyProfileExplorerConfirmReport) {
					await skyProfileReportModalPrompt(data);
					return;
				}

				if (
					id === CustomId.SpiritsHistoryBack ||
					id === CustomId.SpiritsHistoryNext ||
					id === CustomId.SpiritsHistoryToggle
				) {
					const { type, page, seasonal, excludeUnreturned } = spiritsParseSpiritsHistoryCustomId(
						data.data.custom_id,
					);

					await spiritsHistory(data, { type, page, seasonal, excludeUnreturned });
					return;
				}

				if (id === CustomId.SpiritsViewSpirit) {
					await spiritsViewSpirit(data, Number(parts[0]) as SpiritIds, {
						flags: MessageFlags.Ephemeral,
					});

					return;
				}

				if (id === CustomId.HeartHistoryBack || id === CustomId.HeartHistoryNext) {
					await history(data);
					return;
				}

				if (RETIRED_GUESS_CUSTOM_IDS.has(id)) {
					if (await cannotUseActivities(data)) {
						return;
					}

					await api.interactions.launchActivity(data.id, data.token);

					if (data.message.interaction_metadata?.user.id === interactionInvoker(data).id) {
						void retireStaleMessage(data);
					}

					return;
				}

				if (id === CustomId.ShopSuggest) {
					await shopSuggestionModal(data);
					return;
				}

				if (isDMButton(data) && id === CustomId.FriendshipActionsHugBack) {
					// Old responses may have a custom id without a separator.
					await friendshipActionsHugBack(data, parts[0]);
					return;
				}

				if (isGuildButton(data)) {
					if (id === CustomId.FriendshipActionsContribute) {
						await friendshipActionsContributeModal(data);
						return;
					}

					if (id === CustomId.MeCustomiseMe) {
						await meHandleCustomiseMeButton(data);
						return;
					}

					if (id === CustomId.NotificationsViewSetup) {
						const guild = GUILD_CACHE.get(data.guild_id);

						if (!guild) {
							await client.api.interactions.updateMessage(
								data.id,
								data.token,
								notInCachedGuildResponse(data.locale),
							);

							return;
						}

						await client.api.interactions.updateMessage(
							data.id,
							data.token,
							await setupResponse(data, guild),
						);

						return;
					}

					if (id === CustomId.DailyGuidesDistribute) {
						await handleDistributeButton(data);
						return;
					}

					if (id === CustomId.WelcomeEdit) {
						await welcomeHandleEditButton(data);
						return;
					}

					if (id === CustomId.WelcomeSuppressJoinNotifications) {
						await welcomeHandleSuppressJoinNotificationsButton(data);
						return;
					}

					if (id === CustomId.WelcomeAssetDelete) {
						await welcomeHandleAssetSettingDeleteButton(data);
						return;
					}

					if (id === CustomId.WelcomeHugSend) {
						await welcomeHandleHugButton(data, parts[0]!);
						return;
					}
				}
			} catch (error) {
				void recoverInteractionError(data, error);
				return;
			}

			pino.warn(data, "Received an unknown button interaction.");

			await api.interactions.updateMessage(
				data.id,
				data.token,
				((data.message.flags ?? MessageFlags.None) & MessageFlags.IsComponentsV2) ===
					MessageFlags.None
					? errorResponse(data.locale)
					: errorResponseV2(data.locale),
			);

			return;
		}

		if (isMenuActionItem(data)) {
			pino.info(data, `Menu action item: ${data.data.custom_id}`);
			const [id] = data.data.custom_id.split("§") as [string, ...string[]];

			try {
				if (id === CustomId.SkyProfileExplorerProfileReport) {
					await skyProfileReport(data);
					return;
				}

				if (id === CustomId.SkyProfileExplorerLikesProfileReport) {
					await skyProfileReport(data, true);
					return;
				}

				if (isGuildMenuActionItem(data)) {
					if (id === CustomId.MeDeleteBio) {
						await meHandleDelete(data, { bio: null });
						return;
					}

					if (id === CustomId.MeDeleteAvatar) {
						await meHandleDelete(data, { avatar: null });
						return;
					}

					if (id === CustomId.MeDeleteBanner) {
						await meHandleDelete(data, { banner: null });
						return;
					}
				}
			} catch (error) {
				void recoverInteractionError(data, error);
				return;
			}

			pino.warn(data, "Received an unknown menu action item interaction.");
			await api.interactions.updateMessage(data.id, data.token, errorResponseV2(data.locale));
			return;
		}

		if (isStringSelectMenu(data)) {
			pino.info(data, `String select: ${data.data.custom_id}`);
			const [id, ...parts] = data.data.custom_id.split("§") as [string, ...string[]];

			if (await isOldId(data, id)) {
				return;
			}

			const values = data.data.values;

			try {
				const value0 = values[0]!;

				if (id === CustomId.CatalogueTraversal) {
					await catalogueTraversal(data, value0);
					return;
				}

				if (id === CustomId.CatalogueViewRealm && isRealm(value0)) {
					await viewRealm(data, value0);
					return;
				}

				if (id === CustomId.CatalogueViewSpirit) {
					await parseViewSpirit(data);
					return;
				}

				if (id === CustomId.CatalogueViewEvent || id === CustomId.CatalogueFamilyEventTraversal) {
					await parseViewEvent(data);
					return;
				}

				if (
					id === CustomId.CatalogueViewOffer1 ||
					id === CustomId.CatalogueViewOffer2 ||
					id === CustomId.CatalogueViewOffer3
				) {
					await parseSetItems(data);
					return;
				}

				if (id === CustomId.CatalogueSetSeasonItems) {
					await setSeasonItems(data);
					return;
				}

				if (id === CustomId.ScheduleViewDetailedBreakdown) {
					await scheduleDetailedBreakdown(data, { type: Number(value0) as ScheduleTypes });
					return;
				}

				if (
					SHARD_ERUPTION_DATES.includes(id as (typeof SHARD_ERUPTION_DATES)[number]) ||
					id === CustomId.ShardEruptionBrowseDates5
				) {
					if (await isNotComponentsV2(data)) {
						return;
					}

					await today(data, { date: resolveShardEruptionDate(value0) });
					return;
				}

				if (id === CustomId.SkyProfileEdit) {
					await skyProfileEdit(data);
					return;
				}

				if (id === CustomId.SkyProfileReset) {
					await skyProfileReset(data);
					return;
				}

				if (id === CustomId.SkyProfileWingedLight) {
					await skyProfileSetWingedLight(data);
					return;
				}

				if (id === CustomId.SkyProfileSeasons1 || id === CustomId.SkyProfileSeasons2) {
					await skyProfileSetSeasons(data);
					return;
				}

				if (id === CustomId.SkyProfilePlatforms) {
					await skyProfileSetPlatform(data);
					return;
				}

				if (id === CustomId.SkyProfilePersonality) {
					await skyProfileSetPersonality(data);
					return;
				}

				if (SKY_PROFILE_EXPLORERS.includes(id as (typeof SKY_PROFILE_EXPLORERS)[number])) {
					await skyProfileExploreProfile(data, value0);
					return;
				}

				if (
					SKY_PROFILE_EXPLORER_LIKES.includes(id as (typeof SKY_PROFILE_EXPLORER_LIKES)[number])
				) {
					await skyProfileExploreLikedProfile(data);
					return;
				}

				if (id === CustomId.SpiritsHistoryOrder) {
					await spiritsHistoryOrder(data);
					return;
				}

				if (isGuildStringSelectMenu(data)) {
					if (id === CustomId.DailyGuidesSetupType) {
						await dailyGuidesSetupType(data);
						return;
					}

					if (id === CustomId.NotificationsSetup) {
						const notificationType = Number(value0);

						if (!isNotificationType(notificationType)) {
							pino.error(
								data,
								"Received an unknown notification type whilst setting up notifications.",
							);

							await client.api.interactions.updateMessage(
								data.id,
								data.token,
								errorResponseV2(data.locale),
							);

							return;
						}

						await displayNotificationType(data, notificationType);
						return;
					}

					if (id === CustomId.NotificationsSetupOffset) {
						await handleNotificationsStringSelectMenu(data);
						return;
					}

					if (id === CustomId.DailyGuidesQuestsReorder) {
						await questsReorder(data);
						return;
					}

					if (id === CustomId.DailyGuidesNestingWorkshopReorder) {
						await nestingWorkshopReorder(data, parts[0]);
						return;
					}

					if (id === CustomId.DailyGuidesLocale) {
						await interactive(data, {
							type: InteractiveType.Locale,
							locale: value0 as Locale,
						});

						return;
					}
				}
			} catch (error) {
				void recoverInteractionError(data, error);
				return;
			}

			pino.warn(data, "Received an unknown select menu interaction.");

			await api.interactions.updateMessage(
				data.id,
				data.token,
				((data.message.flags ?? MessageFlags.None) & MessageFlags.IsComponentsV2) ===
					MessageFlags.None
					? errorResponse(data.locale)
					: errorResponseV2(data.locale),
			);

			return;
		}

		if (isGuildRoleSelectMenu(data)) {
			pino.info(data, `Role select: ${data.data.custom_id}`);
			const [id] = data.data.custom_id.split("§") as [string, ...string[]];

			try {
				if (id === CustomId.NotificationsSetupRole) {
					await handleNotificationsRoleSelectMenu(data);
					return;
				}
			} catch (error) {
				void recoverInteractionError(data, error);
				return;
			}

			pino.warn(data, "Received an unknown role select menu interaction.");

			await api.interactions.updateMessage(
				data.id,
				data.token,
				((data.message.flags ?? MessageFlags.None) & MessageFlags.IsComponentsV2) ===
					MessageFlags.None
					? errorResponse(data.locale)
					: errorResponseV2(data.locale),
			);

			return;
		}

		if (isGuildChannelSelectMenu(data)) {
			pino.info(data, `Channel select: ${data.data.custom_id}`);
			const [id] = data.data.custom_id.split("§") as [string, ...string[]];

			try {
				if (id === CustomId.DailyGuidesSetupChannel) {
					await dailyGuidesSetupChannel(data);
					return;
				}

				if (id === CustomId.NotificationsSetupChannel) {
					await handleNotificationsChannelSelectMenu(data);
					return;
				}
			} catch (error) {
				void recoverInteractionError(data, error);
				return;
			}

			pino.warn(data, "Received an unknown channel select menu interaction.");

			await api.interactions.updateMessage(
				data.id,
				data.token,
				((data.message.flags ?? MessageFlags.None) & MessageFlags.IsComponentsV2) ===
					MessageFlags.None
					? errorResponse(data.locale)
					: errorResponseV2(data.locale),
			);

			return;
		}

		if (isAutocomplete(data)) {
			pino.info(data, `Autocomplete: ${new OptionResolver(data).chatInputCommandText()}`);
			const command = AUTOCOMPLETE_COMMANDS.find(({ name }) => name === data.data.name);

			if (!command) {
				pino.warn(data, "Received an unknown command autocomplete interaction.");

				await api.interactions.createAutocompleteResponse(data.id, data.token, {
					choices: [],
				});

				return;
			}

			try {
				await command.autocomplete(data);
			} catch (error) {
				void recoverInteractionError(data, error);
			}

			return;
		}

		if (isModalSubmit(data)) {
			pino.info(data, `Modal submit: ${data.data.custom_id}`);
			const [id, ...parts] = data.data.custom_id.split("§") as [string, ...string[]];

			try {
				if (id === CustomId.SkyProfileNameModal) {
					await skyProfileSetName(data);
					return;
				}

				if (id === CustomId.SkyProfileDescriptionModal) {
					await skyProfileSetDescription(data);
					return;
				}

				if (id === CustomId.SkyProfileIconModal) {
					await skyProfileSetIcon(data);
					return;
				}

				if (id === CustomId.SkyProfileBannerModal) {
					await skyProfileSetBanner(data);
					return;
				}

				if (id === CustomId.SkyProfileHangoutModal) {
					await skyProfileSetHangout(data);
					return;
				}

				if (id === CustomId.SkyProfileReportModal) {
					await skyProfileSendReport(data);
					return;
				}

				if (id === CustomId.SkyProfileMissingNameModal) {
					const skyProfileMissingNameSource = Number(parts[0]!);

					if (isSkyProfileMissingNameSource(skyProfileMissingNameSource)) {
						await skyProfileHandleMissingNameModal(data, skyProfileMissingNameSource);
						return;
					}
				}

				if (id === CustomId.ShopSuggestionModal) {
					await shopSuggestionSubmission(data);
					return;
				}

				if (isGuildModalSubmit(data)) {
					if (id === CustomId.FriendshipActionsContributeModal) {
						await friendshipActionsCreateThread(data);
						return;
					}

					if (id === CustomId.AdminCustomStatusModal) {
						await adminHandleCustomStatus(data);
						return;
					}

					if (id === CustomId.MeCustomiseMeModal) {
						await meHandleCustomiseMeModal(data);
						return;
					}

					if (id === CustomId.WelcomeEditModal) {
						await welcomeHandleEditModal(data);
						return;
					}

					if (id === CustomId.DailyGuidesNestingWorkshopModal) {
						await setNestingWorkshop(data, parts[0]);
						return;
					}
				}
			} catch (error) {
				void recoverInteractionError(data, error);
				return;
			}

			pino.warn(data, "Received an unknown modal interaction.");
			await api.interactions.reply(data.id, data.token, errorResponseV2(data.locale));
		}
	},
} satisfies Event<typeof name>;
