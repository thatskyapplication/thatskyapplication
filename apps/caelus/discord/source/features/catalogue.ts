import { Collection, type ReadonlyCollection } from "@discordjs/collection";
import {
	type APIApplicationCommandAutocompleteInteraction,
	type APIApplicationCommandInteractionDataStringOption,
	type APIButtonComponentWithCustomId,
	type APIChatInputApplicationCommandInteraction,
	type APICollapsibleItem,
	type APIComponentInContainer,
	type APIComponentInMessageActionRow,
	type APIContainerComponent,
	type APIInteractionResponseCallbackData,
	type APIMessageComponentButtonInteraction,
	type APIMessageComponentEmoji,
	type APIMessageComponentSelectMenuInteraction,
	type APIMessageTopLevelComponent,
	type APISelectMenuOption,
	ButtonStyle,
	ComponentType,
	type Locale,
	MessageFlags,
	SeparatorSpacingSize,
	type Snowflake,
} from "@discordjs/core";
import { getFixedT, t } from "i18next";
import {
	CATALOGUE_WING_BUFF_FILTERS,
	CLOTHING_SHOP,
	type CostEntry,
	catalogueComplete,
	catalogueEventItems,
	catalogueItems,
	cataloguePercentage,
	catalogueProgress,
	CatalogueCollection,
	catalogueSearch,
	type CatalogueSearchEntry,
	type CatalogueSearchTargetWithoutEventFamily,
	catalogueSearchEntries,
	CatalogueSearchType,
	catalogueSeasonItems,
	catalogueSpiritItems,
	catalogueWingBuffNavigation,
	catalogueWingBuffs,
	collectSpiritCosmetics,
	displayFriendshipTreeVariant,
	type Event,
	type EventIds,
	epochSeconds,
	fetchCataloguePacket,
	fetchNestingWorkshop,
	formatEmoji,
	formatEmojiURL,
	friendshipTreeFor,
	friendshipTreeToItems,
	friendshipTreeVariants,
	hideCatalogueIntroduction,
	type Item,
	isRealm,
	isSpiritId,
	itemName,
	KINGDOM,
	spiritWikiMarkdownLink,
	LOYALTY,
	NESTING_WORKSHOP,
	nestingWorkshopPropsTextDisplay,
	type Packet,
	partitionItemCosts,
	type RealmName,
	resolveAllCosmeticsFromItems,
	resolveCostToString,
	resolveNestingWorkshopItems,
	resolveReturningSpirits,
	resolveTravellingSpirit,
	returningSpiritsSchedule,
	SECRET_AREA,
	type SeasonIds,
	type Spirit,
	type SpiritIds,
	STARTER_PACKS,
	shouldDisplayCatalogueIntroduction,
	shouldShowCatalogueEverythingButton,
	skyCurrentEvents,
	skyCurrentSeason,
	skyEventFamilies,
	skyEvents,
	skyNow,
	skySeasons,
	skyWebStoreURL,
	spiritOriginTranslationKey,
	spirits,
	sumCosts,
	WEBSITE_URL,
	CatalogueCollectionToLocaleKey,
} from "@thatskyapplication/utility";
import database from "../database.js";
import { client } from "../discord.js";
import pino from "../pino.js";
import { CatalogueType, itemToSelectMenuOption } from "../utility/catalogue.js";
import {
	CATALOGUE_MAXIMUM_EVENTS_DISPLAY_LIMIT,
	CATALOGUE_MAXIMUM_SEASONS_DISPLAY_LIMIT,
	MAXIMUM_ACTION_ROW_BUTTONS_LIMIT,
	MAXIMUM_AUTOCOMPLETE_CHOICES_LIMIT,
	MAXIMUM_AUTOCOMPLETE_NAME_LIMIT,
	MAXIMUM_TEXT_DISPLAY_LENGTH,
} from "../utility/constants.js";
import { CustomId } from "../utility/custom-id.js";
import {
	CosmeticToEmoji,
	CUSTOM_EMOJI_REPLACEMENTS,
	EMOJIS,
	EventIdToEventTicketEmoji,
	MISCELLANEOUS_EMOJIS,
	SeasonIdToSeasonalEmoji,
} from "../utility/emojis.js";
import {
	friendshipTreeFileName,
	friendshipTreeImage,
	isFriendshipTreeImageCached,
} from "../utility/friendship-tree.js";
import {
	interactionInvoker,
	isButton,
	isChatInputCommand,
	resolveStringSelectMenu,
	snowflakeDate,
} from "../utility/functions.js";

const CATALOGUE_MAXIMUM_OPTIONS_LIMIT = 25 as const;
const WING_BUFF_GROUPS_PER_PAGE = 8 as const;

function breadcrumb(locale: Locale, current: string, trail: readonly string[] = []) {
	return `-# ${[t("catalogue.main-title", { lng: locale, ns: "features" }), ...trail, current].join(
		" → ",
	)}`;
}

function eventTimeRangeLines(event: Event, locale: Locale) {
	const start = `<t:${epochSeconds(event.start)}:s>`;

	return event.endUnconfirmed
		? [
				t("time-range-end-unconfirmed", { lng: locale, ns: "general", start }),
				t("end-unconfirmed", { lng: locale, ns: "general" }),
			]
		: [
				t("time-range", {
					lng: locale,
					ns: "general",
					start,
					end: `<t:${epochSeconds(event.end)}:s>`,
				}),
			];
}

function backToStartButton(locale: Locale): APIButtonComponentWithCustomId {
	return {
		type: ComponentType.Button,
		// This custom id must differ to avoid duplicate custom ids.
		custom_id: CustomId.CatalogueBackToStart,
		emoji: MISCELLANEOUS_EMOJIS.Home,
		label: t("catalogue.back-to-start-button-label", { lng: locale, ns: "features" }),
		style: ButtonStyle.Secondary,
	};
}

function progress(locale: Locale, offer: readonly Item[], data: ReadonlySet<number> = new Set()) {
	const offerDescription = [];
	const owned = [];
	const unowned = [];

	for (const item of offer) {
		const { cosmetics, regularHeart } = item;

		const emojis = regularHeart
			? [formatEmoji(MISCELLANEOUS_EMOJIS.Heart)]
			: cosmetics.map((cosmetic) => {
					const emoji = CosmeticToEmoji[cosmetic];
					return emoji ? formatEmoji(emoji) : itemName(item, t, locale);
				});

		if (cosmetics.every((cosmetic) => data.has(cosmetic))) {
			owned.push(...emojis);
		} else {
			unowned.push(...emojis);
		}
	}

	if (owned.length > 0) {
		offerDescription.push(`${formatEmoji(MISCELLANEOUS_EMOJIS.Yes)} ${owned.join(" ")}`);
	}

	if (unowned.length > 0) {
		offerDescription.push(`${formatEmoji(MISCELLANEOUS_EMOJIS.No)} ${unowned.join(" ")}`);
	}

	const remainingCosts = partitionItemCosts(offer, data).remaining;
	const resolvedRemainingCurrency = resolveCostToString(sumCosts(remainingCosts), {
		emojis: EMOJIS,
		locale,
	});

	if (resolvedRemainingCurrency.length > 0) {
		offerDescription.push(resolvedRemainingCurrency.join(""));
	}

	return { remainingCosts, offerDescription };
}

interface OfferDataOptions {
	data: ReadonlySet<number> | undefined;
	spirits?: Iterable<Spirit>;
	events?: readonly Event[];
	items?: readonly Item[];
	seasonal?: boolean;
	locale: Locale;
	limit: number;
	includePercentage: boolean;
	includeTotalRemainingCurrency?: boolean;
	includeTitles?: boolean;
}

function offerData({
	data = new Set(),
	spirits = [],
	events = [],
	items = [],
	seasonal = false,
	locale,
	limit,
	includePercentage,
	includeTotalRemainingCurrency = false,
	includeTitles = false,
}: OfferDataOptions) {
	const offerProgress = {
		spirits: new Collection<SpiritIds, string>(),
		events: new Collection<EventIds, string>(),
	};

	let hasEverything = true;
	const remainingCurrencies = [];
	let remainingCurrency = null;

	for (const spirit of spirits) {
		const friendshipTree = friendshipTreeFor(
			spirit,
			seasonal ? "seasonal" : displayFriendshipTreeVariant(spirit),
		);

		const items = friendshipTree ? friendshipTreeToItems(friendshipTree) : [];

		if (items.length === 0) {
			continue;
		}

		const { remainingCosts, offerDescription } = progress(locale, items, data);

		if (includeTotalRemainingCurrency) {
			remainingCurrencies.push(...remainingCosts);
		}

		const percentage = cataloguePercentage(catalogueProgress(items, data));

		if (percentage !== null && percentage !== 100) {
			hasEverything = false;
		}

		offerProgress.spirits.set(
			spirit.id,
			`${
				includeTitles
					? `### ${t(`spirits.${spirit.id}`, { lng: locale, ns: "general" })}${includePercentage ? (percentage === null ? "" : ` (${percentage}%)`) : ""}\n\n`
					: ""
			}${offerDescription.join("\n")}`,
		);
	}

	for (const event of events) {
		const { remainingCosts, offerDescription } = progress(locale, event.offer, data);

		if (includeTotalRemainingCurrency) {
			remainingCurrencies.push(...remainingCosts);
		}

		const percentage = cataloguePercentage(catalogueProgress(event.offer, data));

		if (percentage !== null && percentage !== 100) {
			hasEverything = false;
		}

		let content = "";

		if (includeTitles) {
			content = `### ${t(event.name, { lng: locale, ns: "general" })}`;

			if (includePercentage) {
				content += percentage === null ? "" : ` (${percentage}%)`;
			}

			content += `\n\n${eventTimeRangeLines(event, locale)
				.map((line) => `-# ${line}`)
				.join("\n")}`;
			content += `\n${offerDescription.length > 0 ? offerDescription.join("\n") : `-# ${t("catalogue.event-no-cosmetics", { lng: locale, ns: "features" })}`}`;
		}

		offerProgress.events.set(event.id, content);
	}

	const { remainingCosts: itemsRemainingCosts, offerDescription: itemsOfferProgress } = progress(
		locale,
		items,
		data,
	);

	if (includeTotalRemainingCurrency) {
		remainingCurrencies.push(...itemsRemainingCosts);
	}

	const itemsPercentage = cataloguePercentage(catalogueProgress(items, data));

	if (itemsPercentage !== null && itemsPercentage !== 100) {
		hasEverything = false;
	}

	if (remainingCurrencies.length > 0) {
		const totalRemainingCurrency = resolveCostToString(sumCosts(remainingCurrencies), {
			emojis: EMOJIS,
			locale,
		});

		if (totalRemainingCurrency.length > 0) {
			remainingCurrency = `### ${t("catalogue.remaining-currency", { lng: locale, ns: "features" })}\n\n${totalRemainingCurrency.join("")}`;
		}
	}

	let itemsOfferProgressText =
		itemsOfferProgress.length > 0
			? `### ${t("catalogue.items", { lng: locale, ns: "features" })}\n\n${itemsOfferProgress.join("\n")}`
			: null;

	// If the text exceeds the limit, replace some emojis.
	// Only handles spirits, events, and items.
	if (offerDataTotalCharacters(offerProgress, remainingCurrency, itemsOfferProgressText) > limit) {
		outer: for (const { from, to } of CUSTOM_EMOJI_REPLACEMENTS) {
			for (const collection of [offerProgress.spirits, offerProgress.events]) {
				for (const [id, text] of collection) {
					collection.set(id, text.replaceAll(from, to));

					if (
						offerDataTotalCharacters(offerProgress, remainingCurrency, itemsOfferProgressText) <=
						limit
					) {
						break outer;
					}
				}
			}

			if (itemsOfferProgressText) {
				itemsOfferProgressText = itemsOfferProgressText.replaceAll(from, to);

				if (
					offerDataTotalCharacters(offerProgress, remainingCurrency, itemsOfferProgressText) <=
					limit
				) {
					break outer;
				}
			}
		}
	}

	return {
		remainingCurrency,
		offerProgress,
		itemsOfferProgress: itemsOfferProgressText,
		hasEverything,
	};
}

function offerDataTotalCharacters(
	offerProgress: {
		spirits: ReadonlyCollection<SpiritIds, string>;
		events: ReadonlyCollection<EventIds, string>;
	},
	remainingCurrency: string | null,
	itemsOfferProgress: string | null,
) {
	return (
		offerProgress.spirits.reduce((total, text) => total + text.length, 0) +
		offerProgress.events.reduce((total, text) => total + text.length, 0) +
		(remainingCurrency?.length ?? 0) +
		(itemsOfferProgress?.length ?? 0)
	);
}

export async function fetchCatalogue(userId: Snowflake) {
	const catalogue = await fetchCataloguePacket(database, userId);

	return catalogue ? { ...catalogue, data: new Set(catalogue.data) } : null;
}

interface CatalogueStartOptions {
	data: ReadonlySet<number>;
	locale: Locale;
	displayIntroduction: boolean;
}

function start({
	data,
	locale,
	displayIntroduction,
}: CatalogueStartOptions): APIMessageTopLevelComponent[] {
	const percentage = (items: readonly Item[]) =>
		cataloguePercentage(catalogueProgress(items, data));
	const now = skyNow();
	const currentSeason = skyCurrentSeason(now);
	const events = skyCurrentEvents(now);
	const currentTravellingSpirit = resolveTravellingSpirit(now);
	const currentReturningSpirits = resolveReturningSpirits(now);

	const currentSeasonButton: APIButtonComponentWithCustomId = {
		type: ComponentType.Button,
		custom_id: currentSeason
			? `${CustomId.CatalogueViewSeason}§${currentSeason.id}`
			: // This would not happen, but it's here to satisfy the API.
				CustomId.CatalogueViewSeasons,
		disabled: !currentSeason,
		label: currentSeason
			? t(`seasons.${currentSeason.id}`, { lng: locale, ns: "general" })
			: t("season", { lng: locale, ns: "general" }),
		style: currentSeason ? ButtonStyle.Success : ButtonStyle.Secondary,
	};

	const seasonEmoji = currentSeason && SeasonIdToSeasonalEmoji[currentSeason.id];

	if (seasonEmoji) {
		currentSeasonButton.emoji = seasonEmoji;
	}

	const currentEventButtons: APIButtonComponentWithCustomId[] =
		events.size === 0
			? [
					{
						type: ComponentType.Button,
						style: ButtonStyle.Secondary,
						// This would not happen, but it's here to satisfy the API.
						custom_id: CustomId.CatalogueViewEvent,
						label: t("event", { lng: locale, ns: "general" }),
						disabled: true,
					},
				]
			: events.reduce<APIButtonComponentWithCustomId[]>((buttons, event) => {
					const button: APIButtonComponentWithCustomId = {
						type: ComponentType.Button,
						style: ButtonStyle.Success,
						custom_id: `${CustomId.CatalogueViewEvent}§${event.id}`,
						label: t(event.name, { lng: locale, ns: "general" }),
					};

					const eventTicketEmoji = EventIdToEventTicketEmoji[event.id];

					if (eventTicketEmoji) {
						button.emoji = eventTicketEmoji;
					}

					buttons.push(button);
					return buttons;
				}, []);

	const currentTravellingSpiritButton: APIButtonComponentWithCustomId = {
		type: ComponentType.Button,
		custom_id: currentTravellingSpirit
			? `${CustomId.CatalogueViewSpirit}§${currentTravellingSpirit.id}`
			: // This would not happen, but it's here to satisfy the API.
				`${CustomId.CatalogueViewStart}-travelling`,

		disabled: !currentTravellingSpirit,
		label: t("travelling-spirit", { lng: locale, ns: "general" }),
		style: currentTravellingSpirit ? ButtonStyle.Success : ButtonStyle.Secondary,
	};

	const travellingSpiritSeasonEmoji =
		currentTravellingSpirit && SeasonIdToSeasonalEmoji[currentTravellingSpirit.seasonId];

	if (travellingSpiritSeasonEmoji) {
		currentTravellingSpiritButton.emoji = travellingSpiritSeasonEmoji;
	}

	const currentReturningSpiritsButton: APIButtonComponentWithCustomId = {
		type: ComponentType.Button,
		custom_id: currentReturningSpirits
			? CustomId.CatalogueViewReturningSpirits
			: // This would not happen, but it's here to satisfy the API.
				`${CustomId.CatalogueViewStart}-returning`,
		disabled: !currentReturningSpirits,
		label: t("returning-spirits", { lng: locale, ns: "general" }),
		style: currentReturningSpirits ? ButtonStyle.Success : ButtonStyle.Secondary,
	};

	const returningSpiritsSeason =
		currentReturningSpirits && KINGDOM.commonSeasonOf(currentReturningSpirits.keys());

	const returningSpiritSeasonEmoji =
		returningSpiritsSeason && SeasonIdToSeasonalEmoji[returningSpiritsSeason.id];

	if (returningSpiritSeasonEmoji) {
		currentReturningSpiritsButton.emoji = returningSpiritSeasonEmoji;
	}

	const sectionButtons = [
		{
			customId: CustomId.CatalogueViewRealms,
			name: t("catalogue.standard-spirits", { lng: locale, ns: "features" }),
			items: catalogueSpiritItems(KINGDOM.standardSpirits.values()),
		},
		{
			customId: CustomId.CatalogueViewElders,
			name: t("catalogue.elders", { lng: locale, ns: "features" }),
			items: catalogueSpiritItems(KINGDOM.elderSpirits.values()),
		},
		{
			customId: `${CustomId.CatalogueViewSeasons}§1`,
			name: t("season-plural", { lng: locale, ns: "general" }),
			items: catalogueSeasonItems(skySeasons().values()),
		},
		{
			customId: `${CustomId.CatalogueViewEvents}§1`,
			name: t("events", { lng: locale, ns: "general" }),
			items: catalogueEventItems(skyEvents().values()),
		},
		{
			customId: CustomId.CatalogueViewStarterPacks,
			name: t("catalogue.starter-packs", { lng: locale, ns: "features" }),
			items: STARTER_PACKS.items,
		},
		{
			customId: CustomId.CatalogueViewSecretArea,
			name: t("catalogue.secret-area", { lng: locale, ns: "features" }),
			items: SECRET_AREA.items,
		},
		{
			customId: CustomId.CatalogueViewClothingShop,
			name: t("catalogue.clothing-shop", { lng: locale, ns: "features" }),
			items: CLOTHING_SHOP.items,
		},
		{
			customId: CustomId.CatalogueViewNestingWorkshop,
			name: t(CatalogueCollectionToLocaleKey[CatalogueCollection.NestingWorkshop], { lng: locale }),
			items: NESTING_WORKSHOP.items,
		},
		{
			customId: CustomId.CatalogueViewLoyalty,
			name: t("catalogue.loyalty", { lng: locale, ns: "features" }),
			items: LOYALTY.items,
		},
	].map(({ customId, name, items }): APIButtonComponentWithCustomId => {
		const progress = percentage(items);

		return {
			type: ComponentType.Button,
			custom_id: customId,
			label:
				progress === null
					? name
					: t("catalogue.main-progress-label", {
							lng: locale,
							ns: "features",
							name,
							number: progress,
						}),
			style: ButtonStyle.Secondary,
		};
	});

	const containerComponents: APIComponentInContainer[] = [
		{
			type: ComponentType.Section,
			accessory: {
				type: ComponentType.Button,
				style: ButtonStyle.Secondary,
				custom_id: CustomId.CatalogueSettings,
				emoji: MISCELLANEOUS_EMOJIS.Settings,
			},
			components: [
				{
					type: ComponentType.TextDisplay,
					content: `## ${t("catalogue.main-title", { lng: locale, ns: "features" })}`,
				},
			],
		},
		{
			type: ComponentType.Separator,
			divider: true,
			spacing: SeparatorSpacingSize.Small,
		},
		{
			type: ComponentType.Collapsible,
			items: [
				{
					label: t("catalogue.total-progress", {
						lng: locale,
						ns: "features",
						progress: percentage(catalogueItems(now)) ?? 0,
					}),
					expanded: displayIntroduction,
					components: [
						{
							type: ComponentType.TextDisplay,
							content: t("catalogue.introduction", { lng: locale, ns: "features" }),
						},
					],
				},
			],
		},
	];

	for (let index = 0; index < sectionButtons.length; index += MAXIMUM_ACTION_ROW_BUTTONS_LIMIT) {
		containerComponents.push({
			type: ComponentType.ActionRow,
			components: sectionButtons.slice(index, index + MAXIMUM_ACTION_ROW_BUTTONS_LIMIT),
		});
	}

	containerComponents.push({
		type: ComponentType.ActionRow,
		components: [
			{
				type: ComponentType.Button,
				custom_id: CustomId.CatalogueViewWingBuffs,
				emoji: MISCELLANEOUS_EMOJIS.WingBuff,
				label: t("catalogue.wing-buff-count", {
					lng: locale,
					ns: "features",
					count: catalogueWingBuffs(data, { date: now }).owned,
				}),
				style: ButtonStyle.Secondary,
			},
			{
				type: ComponentType.Button,
				custom_id: CustomId.CatalogueViewTotalSpent,
				emoji: MISCELLANEOUS_EMOJIS.Receipt,
				label: t("catalogue.total-spent", { lng: locale, ns: "features" }),
				style: ButtonStyle.Secondary,
			},
		],
	});

	return [
		{
			type: ComponentType.Container,
			components: containerComponents,
		},
		{
			type: ComponentType.Container,
			components: [
				{
					type: ComponentType.ActionRow,
					// The current season button takes one of the slots.
					components: [
						currentSeasonButton,
						...currentEventButtons.slice(0, MAXIMUM_ACTION_ROW_BUTTONS_LIMIT - 1),
					],
				},
				{
					type: ComponentType.ActionRow,
					components: [currentTravellingSpiritButton, currentReturningSpiritsButton],
				},
			],
		},
	];
}

export async function viewStart(
	interaction: APIChatInputApplicationCommandInteraction | APIMessageComponentButtonInteraction,
) {
	const userId = interactionInvoker(interaction).id;
	const catalogue = await fetchCataloguePacket(database, userId);
	const displayIntroduction = shouldDisplayCatalogueIntroduction(catalogue);
	const response = {
		components: start({
			data: new Set(catalogue?.data),
			locale: interaction.locale,
			displayIntroduction,
		}),
		flags: MessageFlags.Ephemeral | MessageFlags.IsComponentsV2,
	};

	if (isChatInputCommand(interaction)) {
		await client.api.interactions.reply(interaction.id, interaction.token, response);
	} else {
		await client.api.interactions.updateMessage(interaction.id, interaction.token, response);
	}

	if (displayIntroduction) {
		try {
			await hideCatalogueIntroduction(database, userId);
		} catch (error) {
			pino.error(error, "Failed to hide the catalogue introduction.");
		}
	}
}

function searchEntries(locale: Locale) {
	return catalogueSearchEntries((key) => t(key, { lng: locale, ns: "general" }), {
		groupEventFamilies: false,
	});
}

function searchResultName(
	{ cosmeticDisplay, name, target }: CatalogueSearchEntry<CatalogueSearchTargetWithoutEventFamily>,
	locale: Locale,
) {
	let detail: string | number | null;

	switch (target.type) {
		case CatalogueSearchType.Season:
			detail = null;
			break;
		case CatalogueSearchType.Event:
			detail = target.event.start.year;
			break;
		case CatalogueSearchType.Spirit:
			detail =
				cosmeticDisplay === null
					? t(spiritOriginTranslationKey(target.spirit), { lng: locale, ns: "general" })
					: t(`spirits.${target.spirit.id}`, { lng: locale, ns: "general" });
			break;
		case CatalogueSearchType.Collection:
			detail = t(CatalogueCollectionToLocaleKey[target.collection], { lng: locale });

			break;
	}

	const resultName =
		detail === null
			? name
			: t("catalogue.search-result-detail", { lng: locale, ns: "features", name, detail });

	return resultName.length > MAXIMUM_AUTOCOMPLETE_NAME_LIMIT
		? `${resultName.slice(0, MAXIMUM_AUTOCOMPLETE_NAME_LIMIT - 3)}...`
		: resultName;
}

export async function searchAutocomplete(
	interaction: APIApplicationCommandAutocompleteInteraction,
	option: APIApplicationCommandInteractionDataStringOption,
) {
	const { locale } = interaction;

	await client.api.interactions.createAutocompleteResponse(interaction.id, interaction.token, {
		choices: catalogueSearch(
			searchEntries(locale),
			option.value,
			MAXIMUM_AUTOCOMPLETE_CHOICES_LIMIT,
		).map((entry) => {
			const resultName = searchResultName(entry, locale);
			return { name: resultName, value: resultName };
		}),
	});
}

export async function viewSearch(
	interaction: APIChatInputApplicationCommandInteraction,
	value: string,
) {
	const { locale } = interaction;
	const entries = searchEntries(locale);

	const target = entries.find((entry) => searchResultName(entry, locale) === value)?.target;

	if (!target) {
		await client.api.interactions.reply(interaction.id, interaction.token, {
			content: t("catalogue.search-no-results", { lng: locale, ns: "features" }),
			flags: MessageFlags.Ephemeral,
		});

		return;
	}

	if (target.type === CatalogueSearchType.Season) {
		await viewSeason(interaction, target.season.id);
		return;
	}

	if (target.type === CatalogueSearchType.Collection) {
		switch (target.collection) {
			case CatalogueCollection.StarterPacks:
				await viewStarterPacks(interaction);
				return;
			case CatalogueCollection.SecretArea:
				await viewSecretArea(interaction);
				return;
			case CatalogueCollection.ClothingShop:
				await viewClothingShop(interaction);
				return;
			case CatalogueCollection.NestingWorkshop:
				await viewNestingWorkshop(interaction);
				return;
			case CatalogueCollection.Loyalty:
				await viewLoyalty(interaction);
				return;
		}
	}

	const catalogue = await fetchCatalogue(interactionInvoker(interaction).id);

	const options = {
		data: catalogue?.data,
		showEverythingButton: shouldShowCatalogueEverythingButton(catalogue),
	};

	if (target.type === CatalogueSearchType.Event) {
		await viewEvent(interaction, target.event, options);
	} else {
		await viewSpirit(interaction, target.spirit, options);
	}
}

export async function viewSettings(interaction: APIMessageComponentButtonInteraction) {
	const { locale } = interaction;
	const current = t("settings.name", { lng: locale, ns: "features" });

	const catalogue = await database
		.selectFrom("catalogue")
		.select("show_everything_button")
		.where("user_id", "=", interactionInvoker(interaction).id)
		.executeTakeFirst();

	const showEverythingButton = shouldShowCatalogueEverythingButton(catalogue);
	const everythingSetting: APIButtonComponentWithCustomId = {
		type: ComponentType.Button,
		style: showEverythingButton ? ButtonStyle.Danger : ButtonStyle.Success,
		custom_id: `${CustomId.CatalogueSettingsEverything}§${Number(showEverythingButton)}`,
		emoji: showEverythingButton ? MISCELLANEOUS_EMOJIS.EyeOff : MISCELLANEOUS_EMOJIS.Eye,
		label: showEverythingButton
			? t("catalogue.settings-button-label-disable", { lng: locale, ns: "features" })
			: t("catalogue.settings-button-label-enable", { lng: locale, ns: "features" }),
	};

	await client.api.interactions.updateMessage(interaction.id, interaction.token, {
		components: [
			{
				type: ComponentType.Container,
				components: [
					{
						type: ComponentType.TextDisplay,
						content: `## ${current}\n\n${breadcrumb(locale, current)}`,
					},
					{
						type: ComponentType.Separator,
						divider: true,
						spacing: SeparatorSpacingSize.Small,
					},
					{
						type: ComponentType.Section,
						accessory: everythingSetting,
						components: [
							{
								type: ComponentType.TextDisplay,
								content: t("catalogue.settings-everything", { lng: locale, ns: "features" }),
							},
						],
					},
				],
			},
			traversalContainer({ locale, navigationBackCustomId: CustomId.CatalogueViewStart }),
		],
	});
}

export async function viewWingBuffs(
	interaction: APIMessageComponentButtonInteraction,
	requestedFilter = "all",
	requestedPage = 1,
	returningSpiritId?: string,
) {
	const { locale } = interaction;
	const catalogue = await fetchCatalogue(interactionInvoker(interaction).id);
	const date = skyNow();
	const { counts, filter, owned, total, sections } = catalogueWingBuffs(catalogue?.data, {
		date,
		filter: requestedFilter,
	});
	const translate = getFixedT(locale, "features");
	const pages: (typeof sections)[number]["groups"][] = [];

	for (const { groups } of sections) {
		for (let index = 0; index < groups.length; index += WING_BUFF_GROUPS_PER_PAGE) {
			pages.push(groups.slice(index, index + WING_BUFF_GROUPS_PER_PAGE));
		}
	}

	const spiritId = Number(returningSpiritId);
	const returnTo = isSpiritId(spiritId)
		? catalogueWingBuffNavigation(spiritId, filter, catalogue?.data, date).returnTo
		: undefined;
	const returnGroup = returnTo
		? pages.flat().find((group) => group.spirits.some(({ id }) => id === returnTo.id))
		: undefined;
	const page = returnGroup
		? pages.findIndex((groups) => groups.includes(returnGroup)) + 1
		: Math.max(1, Math.min(requestedPage, pages.length));
	const groups = pages[page - 1] ?? [];
	const website = new URL("me/catalogue?view=wing-buffs", WEBSITE_URL);

	if (filter !== "all") {
		website.searchParams.set("filter", filter);
	}

	const current = t("wing-buffs", { lng: locale, ns: "general" });
	const title = translate("catalogue.wing-buff-progress", { owned, total });
	const components: APIComponentInContainer[] = [
		{
			type: ComponentType.TextDisplay,
			content: `## ${formatEmoji(MISCELLANEOUS_EMOJIS.WingBuff)} [${title}](${website.href})\n\n${breadcrumb(locale, current)}`,
		},
		{
			type: ComponentType.Separator,
			divider: true,
			spacing: SeparatorSpacingSize.Small,
		},
		{
			type: ComponentType.TextDisplay,
			content: sections
				.map((section) => `**${translate(section.title)}** ${section.owned}/${section.total}`)
				.join("\n"),
		},
		{
			type: ComponentType.ActionRow,
			components: CATALOGUE_WING_BUFF_FILTERS.map((value) => ({
				type: ComponentType.Button,
				custom_id: `${CustomId.CatalogueViewWingBuffs}§${value}`,
				disabled: filter === value,
				label: translate(`catalogue.wing-buff-filter-${value}`, { number: `(${counts[value]})` }),
				style: filter === value ? ButtonStyle.Primary : ButtonStyle.Secondary,
			})),
		},
	];

	if (groups.length > 0) {
		components.push({
			type: ComponentType.Collapsible,
			items: groups.map((group, index): APICollapsibleItem => {
				const origin = t(group.name, { lng: locale, ns: "general" });
				const lines: string[] = [];
				const options: APISelectMenuOption[] = [];

				for (const { id, buffs } of group.spirits) {
					const name = t(`spirits.${id}`, { lng: locale, ns: "general" });
					const status = buffs.map((buff) =>
						formatEmoji(buff.owned ? MISCELLANEOUS_EMOJIS.Yes : MISCELLANEOUS_EMOJIS.No),
					);

					lines.push(`${status.join(" ")} ${name}`);
					options.push({ label: name, value: String(id) });
				}

				return {
					label: `${origin} (${group.owned}/${group.total})`,
					expanded: groups.length === 1 || group === returnGroup,
					components: [
						{ type: ComponentType.TextDisplay, content: lines.join("\n") },
						{
							type: ComponentType.ActionRow,
							components: [
								{
									type: ComponentType.StringSelect,
									custom_id: `${CustomId.CatalogueViewSpirit}§${index}§${CustomId.CatalogueViewWingBuffs}§${filter}§${page}`,
									placeholder: translate("catalogue.wing-buff-view-tree"),
									options,
								},
							],
						},
					],
				};
			}),
		});
	} else {
		components.push({
			type: ComponentType.TextDisplay,
			content: translate(
				filter === "owned" ? "catalogue.wing-buff-none-owned" : "catalogue.wing-buff-none-missing",
			),
		});
	}

	if (pages.length > 1) {
		components.push({
			type: ComponentType.TextDisplay,
			content: `-# ${t("page", { lng: locale, ns: "general" })} ${page}/${pages.length}`,
		});
		components.push({
			type: ComponentType.ActionRow,
			components: [
				{
					type: ComponentType.Button,
					custom_id: `${CustomId.CatalogueViewWingBuffs}§${filter}§${page - 1}`,
					disabled: page === 1,
					emoji: MISCELLANEOUS_EMOJIS.ChevronLeft,
					label: t("navigation-back", { lng: locale, ns: "general" }),
					style: ButtonStyle.Secondary,
				},
				{
					type: ComponentType.Button,
					custom_id: `${CustomId.CatalogueViewWingBuffs}§${filter}§${page + 1}`,
					disabled: page === pages.length,
					emoji: MISCELLANEOUS_EMOJIS.ChevronRight,
					label: t("navigation-next", { lng: locale, ns: "general" }),
					style: ButtonStyle.Secondary,
				},
			],
		});
	}

	components.push({ type: ComponentType.ActionRow, components: [backToStartButton(locale)] });

	await client.api.interactions.updateMessage(interaction.id, interaction.token, {
		components: [{ type: ComponentType.Container, components }],
	});
}

function markdownTable(header: readonly string[], rows: readonly (readonly string[])[]) {
	const widths = header.map((cell, index) =>
		Math.max(3, cell.length, ...rows.map((row) => row[index]!.length)),
	);

	const renderRow = (row: readonly string[]) =>
		`| ${row.map((cell, index) => cell.padEnd(widths[index]!)).join(" | ")} |`;

	return [
		renderRow(header),
		`| ${widths.map((width) => "-".repeat(width)).join(" | ")} |`,
		...rows.map((row) => renderRow(row)),
	].join("\n");
}

export async function viewTotalSpent(interaction: APIMessageComponentButtonInteraction) {
	const { locale } = interaction;
	const catalogue = await fetchCatalogue(interactionInvoker(interaction).id);
	const spentCosts = sumCosts(partitionItemCosts(catalogueItems(), catalogue?.data).obtained);
	const standardEntries: CostEntry[] = [];
	const seasonalCandleEntries: CostEntry[] = [];
	const seasonalHeartEntries: CostEntry[] = [];
	const eventTicketEntries: CostEntry[] = [];

	for (const entry of spentCosts) {
		switch (entry.type) {
			case "seasonalCandles":
				seasonalCandleEntries.push(entry);
				break;
			case "seasonalHearts":
				seasonalHeartEntries.push(entry);
				break;
			case "eventTickets":
				eventTicketEntries.push(entry);
				break;
			default:
				standardEntries.push(entry);
		}
	}

	const totalSpentLines = [
		standardEntries,
		seasonalCandleEntries,
		seasonalHeartEntries,
		eventTicketEntries,
	]
		.map((entries) => resolveCostToString(entries, { emojis: EMOJIS, locale }).join(""))
		.filter((line) => line.length > 0);

	const content = `### ${t("catalogue.total-spent", { lng: locale, ns: "features" })}\n\n${
		totalSpentLines.length > 0
			? `${totalSpentLines.join("\n")}\n-# ${t("catalogue.total-spent-subtext", { lng: locale, ns: "features" })}`
			: t("catalogue.main-total-spent-nothing", { lng: locale, ns: "features" })
	}`;

	if (content.length <= MAXIMUM_TEXT_DISPLAY_LENGTH) {
		await client.api.interactions.reply(interaction.id, interaction.token, {
			components: [{ type: ComponentType.TextDisplay, content }],
			flags: MessageFlags.Ephemeral | MessageFlags.IsComponentsV2,
		});

		return;
	}

	let money = 0;
	let candles = 0;
	let hearts = 0;
	let ascendedCandles = 0;
	let loyalty = 0;
	const seasons = new Map<SeasonIds, { seasonalCandles: number; seasonalHearts: number }>();
	const events: [EventIds, number][] = [];

	for (const entry of spentCosts) {
		switch (entry.type) {
			case "money":
				money = entry.amount;
				break;
			case "candles":
				candles = entry.amount;
				break;
			case "hearts":
				hearts = entry.amount;
				break;
			case "ascendedCandles":
				ascendedCandles = entry.amount;
				break;
			case "loyalty":
				loyalty = entry.amount;
				break;
			case "seasonalCandles":
			case "seasonalHearts": {
				const season = seasons.get(entry.seasonId) ?? { seasonalCandles: 0, seasonalHearts: 0 };
				season[entry.type] = entry.amount;
				seasons.set(entry.seasonId, season);
				break;
			}
			case "eventTickets":
				events.push([entry.eventId, entry.amount]);
				break;
		}
	}

	const standardCurrencyTable = markdownTable(
		[t("currency", { lng: locale, ns: "general" }), t("cost", { lng: locale, ns: "general" })],
		[
			[
				t("money", { lng: locale, ns: "general" }),
				`$${money.toLocaleString(locale, { minimumFractionDigits: 2 })}`,
			],
			[t("candles", { lng: locale, ns: "general" }), candles.toLocaleString(locale)],
			[t("hearts", { lng: locale, ns: "general" }), hearts.toLocaleString(locale)],
			[
				t("ascended-candles", { lng: locale, ns: "general" }),
				ascendedCandles.toLocaleString(locale),
			],
			[t("loyalty-points", { lng: locale, ns: "general" }), loyalty.toLocaleString(locale)],
		],
	);

	const seasonalCurrencyTable = markdownTable(
		[
			t("season", { lng: locale, ns: "general" }),
			t("seasonal-candles", { lng: locale, ns: "general" }),
			t("seasonal-hearts", { lng: locale, ns: "general" }),
		],
		[...seasons]
			.sort(([a], [b]) => a - b)
			.map(([seasonId, season]) => [
				t(`seasons.${seasonId}`, { lng: locale, ns: "general" }),
				season.seasonalCandles.toLocaleString(locale),
				season.seasonalHearts.toLocaleString(locale),
			]),
	);

	const eventsTable = markdownTable(
		[
			t("event", { lng: locale, ns: "general" }),
			t("event-tickets", { lng: locale, ns: "general" }),
		],
		events.map(([eventId, eventTickets]) => {
			const event = skyEvents().get(eventId);

			return [
				event ? t(event.name, { lng: locale, ns: "general" }) : String(eventId),
				eventTickets.toLocaleString(locale),
			];
		}),
	);

	await client.api.interactions.reply(interaction.id, interaction.token, {
		files: [
			{
				data: [
					`# ${t("catalogue.total-cost", { lng: locale, ns: "features" })}`,
					"",
					t("catalogue.total-spent-file-description", { lng: locale, ns: "features" }),
					"",
					`## ${t("catalogue.total-spent-file-standard-currency", { lng: locale, ns: "features" })}`,
					"",
					standardCurrencyTable,
					"",
					`## ${t("catalogue.total-spent-file-seasonal-currency", { lng: locale, ns: "features" })}`,
					"",
					seasonalCurrencyTable,
					"",
					`## ${t("events", { lng: locale, ns: "general" })}`,
					"",
					eventsTable,
					"",
					`## ${t("note", { lng: locale, ns: "general" })}`,
					"",
					t("catalogue.total-spent-subtext", { lng: locale, ns: "features" }),
					"",
				].join("\n"),
				name: "total-spent.md",
			},
		],
		flags: MessageFlags.Ephemeral,
	});
}

interface CatalogueTraversalContainerOptions {
	locale: Locale;
	navigationBackCustomId:
		| CustomId.CatalogueViewStart
		| `${CustomId.CatalogueViewWingBuffs}§${string}§${number}§${SpiritIds}`
		| CustomId.CatalogueViewRealms
		| CustomId.CatalogueViewElders
		| `${CustomId.CatalogueViewRealm}§${RealmName}`
		| `${CustomId.CatalogueViewSeason}§${SeasonIds}`
		| `${CustomId.CatalogueViewSeasons}§${number}`
		| `${CustomId.CatalogueViewEvents}§${number}`;
	navigationBackEmoji?: APIMessageComponentEmoji | undefined;
	isInStandardSpirits?: boolean;
	isInElders?: boolean;
	isInSeasons?: boolean;
	isInEvents?: boolean;
	isInStarterPacks?: boolean;
	isInSecretArea?: boolean;
	isInClothingShop?: boolean;
	isInNestingWorkshop?: boolean;
	isInLoyalty?: boolean;
}

function traversalContainer({
	locale,
	navigationBackCustomId,
	navigationBackEmoji = MISCELLANEOUS_EMOJIS.ArrowLeft,
	isInStandardSpirits = false,
	isInElders = false,
	isInSeasons = false,
	isInEvents = false,
	isInStarterPacks = false,
	isInSecretArea = false,
	isInClothingShop = false,
	isInNestingWorkshop = false,
	isInLoyalty = false,
}: CatalogueTraversalContainerOptions): APIContainerComponent {
	const standardSpirits: APISelectMenuOption = {
		label: t("catalogue.standard-spirits", { lng: locale, ns: "features" }),
		value: CustomId.CatalogueViewRealms,
	};

	if (isInStandardSpirits) {
		standardSpirits.emoji = MISCELLANEOUS_EMOJIS.CurrentPosition;
	}

	const elders: APISelectMenuOption = {
		label: t("catalogue.elders", { lng: locale, ns: "features" }),
		value: CustomId.CatalogueViewElders,
	};

	if (isInElders) {
		elders.emoji = MISCELLANEOUS_EMOJIS.CurrentPosition;
	}

	const seasons: APISelectMenuOption = {
		label: t("season-plural", { lng: locale, ns: "general" }),
		value: CustomId.CatalogueViewSeasons,
	};

	if (isInSeasons) {
		seasons.emoji = MISCELLANEOUS_EMOJIS.CurrentPosition;
	}

	const events: APISelectMenuOption = {
		label: t("events", { lng: locale, ns: "general" }),
		value: CustomId.CatalogueViewEvents,
	};

	if (isInEvents) {
		events.emoji = MISCELLANEOUS_EMOJIS.CurrentPosition;
	}

	const starterPacks: APISelectMenuOption = {
		label: t("catalogue.starter-packs", { lng: locale, ns: "features" }),
		value: CustomId.CatalogueViewStarterPacks,
	};

	if (isInStarterPacks) {
		starterPacks.emoji = MISCELLANEOUS_EMOJIS.CurrentPosition;
	}

	const secretArea: APISelectMenuOption = {
		label: t("catalogue.secret-area", { lng: locale, ns: "features" }),
		value: CustomId.CatalogueViewSecretArea,
	};

	if (isInSecretArea) {
		secretArea.emoji = MISCELLANEOUS_EMOJIS.CurrentPosition;
	}

	const clothingShop: APISelectMenuOption = {
		label: t("catalogue.clothing-shop", { lng: locale, ns: "features" }),
		value: CustomId.CatalogueViewClothingShop,
	};

	if (isInClothingShop) {
		clothingShop.emoji = MISCELLANEOUS_EMOJIS.CurrentPosition;
	}

	const nestingWorkshop: APISelectMenuOption = {
		label: t(CatalogueCollectionToLocaleKey[CatalogueCollection.NestingWorkshop], { lng: locale }),
		value: CustomId.CatalogueViewNestingWorkshop,
	};

	if (isInNestingWorkshop) {
		nestingWorkshop.emoji = MISCELLANEOUS_EMOJIS.CurrentPosition;
	}

	const loyalty: APISelectMenuOption = {
		label: t("catalogue.loyalty", { lng: locale, ns: "features" }),
		value: CustomId.CatalogueViewLoyalty,
	};

	if (isInLoyalty) {
		loyalty.emoji = MISCELLANEOUS_EMOJIS.CurrentPosition;
	}

	return {
		type: ComponentType.Container,
		components: [
			{
				type: ComponentType.ActionRow,
				components: [
					{
						type: ComponentType.StringSelect,
						custom_id: CustomId.CatalogueTraversal,
						options: [
							standardSpirits,
							elders,
							seasons,
							events,
							starterPacks,
							secretArea,
							clothingShop,
							nestingWorkshop,
							loyalty,
						],
						max_values: 1,
						min_values: 1,
						placeholder: t("catalogue.traversal-string-select-menu-placeholder", {
							lng: locale,
							ns: "features",
						}),
					},
				],
			},
			{
				type: ComponentType.ActionRow,
				components: [
					backToStartButton(locale),
					{
						type: ComponentType.Button,
						custom_id: navigationBackCustomId,
						emoji: navigationBackEmoji,
						label: t("navigation-back", { lng: locale, ns: "general" }),
						style: ButtonStyle.Secondary,
					},
				],
			},
		],
	};
}

export async function catalogueTraversal(
	interaction: APIMessageComponentSelectMenuInteraction,
	value: string,
) {
	switch (value) {
		case CustomId.CatalogueViewRealms:
			return viewRealms(interaction);
		case CustomId.CatalogueViewElders:
			return viewElders(interaction);
		case CustomId.CatalogueViewSeasons:
			return viewSeasons(interaction, 1);
		case CustomId.CatalogueViewEvents:
			return viewEvents(interaction, 1);
		case CustomId.CatalogueViewStarterPacks:
			return viewStarterPacks(interaction);
		case CustomId.CatalogueViewSecretArea:
			return viewSecretArea(interaction);
		case CustomId.CatalogueViewClothingShop:
			return viewClothingShop(interaction);
		case CustomId.CatalogueViewNestingWorkshop:
			return viewNestingWorkshop(interaction);
		case CustomId.CatalogueViewLoyalty:
			return viewLoyalty(interaction);
		default:
			throw new Error("Unknown catalogue traversal.");
	}
}

export async function viewRealms(
	interaction: APIMessageComponentButtonInteraction | APIMessageComponentSelectMenuInteraction,
) {
	const catalogue = await fetchCatalogue(interactionInvoker(interaction).id);
	const { locale } = interaction;
	const current = t("catalogue.standard-spirits", { lng: locale, ns: "features" });

	const containerComponents: APIComponentInContainer[] = [
		{
			type: ComponentType.TextDisplay,
			content: `## ${current}\n\n${breadcrumb(locale, current)}`,
		},
		{
			type: ComponentType.Separator,
			divider: true,
			spacing: SeparatorSpacingSize.Small,
		},
	];

	for (const realm of KINGDOM.realms.values()) {
		if (realm.spirits.size === 0) {
			continue;
		}

		let content = `### ${t(`realms.${realm.name}`, { lng: locale, ns: "general" })}`;
		const items = catalogueSpiritItems(realm.spirits.values());
		const percentage = cataloguePercentage(catalogueProgress(items, catalogue?.data));
		content += percentage === null ? "" : ` (${percentage}%)`;
		const remainingCurrencyResult = resolveCostToString(
			sumCosts(partitionItemCosts(items, catalogue?.data).remaining, {
				includeSeasonalCurrency: false,
			}),
			{ emojis: EMOJIS, locale },
		);
		content += `\n\n${remainingCurrencyResult.length > 0 ? remainingCurrencyResult.join("") : formatEmoji(MISCELLANEOUS_EMOJIS.Yes)}`;

		containerComponents.push({
			type: ComponentType.Section,
			accessory: {
				type: ComponentType.Button,
				style: ButtonStyle.Primary,
				custom_id: `${CustomId.CatalogueViewRealm}§${realm.name}`,
				label: t("view", { lng: locale, ns: "general" }),
			},
			components: [{ type: ComponentType.TextDisplay, content }],
		});
	}

	containerComponents.push({
		type: ComponentType.TextDisplay,
		content: `-# ${t("catalogue.realms-percentage-note", { lng: locale, ns: "features" })}`,
	});

	await client.api.interactions.updateMessage(interaction.id, interaction.token, {
		components: [
			{
				type: ComponentType.Container,
				components: containerComponents,
			},
			traversalContainer({
				locale,
				navigationBackCustomId: CustomId.CatalogueViewStart,
				isInStandardSpirits: true,
			}),
		],
	});
}

export async function viewRealm(
	interaction: APIMessageComponentButtonInteraction | APIMessageComponentSelectMenuInteraction,
	realm: RealmName,
) {
	const catalogue = await fetchCatalogue(interactionInvoker(interaction).id);
	const { locale } = interaction;
	const spirits = KINGDOM.realms.get(realm)!.spirits;
	const current = t(`realms.${realm}`, { lng: locale, ns: "general" });
	const title = `## ${current}\n\n${breadcrumb(locale, current, [
		t("catalogue.standard-spirits", { lng: locale, ns: "features" }),
	])}`;

	const percentageNote = `-# ${t("catalogue.realms-percentage-note", { lng: locale, ns: "features" })}`;

	const containerComponents: APIComponentInContainer[] = [
		{
			type: ComponentType.TextDisplay,
			content: title,
		},
		{
			type: ComponentType.Separator,
			divider: true,
			spacing: SeparatorSpacingSize.Small,
		},
	];

	const { remainingCurrency, offerProgress, hasEverything } = offerData({
		data: catalogue?.data,
		spirits: spirits.values(),
		locale,
		limit: MAXIMUM_TEXT_DISPLAY_LENGTH - title.length - percentageNote.length,
		includePercentage: true,
		includeTotalRemainingCurrency: true,
		includeTitles: true,
	});

	if (remainingCurrency) {
		containerComponents.push({ type: ComponentType.TextDisplay, content: remainingCurrency });
	}

	for (const [id, text] of offerProgress.spirits) {
		containerComponents.push({
			type: ComponentType.Section,
			accessory: {
				type: ComponentType.Button,
				style: ButtonStyle.Primary,
				custom_id: `${CustomId.CatalogueViewSpirit}§${id}`,
				label: t("view", { lng: locale, ns: "general" }),
			},
			components: [{ type: ComponentType.TextDisplay, content: text }],
		});
	}

	containerComponents.push({
		type: ComponentType.TextDisplay,
		content: percentageNote,
	});

	if (shouldShowCatalogueEverythingButton(catalogue)) {
		containerComponents.push({
			type: ComponentType.ActionRow,
			components: [
				{
					type: ComponentType.Button,
					custom_id: `${CustomId.CatalogueRealmEverything}§${realm}`,
					disabled: hasEverything,
					emoji: MISCELLANEOUS_EMOJIS.ConstellationFlag,
					label: t("catalogue.i-have-everything-button-label", { lng: locale, ns: "features" }),
					style: ButtonStyle.Success,
				},
			],
		});
	}

	await client.api.interactions.updateMessage(interaction.id, interaction.token, {
		components: [
			{
				type: ComponentType.Container,
				components: containerComponents,
			},
			traversalContainer({
				locale,
				navigationBackCustomId: CustomId.CatalogueViewRealms,
				isInStandardSpirits: true,
			}),
		],
	});
}

export async function viewElders(
	interaction: APIMessageComponentButtonInteraction | APIMessageComponentSelectMenuInteraction,
) {
	const catalogue = await fetchCatalogue(interactionInvoker(interaction).id);
	const { locale } = interaction;
	const current = t("catalogue.elders", { lng: locale, ns: "features" });
	const title = `## ${current}\n\n${breadcrumb(locale, current)}`;

	const containerComponents: APIComponentInContainer[] = [
		{
			type: ComponentType.TextDisplay,
			content: title,
		},
		{
			type: ComponentType.Separator,
			divider: true,
			spacing: SeparatorSpacingSize.Small,
		},
	];

	const { remainingCurrency, offerProgress, hasEverything } = offerData({
		data: catalogue?.data,
		spirits: KINGDOM.elderSpirits.values(),
		locale,
		limit: MAXIMUM_TEXT_DISPLAY_LENGTH - title.length,
		includePercentage: true,
		includeTotalRemainingCurrency: true,
		includeTitles: true,
	});

	if (remainingCurrency) {
		containerComponents.push({ type: ComponentType.TextDisplay, content: remainingCurrency });
	}

	for (const [id, text] of offerProgress.spirits) {
		containerComponents.push({
			type: ComponentType.Section,
			accessory: {
				type: ComponentType.Button,
				style: ButtonStyle.Primary,
				custom_id: `${CustomId.CatalogueViewSpirit}§${id}`,
				label: t("view", { lng: locale, ns: "general" }),
			},
			components: [{ type: ComponentType.TextDisplay, content: text }],
		});
	}

	if (shouldShowCatalogueEverythingButton(catalogue)) {
		containerComponents.push({
			type: ComponentType.ActionRow,
			components: [
				{
					type: ComponentType.Button,
					custom_id: CustomId.CatalogueEldersEverything,
					disabled: hasEverything,
					emoji: MISCELLANEOUS_EMOJIS.ConstellationFlag,
					label: t("catalogue.i-have-everything-button-label", { lng: locale, ns: "features" }),
					style: ButtonStyle.Success,
				},
			],
		});
	}

	await client.api.interactions.updateMessage(interaction.id, interaction.token, {
		components: [
			{
				type: ComponentType.Container,
				components: containerComponents,
			},
			traversalContainer({
				locale,
				navigationBackCustomId: CustomId.CatalogueViewStart,
				isInElders: true,
			}),
		],
	});
}

export async function viewSeasons(
	interaction: APIMessageComponentButtonInteraction | APIMessageComponentSelectMenuInteraction,
	page: number,
) {
	const catalogue = await fetchCatalogue(interactionInvoker(interaction).id);
	const { locale } = interaction;
	const currentSeason = skyCurrentSeason(skyNow());
	const containerComponents: APIComponentInContainer[] = [];
	const current = t("season-plural", { lng: locale, ns: "general" });
	const title = `## ${current}\n\n${breadcrumb(locale, current)}`;

	if (currentSeason) {
		const accessory: APIButtonComponentWithCustomId = {
			type: ComponentType.Button,
			// The § at the end is to prevent the API throwing a duplicate custom id error.
			custom_id: `${CustomId.CatalogueViewSeason}§${currentSeason.id}§`,
			style: ButtonStyle.Primary,
		};

		const seasonEmoji = SeasonIdToSeasonalEmoji[currentSeason.id];

		if (seasonEmoji) {
			accessory.emoji = seasonEmoji;
		}

		containerComponents.push({
			type: ComponentType.Section,
			accessory,
			components: [{ type: ComponentType.TextDisplay, content: title }],
		});
	} else {
		containerComponents.push({ type: ComponentType.TextDisplay, content: title });
	}

	const seasons = [...skySeasons().values()].reverse();
	const offset = (page - 1) * CATALOGUE_MAXIMUM_SEASONS_DISPLAY_LIMIT;
	const maximumPage = Math.ceil(seasons.length / CATALOGUE_MAXIMUM_SEASONS_DISPLAY_LIMIT);

	containerComponents.push(
		{
			type: ComponentType.Separator,
			divider: true,
			spacing: SeparatorSpacingSize.Small,
		},
		{
			type: ComponentType.TextDisplay,
			content: t("catalogue.seasons-description", { lng: locale, ns: "features" }),
		},
	);

	for (const season of seasons.slice(offset, offset + CATALOGUE_MAXIMUM_SEASONS_DISPLAY_LIMIT)) {
		const seasonalProgress = cataloguePercentage(
			catalogueProgress(catalogueSeasonItems([season]), catalogue?.data),
		);

		const progress =
			seasonalProgress === null
				? t("catalogue.main-no-progress", { lng: locale, ns: "features" })
				: t("catalogue.main-progress", { lng: locale, ns: "features", number: seasonalProgress });

		const accessory: APIButtonComponentWithCustomId = {
			type: ComponentType.Button,
			style: ButtonStyle.Secondary,
			custom_id: `${CustomId.CatalogueViewSeason}§${season.id}`,
			label: t("view", { lng: locale, ns: "general" }),
		};

		const seasonEmoji = SeasonIdToSeasonalEmoji[season.id];

		if (seasonEmoji) {
			accessory.emoji = seasonEmoji;
		}

		containerComponents.push({
			type: ComponentType.Section,
			accessory,
			components: [
				{
					type: ComponentType.TextDisplay,
					content: `### ${t(`seasons.${season.id}`, { lng: locale, ns: "general" })}\n\n${progress}`,
				},
			],
		});
	}

	containerComponents.push({
		type: ComponentType.ActionRow,
		components: [
			{
				type: ComponentType.Button,
				custom_id: `${CustomId.CatalogueViewSeasons}§${page === 1 ? maximumPage : page - 1}`,
				emoji: MISCELLANEOUS_EMOJIS.ChevronLeft,
				label: t("catalogue.seasons-previous-seasons", { lng: locale, ns: "features" }),
				style: ButtonStyle.Secondary,
			},
			{
				type: ComponentType.Button,
				custom_id: `${CustomId.CatalogueViewSeasons}§${page === maximumPage ? 1 : page + 1}`,
				emoji: MISCELLANEOUS_EMOJIS.ChevronRight,
				label: t("catalogue.seasons-next-seasons", { lng: locale, ns: "features" }),
				style: ButtonStyle.Secondary,
			},
		],
	});

	await client.api.interactions.updateMessage(interaction.id, interaction.token, {
		components: [
			{
				type: ComponentType.Container,
				components: containerComponents,
			},
			traversalContainer({
				locale,
				navigationBackCustomId: CustomId.CatalogueViewStart,
				isInSeasons: true,
			}),
		],
	});
}

export async function viewSeason(
	interaction:
		| APIChatInputApplicationCommandInteraction
		| APIMessageComponentButtonInteraction
		| APIMessageComponentSelectMenuInteraction,
	seasonId: SeasonIds,
) {
	const catalogue = await fetchCatalogue(interactionInvoker(interaction).id);
	const { locale } = interaction;
	const seasons = [...skySeasons().values()];
	const index = seasons.findIndex((skySeason) => skySeason.id === seasonId);
	const season = seasons[index];

	if (!season) {
		throw new Error("Failed to view a season.");
	}

	const seasonName = t(`seasons.${season.id}`, { lng: locale, ns: "general" });
	const heading = `[${seasonName}](${t(`season-wiki.${season.id}`, { lng: locale, ns: "general" })})`;
	const title = `## ${heading}\n\n${breadcrumb(locale, seasonName, [
		t("season-plural", { lng: locale, ns: "general" }),
	])}\n\n${t("time-range", {
		lng: locale,
		ns: "general",
		start: `<t:${epochSeconds(season.start)}:s>`,
		end: `<t:${epochSeconds(season.end)}:s>`,
	})}`;

	const seasonEmoji = SeasonIdToSeasonalEmoji[season.id];

	const containerComponents: APIComponentInContainer[] = [
		seasonEmoji
			? {
					type: ComponentType.Section,
					accessory: {
						type: ComponentType.Thumbnail,
						media: { url: formatEmojiURL(seasonEmoji.id) },
					},
					components: [{ type: ComponentType.TextDisplay, content: title }],
				}
			: { type: ComponentType.TextDisplay, content: title },
		{
			type: ComponentType.Separator,
			divider: true,
			spacing: SeparatorSpacingSize.Small,
		},
	];

	const { hasEverything, remainingCurrency, offerProgress, itemsOfferProgress } = offerData({
		data: catalogue?.data,
		spirits: season.spiritsWithGuide.values(),
		items: season.items,
		locale,
		limit: MAXIMUM_TEXT_DISPLAY_LENGTH - title.length,
		includePercentage: true,
		includeTotalRemainingCurrency: true,
		includeTitles: true,
	});

	if (remainingCurrency) {
		containerComponents.push({ type: ComponentType.TextDisplay, content: remainingCurrency });
	}

	for (const [id, text] of offerProgress.spirits) {
		containerComponents.push({
			type: ComponentType.Section,
			accessory: {
				type: ComponentType.Button,
				style: ButtonStyle.Primary,
				custom_id: `${CustomId.CatalogueViewSpirit}§${id}`,
				label: t("view", { lng: locale, ns: "general" }),
			},
			components: [{ type: ComponentType.TextDisplay, content: text }],
		});
	}

	if (itemsOfferProgress) {
		containerComponents.push({ type: ComponentType.TextDisplay, content: itemsOfferProgress });
	}

	if (season.items.length > 0) {
		const itemsOptions = season.items.map((item) =>
			itemToSelectMenuOption(item, catalogue?.data, locale),
		);

		containerComponents.push({
			type: ComponentType.ActionRow,
			components: [
				{
					type: ComponentType.StringSelect,
					custom_id: `${CustomId.CatalogueSetSeasonItems}§${season.id}`,
					max_values: itemsOptions.length,
					min_values: 0,
					options: itemsOptions,
					placeholder: t("catalogue.season-set-items-string-select-menu-placeholder", {
						lng: locale,
						ns: "features",
					}),
				},
			],
		});
	}

	const before = seasons[index - 1];
	const after = seasons[index + 1];

	const previousSeasonButton: APIButtonComponentWithCustomId = {
		type: ComponentType.Button,
		custom_id: `${CustomId.CatalogueViewSeason}§${before?.id}`,
		disabled: !before,
		label: t("catalogue.season-previous-season", { lng: locale, ns: "features" }),
		style: ButtonStyle.Secondary,
	};

	const nextSeasonButton: APIButtonComponentWithCustomId = {
		type: ComponentType.Button,
		custom_id: `${CustomId.CatalogueViewSeason}§${after?.id}`,
		disabled: !after,
		label: t("catalogue.season-next-season", { lng: locale, ns: "features" }),
		style: ButtonStyle.Secondary,
	};

	if (before) {
		const beforeSeasonEmoji = SeasonIdToSeasonalEmoji[before.id];

		if (beforeSeasonEmoji) {
			previousSeasonButton.emoji = beforeSeasonEmoji;
		}
	} else {
		previousSeasonButton.emoji = MISCELLANEOUS_EMOJIS.No;
	}

	if (after) {
		const afterSeasonEmoji = SeasonIdToSeasonalEmoji[after.id];

		if (afterSeasonEmoji) {
			nextSeasonButton.emoji = afterSeasonEmoji;
		}
	} else {
		nextSeasonButton.emoji = MISCELLANEOUS_EMOJIS.No;
	}

	const actionRowComponents: APIComponentInMessageActionRow[] = [
		previousSeasonButton,
		nextSeasonButton,
	];

	if (shouldShowCatalogueEverythingButton(catalogue)) {
		actionRowComponents.push({
			type: ComponentType.Button,
			custom_id: `${CustomId.CatalogueSeasonEverything}§${season.id}`,
			disabled: hasEverything,
			emoji: MISCELLANEOUS_EMOJIS.ConstellationFlag,
			label: t("catalogue.i-have-everything-button-label", { lng: locale, ns: "features" }),
			style: ButtonStyle.Success,
		});
	}

	containerComponents.push({
		type: ComponentType.ActionRow,
		components: actionRowComponents,
	});

	const response = {
		components: [
			{
				type: ComponentType.Container,
				components: containerComponents,
			},
			traversalContainer({
				locale,
				navigationBackCustomId: `${CustomId.CatalogueViewSeasons}§${Math.ceil((seasons.length - index) / CATALOGUE_MAXIMUM_SEASONS_DISPLAY_LIMIT)}`,
				isInSeasons: true,
			}),
		],
		flags: MessageFlags.Ephemeral | MessageFlags.IsComponentsV2,
	} satisfies APIInteractionResponseCallbackData;

	if (isChatInputCommand(interaction)) {
		await client.api.interactions.reply(interaction.id, interaction.token, response);
	} else {
		await client.api.interactions.updateMessage(interaction.id, interaction.token, response);
	}
}

export async function viewEvents(
	interaction: APIMessageComponentButtonInteraction | APIMessageComponentSelectMenuInteraction,
	page: number,
) {
	const catalogue = await fetchCatalogue(interactionInvoker(interaction).id);
	const { locale } = interaction;
	const current = t("events", { lng: locale, ns: "general" });
	const title = `## ${current}\n\n${breadcrumb(locale, current)}`;

	const containerComponents: APIComponentInContainer[] = [
		{
			type: ComponentType.TextDisplay,
			content: title,
		},
		{
			type: ComponentType.Separator,
			divider: true,
			spacing: SeparatorSpacingSize.Small,
		},
	];

	const events = [...skyEvents().values()].reverse();
	const offset = (page - 1) * CATALOGUE_MAXIMUM_EVENTS_DISPLAY_LIMIT;
	const maximumPage = Math.ceil(events.length / CATALOGUE_MAXIMUM_EVENTS_DISPLAY_LIMIT);
	const eventsFiltered = events.slice(offset, offset + CATALOGUE_MAXIMUM_EVENTS_DISPLAY_LIMIT);

	const { offerProgress } = offerData({
		data: catalogue?.data,
		events: eventsFiltered,
		locale,
		limit: MAXIMUM_TEXT_DISPLAY_LENGTH - title.length,
		includePercentage: true,
		includeTitles: true,
	});

	for (const [id, text] of offerProgress.events) {
		const accessory: APIButtonComponentWithCustomId = {
			type: ComponentType.Button,
			style: ButtonStyle.Secondary,
			custom_id: `${CustomId.CatalogueViewEvent}§${id}`,
			label: t("view", { lng: locale, ns: "general" }),
		};

		const eventEmoji = EventIdToEventTicketEmoji[id];

		if (eventEmoji) {
			accessory.emoji = eventEmoji;
		}

		containerComponents.push({
			type: ComponentType.Section,
			accessory,
			components: [
				{
					type: ComponentType.TextDisplay,
					content: text,
				},
			],
		});
	}

	containerComponents.push({
		type: ComponentType.ActionRow,
		components: [
			{
				type: ComponentType.Button,
				custom_id: `${CustomId.CatalogueViewEvents}§${page === 1 ? maximumPage : page - 1}`,
				emoji: MISCELLANEOUS_EMOJIS.ChevronLeft,
				label: t("catalogue.events-previous-events", { lng: locale, ns: "features" }),
				style: ButtonStyle.Secondary,
			},
			{
				type: ComponentType.Button,
				custom_id: `${CustomId.CatalogueViewEvents}§${page === maximumPage ? 1 : page + 1}`,
				emoji: MISCELLANEOUS_EMOJIS.ChevronRight,
				label: t("catalogue.events-next-events", { lng: locale, ns: "features" }),
				style: ButtonStyle.Secondary,
			},
		],
	});

	await client.api.interactions.updateMessage(interaction.id, interaction.token, {
		components: [
			{
				type: ComponentType.Container,
				components: containerComponents,
			},
			traversalContainer({
				locale,
				navigationBackCustomId: CustomId.CatalogueViewStart,
				isInEvents: true,
			}),
		],
	});
}

export async function viewReturningSpirits(interaction: APIMessageComponentButtonInteraction) {
	const { locale } = interaction;
	const now = skyNow();
	const spirits = resolveReturningSpirits(now);

	if (!spirits) {
		await viewStart(interaction);
		return;
	}

	const catalogue = await fetchCatalogue(interactionInvoker(interaction).id);
	const current = t("returning-spirits", { lng: locale, ns: "general" });

	const timeRanges = returningSpiritsSchedule(now)
		.filter(({ active }) => active)
		.map((visit) =>
			t("time-range", {
				lng: locale,
				ns: "general",
				start: `<t:${epochSeconds(visit.start)}:s>`,
				end: `<t:${epochSeconds(visit.end)}:s>`,
			}),
		)
		.join("\n");

	const title = `## ${current}\n\n${breadcrumb(locale, current)}\n\n${timeRanges}`;

	const containerComponents: APIComponentInContainer[] = [
		{
			type: ComponentType.TextDisplay,
			content: title,
		},
		{
			type: ComponentType.Separator,
			divider: true,
			spacing: SeparatorSpacingSize.Small,
		},
	];

	const { remainingCurrency, offerProgress } = offerData({
		data: catalogue?.data,
		spirits: spirits.values(),
		locale,
		limit: MAXIMUM_TEXT_DISPLAY_LENGTH - title.length,
		includePercentage: true,
		includeTotalRemainingCurrency: true,
		includeTitles: true,
	});

	if (remainingCurrency) {
		containerComponents.push({ type: ComponentType.TextDisplay, content: remainingCurrency });
	}

	for (const [id, text] of offerProgress.spirits) {
		containerComponents.push({
			type: ComponentType.Section,
			accessory: {
				type: ComponentType.Button,
				style: ButtonStyle.Primary,
				custom_id: `${CustomId.CatalogueViewSpirit}§${id}`,
				label: t("view", { lng: locale, ns: "general" }),
			},
			components: [{ type: ComponentType.TextDisplay, content: text }],
		});
	}

	containerComponents.push({
		type: ComponentType.ActionRow,
		components: [backToStartButton(locale)],
	});

	await client.api.interactions.updateMessage(interaction.id, interaction.token, {
		components: [
			{
				type: ComponentType.Container,
				components: containerComponents,
			},
		],
	});
}

export async function parseViewSpirit(
	interaction: APIMessageComponentButtonInteraction | APIMessageComponentSelectMenuInteraction,
) {
	const catalogue = await fetchCatalogue(interactionInvoker(interaction).id);

	const [spiritId, friendshipTreeVariant] = isButton(interaction)
		? interaction.data.custom_id.slice(interaction.data.custom_id.indexOf("§") + 1).split("§")
		: [interaction.data.values[0]!];

	const spirit = spirits().get(Number(spiritId) as SpiritIds);

	if (!spirit) {
		throw new Error(`Invalid spirit id: ${spiritId}`);
	}

	await viewSpirit(interaction, spirit, {
		data: catalogue?.data,
		showEverythingButton: shouldShowCatalogueEverythingButton(catalogue),
		seasonal: friendshipTreeVariant === "seasonal",
	});
}

interface CatalogueViewSpiritOptions {
	data: ReadonlySet<number> | undefined;
	showEverythingButton: boolean | undefined;
	seasonal?: boolean;
}

function wingBuffsOrigin(customId: string) {
	const [id, requestedFilter, page] = customId.split("§").slice(-3);
	const filter = CATALOGUE_WING_BUFF_FILTERS.find((value) => value === requestedFilter);
	return id === CustomId.CatalogueViewWingBuffs && filter && page
		? { filter, customId: `${id}§${filter}§${Number(page)}` as const }
		: null;
}

async function viewSpirit(
	interaction:
		| APIChatInputApplicationCommandInteraction
		| APIMessageComponentButtonInteraction
		| APIMessageComponentSelectMenuInteraction,
	spirit: Spirit,
	{ data, showEverythingButton, seasonal: seasonalRequested = false }: CatalogueViewSpiritOptions,
) {
	const { locale } = interaction;
	const isStandardSpirit = spirit.isStandardSpirit();
	const isElderSpirit = spirit.isElderSpirit();
	const isSeasonalSpirit = spirit.isSeasonalSpirit();
	const isGuideSpirit = spirit.isGuideSpirit();
	const hasFriendshipTreeToggle = friendshipTreeVariants(spirit).length > 1;
	const seasonal = hasFriendshipTreeToggle && seasonalRequested;
	const friendshipTreeVariant = seasonal ? "seasonal" : displayFriendshipTreeVariant(spirit);
	const friendshipTree = friendshipTreeFor(spirit, friendshipTreeVariant) ?? [];
	const friendshipTreeImageName = friendshipTreeFileName(friendshipTreeVariant);
	const wingBuffsBack = isChatInputCommand(interaction)
		? null
		: wingBuffsOrigin(interaction.data.custom_id);
	const origin = wingBuffsBack ? `§${wingBuffsBack.customId}` : "";
	const itemsScope = `spirit:${spirit.id}${seasonal ? ":seasonal" : ""}${origin}`;

	const deferred =
		friendshipTree.length > 0 &&
		!isFriendshipTreeImageCached(spirit, friendshipTreeVariant, locale);

	if (deferred) {
		if (isChatInputCommand(interaction)) {
			await client.api.interactions.defer(interaction.id, interaction.token, {
				flags: MessageFlags.Ephemeral,
			});
		} else {
			await client.api.interactions.deferMessageUpdate(interaction.id, interaction.token);
		}
	}

	const friendshipTreeImageData =
		friendshipTree.length > 0
			? await friendshipTreeImage(spirit, friendshipTreeVariant, locale).catch((error: unknown) => {
					pino.error(error, "Failed to render a friendship tree.");
					return null;
				})
			: null;

	const { hasEverything, offerProgress } = offerData({
		data,
		spirits: [spirit],
		seasonal,
		locale,
		limit: MAXIMUM_TEXT_DISPLAY_LENGTH,
		includePercentage: false,
	});

	const spiritName = t(`spirits.${spirit.id}`, { lng: locale, ns: "general" });
	let trail: readonly string[];

	if (wingBuffsBack) {
		trail = [t("wing-buffs", { lng: locale, ns: "general" })];
	} else if (isStandardSpirit) {
		trail = [
			t("catalogue.standard-spirits", { lng: locale, ns: "features" }),
			t(`realms.${spirit.realm}`, { lng: locale, ns: "general" }),
		];
	} else if (isElderSpirit) {
		trail = [t("catalogue.elders", { lng: locale, ns: "features" })];
	} else {
		trail = [
			t("season-plural", { lng: locale, ns: "general" }),
			t(`seasons.${spirit.seasonId}`, { lng: locale, ns: "general" }),
		];
	}

	const containerComponents: APIComponentInContainer[] = [
		{
			type: ComponentType.TextDisplay,
			content: `## ${spiritWikiMarkdownLink(spirit.id, { locale, t })}\n\n${breadcrumb(locale, spiritName, trail)}`,
		},
		{
			type: ComponentType.Separator,
			divider: true,
			spacing: SeparatorSpacingSize.Small,
		},
		{
			type: ComponentType.TextDisplay,
			content:
				offerProgress.spirits.first() ??
				t(`catalogue.spirit-kind-no-friendship-tree.${spirit.kind}`, {
					lng: locale,
					ns: "features",
				}),
		},
	];

	if (friendshipTreeImageData) {
		containerComponents.push({
			type: ComponentType.MediaGallery,
			items: [{ media: { url: `attachment://${friendshipTreeImageName}` } }],
		});
	}

	if (isGuideSpirit && spirit.friendshipTrees.seasonal.inProgress) {
		containerComponents.push({
			type: ComponentType.TextDisplay,
			content: `-# ${t(`catalogue.spirit-kind-not-fully-revealed.${spirit.kind}`, { lng: locale, ns: "features" })}`,
		});
	}

	if (friendshipTree.length > 0) {
		const itemSelectionOptions = friendshipTreeToItems(friendshipTree).map((item) =>
			itemToSelectMenuOption(item, data, locale),
		);

		const itemSelectionOptionsMaximumLimit = itemSelectionOptions.slice(
			0,
			CATALOGUE_MAXIMUM_OPTIONS_LIMIT,
		);

		containerComponents.push({
			type: ComponentType.ActionRow,
			components: [
				{
					type: ComponentType.StringSelect,
					custom_id: `${CustomId.CatalogueViewOffer1}§${itemsScope}`,
					max_values: itemSelectionOptionsMaximumLimit.length,
					min_values: 0,
					options: itemSelectionOptionsMaximumLimit,
					placeholder: t("catalogue.select-cosmetics-string-select-menu-placeholder", {
						lng: locale,
						ns: "features",
					}),
				},
			],
		});

		if (itemSelectionOptions.length > CATALOGUE_MAXIMUM_OPTIONS_LIMIT) {
			const itemSelectionOverflowOptionsMaximumLimit = itemSelectionOptions.slice(
				CATALOGUE_MAXIMUM_OPTIONS_LIMIT,
			);

			containerComponents.push({
				type: ComponentType.ActionRow,
				components: [
					{
						type: ComponentType.StringSelect,
						custom_id: `${CustomId.CatalogueViewOffer2}§${itemsScope}`,
						max_values: itemSelectionOverflowOptionsMaximumLimit.length,
						min_values: 0,
						options: itemSelectionOverflowOptionsMaximumLimit,
						placeholder: t("catalogue.select-cosmetics-string-select-menu-placeholder", {
							lng: locale,
							ns: "features",
						}),
					},
				],
			});
		}
	}

	const { previous: before, next: after } = wingBuffsBack
		? catalogueWingBuffNavigation(spirit.id, wingBuffsBack.filter, data)
		: KINGDOM.adjacentSpirits(spirit.id);

	// It is possible that for 1 spirit, the custom ids will be the same, leading to an error.
	// We use the nullish coalescing operator to fallback to some default values to mitigate this.
	const actionRowComponents: APIComponentInMessageActionRow[] = [
		{
			type: ComponentType.Button,
			custom_id: `${CustomId.CatalogueViewSpirit}§${before?.id ?? "before"}${origin}`,
			disabled: !before,
			emoji: MISCELLANEOUS_EMOJIS.ChevronLeft,
			label: t("catalogue.spirit-previous-spirit", { lng: locale, ns: "features" }),
			style: ButtonStyle.Secondary,
		},
		{
			type: ComponentType.Button,
			custom_id: `${CustomId.CatalogueViewSpirit}§${after?.id ?? "after"}${origin}`,
			disabled: !after,
			emoji: MISCELLANEOUS_EMOJIS.ChevronRight,
			label: t("catalogue.spirit-next-spirit", { lng: locale, ns: "features" }),
			style: ButtonStyle.Secondary,
		},
	];

	if (hasFriendshipTreeToggle) {
		actionRowComponents.push({
			type: ComponentType.Button,
			custom_id: `${CustomId.CatalogueViewSpirit}§${spirit.id}${seasonal ? "" : "§seasonal"}${origin}`,
			label: t(seasonal ? "spirits.friendship-tree-current" : "spirits.friendship-tree-seasonal", {
				lng: locale,
				ns: "features",
			}),
			style: ButtonStyle.Secondary,
		});
	}

	if (showEverythingButton && friendshipTree.length > 0) {
		actionRowComponents.push({
			type: ComponentType.Button,
			custom_id: `${CustomId.CatalogueItemsEverything}§${itemsScope}`,
			disabled: hasEverything,
			emoji: MISCELLANEOUS_EMOJIS.ConstellationFlag,
			label: t("catalogue.i-have-everything-button-label", { lng: locale, ns: "features" }),
			style: ButtonStyle.Success,
		});
	}

	containerComponents.push({ type: ComponentType.ActionRow, components: actionRowComponents });

	const response = {
		components: [
			{
				type: ComponentType.Container,
				components: containerComponents,
			},
			traversalContainer({
				locale,
				navigationBackCustomId: wingBuffsBack
					? `${wingBuffsBack.customId}§${spirit.id}`
					: isElderSpirit
						? CustomId.CatalogueViewElders
						: isStandardSpirit
							? `${CustomId.CatalogueViewRealm}§${spirit.realm}`
							: `${CustomId.CatalogueViewSeason}§${spirit.seasonId}`,
				navigationBackEmoji: wingBuffsBack
					? MISCELLANEOUS_EMOJIS.WingBuff
					: isSeasonalSpirit || isGuideSpirit
						? (SeasonIdToSeasonalEmoji[spirit.seasonId] ?? undefined)
						: undefined,
				isInElders: isElderSpirit,
				isInStandardSpirits: isStandardSpirit,
				isInSeasons: isSeasonalSpirit || isGuideSpirit,
			}),
		],
		flags: MessageFlags.Ephemeral | MessageFlags.IsComponentsV2,
	} satisfies APIInteractionResponseCallbackData;

	const files = friendshipTreeImageData
		? [{ name: friendshipTreeImageName, data: friendshipTreeImageData }]
		: [];

	const attachments = files.map(({ name }, index) => ({ id: index, filename: name }));

	if (deferred) {
		await client.api.interactions.editReply(interaction.application_id, interaction.token, {
			...response,
			attachments,
			files,
		});
	} else if (isChatInputCommand(interaction)) {
		await client.api.interactions.reply(interaction.id, interaction.token, { ...response, files });
	} else {
		await client.api.interactions.updateMessage(interaction.id, interaction.token, {
			...response,
			attachments,
			files,
		});
	}
}

export async function parseViewEvent(
	interaction: APIMessageComponentButtonInteraction | APIMessageComponentSelectMenuInteraction,
) {
	const catalogue = await fetchCatalogue(interactionInvoker(interaction).id);

	const eventId = Number(
		isButton(interaction)
			? interaction.data.custom_id.slice(interaction.data.custom_id.indexOf("§") + 1)
			: interaction.data.values[0],
	);

	const event = skyEvents().get(eventId as EventIds);

	if (!event) {
		throw new Error("Could not parse an event for the catalogue.");
	}

	await viewEvent(interaction, event, {
		data: catalogue?.data,
		showEverythingButton: shouldShowCatalogueEverythingButton(catalogue),
	});
}

interface CatalogueViewEventOptions {
	data: ReadonlySet<number> | undefined;
	showEverythingButton: boolean | undefined;
}

async function viewEvent(
	interaction:
		| APIChatInputApplicationCommandInteraction
		| APIMessageComponentButtonInteraction
		| APIMessageComponentSelectMenuInteraction,
	event: Event,
	{ data, showEverythingButton }: CatalogueViewEventOptions,
) {
	const { locale } = interaction;
	const { id, offer, offerInfographicURL } = event;

	const eventName = t(event.name, { lng: locale, ns: "general" });
	const heading = `[${eventName}](${t(`event-wiki.${id}`, { lng: locale, ns: "general" })})`;
	const title = `## ${heading}\n\n${breadcrumb(locale, eventName, [
		t("events", { lng: locale, ns: "general" }),
	])}\n\n${eventTimeRangeLines(event, locale).join("\n")}`;

	const eventTicketEmoji = EventIdToEventTicketEmoji[event.id];

	const containerComponents: APIComponentInContainer[] = [
		eventTicketEmoji
			? {
					type: ComponentType.Section,
					accessory: {
						type: ComponentType.Thumbnail,
						media: { url: formatEmojiURL(eventTicketEmoji.id) },
					},
					components: [{ type: ComponentType.TextDisplay, content: title }],
				}
			: { type: ComponentType.TextDisplay, content: title },
		{
			type: ComponentType.Separator,
			divider: true,
			spacing: SeparatorSpacingSize.Small,
		},
	];

	let description: string;

	if (offer.length > 0) {
		const { offerDescription } = progress(locale, offer, data);
		description = offerDescription.join("\n");
	} else {
		description = t("catalogue.event-no-cosmetics", { lng: locale, ns: "features" });
	}

	containerComponents.push({
		type: ComponentType.TextDisplay,
		content: description,
	});

	if (offerInfographicURL) {
		containerComponents.push({
			type: ComponentType.MediaGallery,
			items: [{ media: { url: offerInfographicURL } }],
		});
	} else if (offer.length > 0) {
		containerComponents.push({
			type: ComponentType.TextDisplay,
			content: `-# ${t("catalogue.event-no-infographic-yet", { lng: locale, ns: "features" })}`,
		});
	}

	if (offer.length > 0) {
		const itemSelectionOptions = offer.map((item) => itemToSelectMenuOption(item, data, locale));

		containerComponents.push({
			type: ComponentType.ActionRow,
			components: [
				{
					type: ComponentType.StringSelect,
					custom_id: `${CustomId.CatalogueViewOffer1}§event:${id}`,
					max_values: itemSelectionOptions.length,
					min_values: 0,
					options: itemSelectionOptions,
					placeholder: t("catalogue.select-cosmetics-string-select-menu-placeholder", {
						lng: locale,
						ns: "features",
					}),
				},
			],
		});
	}

	const familyOccurrences = skyEventFamilies()
		.get(event.family)
		?.occurrences.filter((occurrence) => occurrence.id !== id);

	if (familyOccurrences && familyOccurrences.length > 0) {
		containerComponents.push({
			type: ComponentType.ActionRow,
			components: [
				{
					type: ComponentType.StringSelect,
					custom_id: CustomId.CatalogueFamilyEventTraversal,
					options: familyOccurrences.map((occurrence) => {
						const option: APISelectMenuOption = {
							label: t(occurrence.name, { lng: locale, ns: "general" }),
							description: String(occurrence.start.year),
							value: String(occurrence.id),
						};

						const occurrenceEmoji = EventIdToEventTicketEmoji[occurrence.id];

						if (occurrenceEmoji) {
							option.emoji = occurrenceEmoji;
						}

						return option;
					}),
					placeholder: t("catalogue.event-family-string-select-menu-placeholder", {
						lng: locale,
						ns: "features",
					}),
				},
			],
		});
	}

	const events = [...skyEvents().values()];
	const index = events.findIndex((skyEvent) => skyEvent.id === id);
	const before = events[index - 1];
	const after = events[index + 1];

	const actionRowComponents: APIComponentInMessageActionRow[] = [
		{
			type: ComponentType.Button,
			custom_id: `${CustomId.CatalogueViewEvent}§${before?.id}`,
			disabled: !before,
			emoji: MISCELLANEOUS_EMOJIS.ChevronLeft,
			label: t("catalogue.event-previous-event", { lng: locale, ns: "features" }),
			style: ButtonStyle.Secondary,
		},
		{
			type: ComponentType.Button,
			custom_id: `${CustomId.CatalogueViewEvent}§${after?.id}`,
			disabled: !after,
			emoji: MISCELLANEOUS_EMOJIS.ChevronRight,
			label: t("catalogue.event-next-event", { lng: locale, ns: "features" }),
			style: ButtonStyle.Secondary,
		},
	];

	if (showEverythingButton && offer.length > 0) {
		actionRowComponents.push({
			type: ComponentType.Button,
			custom_id: `${CustomId.CatalogueItemsEverything}§event:${id}`,
			disabled: catalogueComplete(catalogueProgress(event.offer, data)),
			emoji: MISCELLANEOUS_EMOJIS.ConstellationFlag,
			label: t("catalogue.i-have-everything-button-label", { lng: locale, ns: "features" }),
			style: ButtonStyle.Success,
		});
	}

	containerComponents.push({
		type: ComponentType.ActionRow,
		components: actionRowComponents,
	});

	const response = {
		components: [
			{
				type: ComponentType.Container,
				components: containerComponents,
			},
			traversalContainer({
				locale,
				navigationBackCustomId: `${CustomId.CatalogueViewEvents}§${Math.ceil((events.length - index) / CATALOGUE_MAXIMUM_EVENTS_DISPLAY_LIMIT)}`,
				isInEvents: true,
			}),
		],
		flags: MessageFlags.Ephemeral | MessageFlags.IsComponentsV2,
	} satisfies APIInteractionResponseCallbackData;

	if (isChatInputCommand(interaction)) {
		await client.api.interactions.reply(interaction.id, interaction.token, response);
	} else {
		await client.api.interactions.updateMessage(interaction.id, interaction.token, response);
	}
}

export async function viewStarterPacks(
	interaction:
		| APIChatInputApplicationCommandInteraction
		| APIMessageComponentButtonInteraction
		| APIMessageComponentSelectMenuInteraction,
) {
	const invoker = interactionInvoker(interaction);
	const catalogue = await fetchCatalogue(invoker.id);
	const { locale } = interaction;
	const current = t("catalogue.starter-packs", { lng: locale, ns: "features" });

	const itemSelectionOptions = STARTER_PACKS.items.map((item) =>
		itemToSelectMenuOption(item, catalogue?.data, locale),
	);

	const containerComponents: APIComponentInContainer[] = [
		{
			type: ComponentType.TextDisplay,
			content: `## ${current}\n\n${breadcrumb(locale, current)}`,
		},
		{
			type: ComponentType.Separator,
			divider: true,
			spacing: SeparatorSpacingSize.Small,
		},
		{
			type: ComponentType.TextDisplay,
			content: progress(
				interaction.locale,
				STARTER_PACKS.items,
				catalogue?.data,
			).offerDescription.join("\n"),
		},
		{
			type: ComponentType.ActionRow,
			components: [
				{
					type: ComponentType.StringSelect,
					custom_id: `${CustomId.CatalogueViewOffer1}§${CatalogueType.StarterPacks}`,
					max_values: itemSelectionOptions.length,
					min_values: 0,
					options: itemSelectionOptions,
					placeholder: t("catalogue.select-cosmetics-string-select-menu-placeholder", {
						lng: locale,
						ns: "features",
					}),
				},
			],
		},
	];

	if (shouldShowCatalogueEverythingButton(catalogue)) {
		containerComponents.push({
			type: ComponentType.ActionRow,
			components: [
				{
					type: ComponentType.Button,
					custom_id: `${CustomId.CatalogueItemsEverything}§${CatalogueType.StarterPacks}`,
					disabled: catalogueComplete(catalogueProgress(STARTER_PACKS.items, catalogue?.data)),
					emoji: MISCELLANEOUS_EMOJIS.ConstellationFlag,
					label: t("catalogue.i-have-everything-button-label", { lng: locale, ns: "features" }),
					style: ButtonStyle.Success,
				},
			],
		});
	}

	const response = {
		components: [
			{
				type: ComponentType.Container,
				components: containerComponents,
			},
			traversalContainer({
				locale,
				navigationBackCustomId: CustomId.CatalogueViewStart,
				isInStarterPacks: true,
			}),
		],
		flags: MessageFlags.Ephemeral | MessageFlags.IsComponentsV2,
	} satisfies APIInteractionResponseCallbackData;

	if (isChatInputCommand(interaction)) {
		await client.api.interactions.reply(interaction.id, interaction.token, response);
	} else {
		await client.api.interactions.updateMessage(interaction.id, interaction.token, response);
	}
}

export async function viewSecretArea(
	interaction:
		| APIChatInputApplicationCommandInteraction
		| APIMessageComponentButtonInteraction
		| APIMessageComponentSelectMenuInteraction,
) {
	const catalogue = await fetchCatalogue(interactionInvoker(interaction).id);
	const { locale } = interaction;
	const current = t("catalogue.secret-area", { lng: locale, ns: "features" });

	const itemSelectionOptions = SECRET_AREA.items.map((item) =>
		itemToSelectMenuOption(item, catalogue?.data, locale),
	);

	const containerComponents: APIComponentInContainer[] = [
		{
			type: ComponentType.TextDisplay,
			content: `## ${current}\n\n${breadcrumb(locale, current)}`,
		},
		{
			type: ComponentType.Separator,
			divider: true,
			spacing: SeparatorSpacingSize.Small,
		},
		{
			type: ComponentType.TextDisplay,
			content: progress(
				interaction.locale,
				SECRET_AREA.items,
				catalogue?.data,
			).offerDescription.join("\n"),
		},
		{
			type: ComponentType.ActionRow,
			components: [
				{
					type: ComponentType.StringSelect,
					custom_id: `${CustomId.CatalogueViewOffer1}§${CatalogueType.SecretArea}`,
					max_values: itemSelectionOptions.length,
					min_values: 0,
					options: itemSelectionOptions,
					placeholder: t("catalogue.select-cosmetics-string-select-menu-placeholder", {
						lng: locale,
						ns: "features",
					}),
				},
			],
		},
	];

	if (shouldShowCatalogueEverythingButton(catalogue)) {
		containerComponents.push({
			type: ComponentType.ActionRow,
			components: [
				{
					type: ComponentType.Button,
					custom_id: `${CustomId.CatalogueItemsEverything}§${CatalogueType.SecretArea}`,
					disabled: catalogueComplete(catalogueProgress(SECRET_AREA.items, catalogue?.data)),
					emoji: MISCELLANEOUS_EMOJIS.ConstellationFlag,
					label: t("catalogue.i-have-everything-button-label", { lng: locale, ns: "features" }),
					style: ButtonStyle.Success,
				},
			],
		});
	}

	const response = {
		components: [
			{
				type: ComponentType.Container,
				components: containerComponents,
			},
			traversalContainer({
				locale,
				navigationBackCustomId: CustomId.CatalogueViewStart,
				isInSecretArea: true,
			}),
		],
		flags: MessageFlags.Ephemeral | MessageFlags.IsComponentsV2,
	} satisfies APIInteractionResponseCallbackData;

	if (isChatInputCommand(interaction)) {
		await client.api.interactions.reply(interaction.id, interaction.token, response);
	} else {
		await client.api.interactions.updateMessage(interaction.id, interaction.token, response);
	}
}

export async function viewClothingShop(
	interaction:
		| APIChatInputApplicationCommandInteraction
		| APIMessageComponentButtonInteraction
		| APIMessageComponentSelectMenuInteraction,
) {
	const catalogue = await fetchCatalogue(interactionInvoker(interaction).id);
	const { locale } = interaction;
	const current = t("catalogue.clothing-shop", { lng: locale, ns: "features" });

	const itemSelectionOptions = CLOTHING_SHOP.items.map((item) =>
		itemToSelectMenuOption(item, catalogue?.data, locale),
	);

	const containerComponents: APIComponentInContainer[] = [
		{
			type: ComponentType.TextDisplay,
			content: `## ${current}\n\n${breadcrumb(locale, current)}`,
		},
		{
			type: ComponentType.Separator,
			divider: true,
			spacing: SeparatorSpacingSize.Small,
		},
		{
			type: ComponentType.TextDisplay,
			content: progress(
				interaction.locale,
				CLOTHING_SHOP.items,
				catalogue?.data,
			).offerDescription.join("\n"),
		},
		{
			type: ComponentType.ActionRow,
			components: [
				{
					type: ComponentType.StringSelect,
					custom_id: `${CustomId.CatalogueViewOffer1}§${CatalogueType.ClothingShop}`,
					max_values: itemSelectionOptions.length,
					min_values: 0,
					options: itemSelectionOptions,
					placeholder: t("catalogue.select-cosmetics-string-select-menu-placeholder", {
						lng: locale,
						ns: "features",
					}),
				},
			],
		},
	];

	if (shouldShowCatalogueEverythingButton(catalogue)) {
		containerComponents.push({
			type: ComponentType.ActionRow,
			components: [
				{
					type: ComponentType.Button,
					custom_id: `${CustomId.CatalogueItemsEverything}§${CatalogueType.ClothingShop}`,
					disabled: catalogueComplete(catalogueProgress(CLOTHING_SHOP.items, catalogue?.data)),
					emoji: MISCELLANEOUS_EMOJIS.ConstellationFlag,
					label: t("catalogue.i-have-everything-button-label", { lng: locale, ns: "features" }),
					style: ButtonStyle.Success,
				},
			],
		});
	}

	const response = {
		components: [
			{
				type: ComponentType.Container,
				components: containerComponents,
			},
			traversalContainer({
				locale,
				navigationBackCustomId: CustomId.CatalogueViewStart,
				isInClothingShop: true,
			}),
		],
		flags: MessageFlags.Ephemeral | MessageFlags.IsComponentsV2,
	} satisfies APIInteractionResponseCallbackData;

	if (isChatInputCommand(interaction)) {
		await client.api.interactions.reply(interaction.id, interaction.token, response);
	} else {
		await client.api.interactions.updateMessage(interaction.id, interaction.token, response);
	}
}

export async function viewNestingWorkshop(
	interaction:
		| APIChatInputApplicationCommandInteraction
		| APIMessageComponentButtonInteraction
		| APIMessageComponentSelectMenuInteraction,
) {
	const [catalogue, nestingWorkshopPacket] = await Promise.all([
		fetchCatalogue(interactionInvoker(interaction).id),
		fetchNestingWorkshop(database, skyNow().toPlainDate()),
	]);

	const { locale } = interaction;
	const current = t(CatalogueCollectionToLocaleKey[CatalogueCollection.NestingWorkshop], {
		lng: locale,
	});

	const thisWeek = resolveNestingWorkshopItems(nestingWorkshopPacket?.cosmetics ?? []);

	const itemSelectionOptions = NESTING_WORKSHOP.items.map((item) =>
		itemToSelectMenuOption(item, catalogue?.data, locale),
	);

	const itemSelectionOptions1 = itemSelectionOptions.slice(0, CATALOGUE_MAXIMUM_OPTIONS_LIMIT);

	const itemSelectionOptions2 = itemSelectionOptions.slice(
		CATALOGUE_MAXIMUM_OPTIONS_LIMIT,
		CATALOGUE_MAXIMUM_OPTIONS_LIMIT * 2,
	);

	const itemSelectionOptions3 = itemSelectionOptions.slice(
		CATALOGUE_MAXIMUM_OPTIONS_LIMIT * 2,
		CATALOGUE_MAXIMUM_OPTIONS_LIMIT * 3,
	);

	const containerComponents: APIComponentInContainer[] = [
		{
			type: ComponentType.TextDisplay,
			content: `## ${current}\n\n${breadcrumb(locale, current)}`,
		},
		{
			type: ComponentType.Separator,
			divider: true,
			spacing: SeparatorSpacingSize.Small,
		},
		{
			type: ComponentType.TextDisplay,
			content: progress(
				interaction.locale,
				NESTING_WORKSHOP.items,
				catalogue?.data,
			).offerDescription.join("\n"),
		},
	];

	if (thisWeek.length > 0) {
		containerComponents.push(
			nestingWorkshopPropsTextDisplay(
				t("this-week", { lng: locale, ns: "general" }),
				thisWeek,
				{ emojis: EMOJIS, locale, t: getFixedT(locale) },
				catalogue?.data,
			),
		);
	}

	containerComponents.push(
		{
			type: ComponentType.ActionRow,
			components: [
				{
					type: ComponentType.StringSelect,
					custom_id: `${CustomId.CatalogueViewOffer1}§${CatalogueType.NestingWorkshop}`,
					max_values: itemSelectionOptions1.length,
					min_values: 0,
					options: itemSelectionOptions1,
					placeholder: t("catalogue.select-cosmetics-string-select-menu-placeholder", {
						lng: locale,
						ns: "features",
					}),
				},
			],
		},
		{
			type: ComponentType.ActionRow,
			components: [
				{
					type: ComponentType.StringSelect,
					custom_id: `${CustomId.CatalogueViewOffer2}§${CatalogueType.NestingWorkshop}`,
					max_values: itemSelectionOptions2.length,
					min_values: 0,
					options: itemSelectionOptions2,
					placeholder: t("catalogue.select-cosmetics-string-select-menu-placeholder", {
						lng: locale,
						ns: "features",
					}),
				},
			],
		},
		{
			type: ComponentType.ActionRow,
			components: [
				{
					type: ComponentType.StringSelect,
					custom_id: `${CustomId.CatalogueViewOffer3}§${CatalogueType.NestingWorkshop}`,
					max_values: itemSelectionOptions3.length,
					min_values: 0,
					options: itemSelectionOptions3,
					placeholder: t("catalogue.select-cosmetics-string-select-menu-placeholder", {
						lng: locale,
						ns: "features",
					}),
				},
			],
		},
	);

	if (shouldShowCatalogueEverythingButton(catalogue)) {
		containerComponents.push({
			type: ComponentType.ActionRow,
			components: [
				{
					type: ComponentType.Button,
					custom_id: `${CustomId.CatalogueItemsEverything}§${CatalogueType.NestingWorkshop}`,
					disabled: catalogueComplete(catalogueProgress(NESTING_WORKSHOP.items, catalogue?.data)),
					emoji: MISCELLANEOUS_EMOJIS.ConstellationFlag,
					label: t("catalogue.i-have-everything-button-label", { lng: locale, ns: "features" }),
					style: ButtonStyle.Success,
				},
			],
		});
	}

	const response = {
		components: [
			{
				type: ComponentType.Container,
				components: containerComponents,
			},
			traversalContainer({
				locale,
				navigationBackCustomId: CustomId.CatalogueViewStart,
				isInNestingWorkshop: true,
			}),
		],
		flags: MessageFlags.Ephemeral | MessageFlags.IsComponentsV2,
	} satisfies APIInteractionResponseCallbackData;

	if (isChatInputCommand(interaction)) {
		await client.api.interactions.reply(interaction.id, interaction.token, response);
	} else {
		await client.api.interactions.updateMessage(interaction.id, interaction.token, response);
	}
}

export async function viewLoyalty(
	interaction:
		| APIChatInputApplicationCommandInteraction
		| APIMessageComponentButtonInteraction
		| APIMessageComponentSelectMenuInteraction,
) {
	const catalogue = await fetchCatalogue(interactionInvoker(interaction).id);
	const { locale } = interaction;
	const current = t("catalogue.loyalty", { lng: locale, ns: "features" });

	const itemSelectionOptions = LOYALTY.items.map((item) =>
		itemToSelectMenuOption(item, catalogue?.data, locale),
	);

	const containerComponents: APIComponentInContainer[] = [
		{
			type: ComponentType.Section,
			accessory: {
				type: ComponentType.Button,
				style: ButtonStyle.Link,
				url: skyWebStoreURL(locale),
				label: t("web-store", { lng: locale, ns: "general" }),
			},
			components: [
				{
					type: ComponentType.TextDisplay,
					content: `## ${current}\n\n${breadcrumb(locale, current)}`,
				},
			],
		},
		{
			type: ComponentType.Separator,
			divider: true,
			spacing: SeparatorSpacingSize.Small,
		},
		{
			type: ComponentType.TextDisplay,
			content: progress(interaction.locale, LOYALTY.items, catalogue?.data).offerDescription.join(
				"\n",
			),
		},
		{
			type: ComponentType.ActionRow,
			components: [
				{
					type: ComponentType.StringSelect,
					custom_id: `${CustomId.CatalogueViewOffer1}§${CatalogueType.Loyalty}`,
					max_values: itemSelectionOptions.length,
					min_values: 0,
					options: itemSelectionOptions,
					placeholder: t("catalogue.select-cosmetics-string-select-menu-placeholder", {
						lng: locale,
						ns: "features",
					}),
				},
			],
		},
	];

	if (shouldShowCatalogueEverythingButton(catalogue)) {
		containerComponents.push({
			type: ComponentType.ActionRow,
			components: [
				{
					type: ComponentType.Button,
					custom_id: `${CustomId.CatalogueItemsEverything}§${CatalogueType.Loyalty}`,
					disabled: catalogueComplete(catalogueProgress(LOYALTY.items, catalogue?.data)),
					emoji: MISCELLANEOUS_EMOJIS.ConstellationFlag,
					label: t("catalogue.i-have-everything-button-label", { lng: locale, ns: "features" }),
					style: ButtonStyle.Success,
				},
			],
		});
	}

	const response = {
		components: [
			{
				type: ComponentType.Container,
				components: containerComponents,
			},
			traversalContainer({
				locale,
				navigationBackCustomId: CustomId.CatalogueViewStart,
				isInLoyalty: true,
			}),
		],
		flags: MessageFlags.Ephemeral | MessageFlags.IsComponentsV2,
	} satisfies APIInteractionResponseCallbackData;

	if (isChatInputCommand(interaction)) {
		await client.api.interactions.reply(interaction.id, interaction.token, response);
	} else {
		await client.api.interactions.updateMessage(interaction.id, interaction.token, response);
	}
}

export async function setRealm(interaction: APIMessageComponentButtonInteraction) {
	const realm = interaction.data.custom_id.slice(interaction.data.custom_id.indexOf("§") + 1);

	if (!isRealm(realm)) {
		throw new Error("Unknown realm.");
	}

	const allCosmetics = collectSpiritCosmetics(KINGDOM.realms.get(realm)!.spirits.values());

	await update(interaction, {
		data: (existing) => existing.union(allCosmetics),
	});
	await viewRealm(interaction, realm);
}

export async function setElders(interaction: APIMessageComponentButtonInteraction) {
	const allCosmetics = collectSpiritCosmetics(KINGDOM.elderSpirits.values());

	await update(interaction, {
		data: (existing) => existing.union(allCosmetics),
	});
	await viewElders(interaction);
}

export async function setSeason(interaction: APIMessageComponentButtonInteraction) {
	const [seasonId] = interaction.data.custom_id
		.slice(interaction.data.custom_id.indexOf("§") + 1)
		.split("§");

	const season = skySeasons().get(Number(seasonId) as SeasonIds);

	if (!season) {
		throw new Error("Unknown season.");
	}

	const allCosmetics = collectSpiritCosmetics(season.spiritsWithGuide.values());

	for (const cosmetic of season.allCosmetics) {
		allCosmetics.add(cosmetic);
	}

	await update(interaction, {
		data: (existing) => existing.union(allCosmetics),
	});
	await viewSeason(interaction, season.id);
}

export async function setSeasonItems(interaction: APIMessageComponentSelectMenuInteraction) {
	const [seasonId] = interaction.data.custom_id
		.slice(interaction.data.custom_id.indexOf("§") + 1)
		.split("§");

	const season = skySeasons().get(Number(seasonId) as SeasonIds);

	if (!season) {
		throw new Error("Unknown season.");
	}

	await update(interaction, {
		data: (existing) => calculateSetItems(interaction, season.allCosmetics, existing),
	});
	await viewSeason(interaction, season.id);
}

export async function parseSetItems(
	interaction: APIMessageComponentButtonInteraction | APIMessageComponentSelectMenuInteraction,
) {
	const resolvedCustomId = interaction.data.custom_id.split("§")[1]!;

	const [spiritId, spiritFriendshipTreeVariant] = resolvedCustomId.startsWith("spirit:")
		? resolvedCustomId.slice(7).split(":")
		: [];

	const resolvedCustomIdForSpirits = spiritId === undefined ? null : Number(spiritId);

	const resolvedCustomIdNumberForEvents = resolvedCustomId.startsWith("event:")
		? Number(resolvedCustomId.slice(6))
		: null;

	const spirit = spirits().get(resolvedCustomIdForSpirits as SpiritIds);

	const event =
		resolvedCustomIdNumberForEvents === null
			? null
			: skyEvents().get(resolvedCustomIdNumberForEvents as EventIds);

	if (spirit) {
		await setSpiritItems(interaction, spirit, spiritFriendshipTreeVariant === "seasonal");
	} else if (event) {
		await setEventItems(interaction, event);
	} else {
		switch (Number(resolvedCustomId)) {
			case CatalogueType.StarterPacks: {
				await setStarterPacksItems(interaction);
				return;
			}
			case CatalogueType.SecretArea: {
				await setSecretAreaItems(interaction);
				return;
			}
			case CatalogueType.ClothingShop: {
				await setClothingShopItems(interaction);
				return;
			}
			case CatalogueType.NestingWorkshop: {
				await setNestingWorkshopItems(interaction);
				return;
			}
			case CatalogueType.Loyalty: {
				await setLoyaltyItems(interaction);
				return;
			}
			default: {
				throw new Error("Could not parse items to set.");
			}
		}
	}
}

function calculateSetItems(
	interaction: APIMessageComponentButtonInteraction | APIMessageComponentSelectMenuInteraction,
	allCosmetics: readonly number[],
	data: ReadonlySet<number> = new Set(),
) {
	if (isButton(interaction)) {
		return new Set([...data, ...allCosmetics]);
	}

	// Get the select menu where this interaction came from.
	const component = resolveStringSelectMenu(
		interaction.message.components!,
		interaction.data.custom_id,
	)!;

	// Retrieve all cosmetics in this select menu.
	const selectMenuCosmetics = component.options.reduce((computedCosmetics, { value }) => {
		for (const parsedValue of JSON.parse(value) as readonly number[]) {
			computedCosmetics.add(parsedValue);
		}

		return computedCosmetics;
	}, new Set<number>());

	// Remove the cosmetics from the data.
	const modifiedData = data.difference(selectMenuCosmetics);

	// Calculate the new data.
	return modifiedData.union(
		interaction.data.values.reduce((computedCosmetics, value) => {
			const parsedValue = JSON.parse(value) as readonly number[];

			for (const value of parsedValue) {
				computedCosmetics.add(value);
			}

			return computedCosmetics;
		}, new Set<number>()),
	);
}

async function setSpiritItems(
	interaction: APIMessageComponentButtonInteraction | APIMessageComponentSelectMenuInteraction,
	spirit: Spirit,
	seasonal: boolean,
) {
	const seasonalFriendshipTree = seasonal ? friendshipTreeFor(spirit, "seasonal") : undefined;

	const cosmetics = seasonalFriendshipTree
		? resolveAllCosmeticsFromItems(friendshipTreeToItems(seasonalFriendshipTree))
		: spirit.allCosmetics;

	const { data, show_everything_button } = await update(interaction, {
		data: (existing) => calculateSetItems(interaction, cosmetics, existing),
	});

	await viewSpirit(interaction, spirit, {
		data,
		showEverythingButton: show_everything_button,
		seasonal,
	});
}

async function setEventItems(
	interaction: APIMessageComponentButtonInteraction | APIMessageComponentSelectMenuInteraction,
	event: Event,
) {
	const { data, show_everything_button } = await update(interaction, {
		data: (existing) => calculateSetItems(interaction, event.allCosmetics, existing),
	});

	await viewEvent(interaction, event, { data, showEverythingButton: show_everything_button });
}

async function setStarterPacksItems(
	interaction: APIMessageComponentButtonInteraction | APIMessageComponentSelectMenuInteraction,
) {
	await update(interaction, {
		data: (existing) => calculateSetItems(interaction, STARTER_PACKS.allCosmetics, existing),
	});

	await viewStarterPacks(interaction);
}

async function setSecretAreaItems(
	interaction: APIMessageComponentButtonInteraction | APIMessageComponentSelectMenuInteraction,
) {
	await update(interaction, {
		data: (existing) => calculateSetItems(interaction, SECRET_AREA.allCosmetics, existing),
	});

	await viewSecretArea(interaction);
}

async function setClothingShopItems(
	interaction: APIMessageComponentButtonInteraction | APIMessageComponentSelectMenuInteraction,
) {
	await update(interaction, {
		data: (existing) => calculateSetItems(interaction, CLOTHING_SHOP.allCosmetics, existing),
	});

	await viewClothingShop(interaction);
}

async function setNestingWorkshopItems(
	interaction: APIMessageComponentButtonInteraction | APIMessageComponentSelectMenuInteraction,
) {
	await update(interaction, {
		data: (existing) => calculateSetItems(interaction, NESTING_WORKSHOP.allCosmetics, existing),
	});

	await viewNestingWorkshop(interaction);
}

async function setLoyaltyItems(
	interaction: APIMessageComponentButtonInteraction | APIMessageComponentSelectMenuInteraction,
) {
	await update(interaction, {
		data: (existing) => calculateSetItems(interaction, LOYALTY.allCosmetics, existing),
	});

	await viewLoyalty(interaction);
}

export async function updateEverythingButtonSetting(
	interaction: APIMessageComponentButtonInteraction,
) {
	const customId = interaction.data.custom_id;
	const setting = Number(customId.slice(customId.indexOf("§") + 1));
	await update(interaction, { showEverythingButton: !setting });
	await viewSettings(interaction);
}

interface CatalogueUpdateOptions {
	data?: (existing: ReadonlySet<number>) => ReadonlySet<number>;
	showEverythingButton?: boolean;
}

type CatalogueUpdatePayload = Partial<Pick<Packet<"catalogue">, "data" | "show_everything_button">>;

async function update(
	interaction: APIMessageComponentButtonInteraction | APIMessageComponentSelectMenuInteraction,
	{ data, showEverythingButton }: CatalogueUpdateOptions,
) {
	const userId = interactionInvoker(interaction).id;
	const lastUpdatedAt = snowflakeDate(interaction.id);

	const cataloguePacket = await database.transaction().execute(async (transaction) => {
		await transaction
			.insertInto("catalogue")
			.values({ user_id: userId, last_updated_at: lastUpdatedAt })
			.onConflict((oc) => oc.column("user_id").doNothing())
			.execute();

		const existing = await transaction
			.selectFrom("catalogue")
			.selectAll()
			.where("user_id", "=", userId)
			.forUpdate()
			.executeTakeFirstOrThrow();

		const payload: CatalogueUpdatePayload = {};

		if (data) {
			payload.data = [...data(new Set(existing.data))];
		}

		if (showEverythingButton !== undefined) {
			payload.show_everything_button = showEverythingButton;
		}

		return await transaction
			.updateTable("catalogue")
			.set({ ...payload, last_updated_at: lastUpdatedAt })
			.where("user_id", "=", userId)
			.returningAll()
			.executeTakeFirstOrThrow();
	});

	return { ...cataloguePacket, data: new Set(cataloguePacket.data) };
}
