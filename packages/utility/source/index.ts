// Temporal polyfill is required for Safari.
import "temporal-polyfill/global";
import deLocale from "./locales/de.json" with { type: "json" };
import es419Locale from "./locales/es-419.json" with { type: "json" };
import esESLocale from "./locales/es-es.json" with { type: "json" };
import frLocale from "./locales/fr.json" with { type: "json" };
import itLocale from "./locales/it.json" with { type: "json" };
import jaLocale from "./locales/ja.json" with { type: "json" };
import koLocale from "./locales/ko.json" with { type: "json" };
import ptBRLocale from "./locales/pt-br.json" with { type: "json" };
import ruLocale from "./locales/ru.json" with { type: "json" };
import thLocale from "./locales/th.json" with { type: "json" };
import viLocale from "./locales/vi.json" with { type: "json" };
import zhCNLocale from "./locales/zh-cn.json" with { type: "json" };
import zhTWLocale from "./locales/zh-tw.json" with { type: "json" };

export const WEBSITE_URL = "https://thatskyapplication.com" as const;
export const CROWDIN_URL = "https://thatskyapplication.crowdin.com" as const;
export const GITHUB_SPONSORS_URL = "https://github.com/sponsors/thatskyapplication" as const;
export { AchievementId } from "./achievements.js";
export {
	type APIDailyGuidesQuests,
	type APIDailyGuidesState,
	type APIDailyGuidesUser,
	type APIGuildsMeResponse,
	type APIPostDailyGuidesDistributeBody,
	type APIPostDailyGuidesModificationBody,
	DAILY_GUIDES_DISTRIBUTE_ROUTE,
	DAILY_GUIDES_MODIFICATIONS_ROUTE,
	DailyGuidesModificationType,
	guildsMeRoute,
} from "./api.js";
export {
	ALLOWED_IMAGE_MEDIA_TYPES,
	ANIMATED_HASH_PREFIX,
	isAnimatedHash,
	isValidImageAsset,
	MAXIMUM_ASSET_BANNER_DIMENSION,
	MAXIMUM_ASSET_ICON_DIMENSION,
	MAXIMUM_ASSET_INPUT_PIXELS,
	MAXIMUM_ASSET_PROCESSING_SECONDS,
	MAXIMUM_ASSET_SIZE,
} from "./assets.js";
export {
	CATALOGUE_WING_BUFF_FILTERS,
	CatalogueCollection,
	CatalogueCollectionToLocaleKey,
	type CatalogueProgress,
	type CatalogueSearchEntry,
	type CatalogueSpiritSearchEntry,
	type CatalogueSpiritSearchTarget,
	type CatalogueSearchTarget,
	type CatalogueSearchTargetWithoutEventFamily,
	type CatalogueWingBuffFilter,
	CatalogueSearchType,
	CLOTHING_SHOP,
	catalogueComplete,
	catalogueEventItems,
	catalogueItems,
	cataloguePercentage,
	catalogueProgress,
	catalogueSearch,
	catalogueSearchEntries,
	catalogueSpiritSearchEntries,
	catalogueSeasonItems,
	catalogueSpiritItems,
	catalogueWingBuffNavigation,
	catalogueWingBuffs,
	collectSpiritCosmetics,
	costEntryEmoji,
	fetchCataloguePacket,
	hideCatalogueIntroduction,
	itemName,
	LOYALTY,
	NESTING_WORKSHOP,
	NESTING_WORKSHOP_MAXIMUM_PROPS,
	NESTING_WORKSHOP_ROTATION_CATEGORY_VALUES,
	NESTING_WORKSHOP_ROTATION_COSMETICS,
	nestingWorkshopPropsLine,
	nestingWorkshopPropsTextDisplay,
	type NestingWorkshopRotationCategories,
	NestingWorkshopRotationCategory,
	NestingWorkshopRotationCategoryToCosmetics,
	partitionItemCosts,
	resolveCostToString,
	resolveNestingWorkshopItems,
	SECRET_AREA,
	shouldDisplayCatalogueIntroduction,
	shouldShowCatalogueEverythingButton,
	spiritOriginTranslationKey,
	STARTER_PACKS,
} from "./catalogue.js";
export type {
	ChecklistActivity,
	ChecklistChanges,
	ChecklistColumn,
	ChecklistHiddenColumn,
} from "./checklist.js";
export {
	CHECKLIST_ACTIVITIES,
	CHECKLIST_COLUMNS,
	CHECKLIST_HIDDEN_COLUMNS,
	checklistAvailability,
	checklistLocaleKeys,
	checklistProgress,
	fetchAndRefreshChecklist,
	fetchChecklistPacket,
	resolveChecklist,
	updateChecklist,
} from "./checklist.js";
export { Cosmetic, CosmeticCommon, CosmeticPackName, WING_BUFFS } from "./cosmetics.js";
export { COUNTRY_VALUES, Country, countryToEmoji, isCountry } from "./country.js";
export {
	DAILY_GUIDES_DISTRIBUTION_CHANNEL_TYPES,
	DAILY_GUIDES_DISTRIBUTION_TYPE_VALUES,
	DAILY_QUEST_VALUES,
	type DailyGuidesDaysCountItem,
	DailyGuidesDistributionType,
	type DailyGuidesDistributionTypes,
	type DailyGuidesSetData,
	type DailyQuests,
	DailyQuestToAcknowledgement,
	DailyQuestToInfographicURL,
	dailyQuestLabel,
	DailyQuestToMeetUp,
	dailyGuidesDate,
	fetchDailyGuides,
	fetchFirstDailyGuidesDate,
	fetchNestingWorkshop,
	isDailyQuest,
	nestingWorkshopDate,
	updateDailyGuides,
	updateNestingWorkshop,
	visibleDaysCountItems,
} from "./daily-guides.js";
export { dailyGuidesContainer } from "./daily-guides-distribution.js";
export {
	daysLeftText,
	type DoublePeriodName,
	doublePeriodCountdown,
	eventDaysLeftText,
	returningSpiritsCountdown,
	upcomingEventCountdown,
	upcomingMaintenanceCountdown,
} from "./countdowns.js";
export type { Packet } from "./database/index.js";
export type { DB } from "./database/schema.js";
export {
	clampPlainDate,
	daysLeftUntil,
	daysUntil,
	epochSeconds,
	isActive,
	isDuring,
	parsePlainDate,
	skyDate,
	skyNow,
	skyToday,
	TIME_ZONE,
} from "./dates.js";
export {
	type Emoji,
	emojiConstants,
	emojiTables,
	formatEmoji,
	formatEmojiURL,
	productionEmojis,
	resolveCurrencyEmoji,
} from "./emojis/index.js";
export {
	communityEventsBetween,
	communityUpcomingEvents,
	skyCurrentEvents,
	skyCurrentEventsWithEventTickets,
	skyEventFamilies,
	skyEvents,
	skyEventsBetween,
	skyNotEndedEvents,
	skyUpcomingEvents,
} from "./events/index.js";
export {
	type CommunityEvent,
	DOUBLE_HEART_EVENTS,
	type DyeTypes,
	RADIANCE_EVENTS,
} from "./events/miscellaneous.js";
export {
	FRIENDSHIP_ACTION_TYPE_VALUES,
	FriendshipActionType,
	type FriendshipActionTypes,
	isFriendshipActionType,
} from "./friendship-actions.js";
export {
	ASSET_SIZE,
	BACKGROUND_PADDING,
	drawFriendshipTreeContent,
	drawFriendshipTreePanel,
	FONT_SIZE,
	FRIENDSHIP_TREE_WIDTH,
	type FriendshipTreeDrawingContext,
	friendshipTreeEmojiIds,
	friendshipTreeLayout,
	friendshipTreeLevelBadge,
	friendshipTreeText,
	friendshipTreeTextScale,
	type FriendshipTreeLayout,
	type FriendshipTreeLine,
	type FriendshipTreeNodeCost,
	type FriendshipTreeText,
	IMAGE_SIZE,
	LEVEL_BADGE_FONT_SIZE,
	LINE_WIDTH,
	measureFriendshipTreeText,
	PANEL_RADIUS,
	type PlacedFriendshipTreeNode,
} from "./friendship-tree.js";
export {
	generateGuessRound,
	GUESS_OPTION_COUNT,
	GUESS_RANK_SQL,
	GUESS_TIMEOUT,
	GUESS_TYPE_VALUES,
	type GuessEmojis,
	type GuessRound,
	GuessType,
	GuessTypeToLocaleKey,
	type GuessTypes,
} from "./guess.js";
export {
	DELETED_USER_TEXT,
	heartHistory,
	heartHistoryTotal,
	MAXIMUM_HEARTS_PER_DAY,
	SKY_PROFILE_MISSING_NAME_SOURCE_VALUES,
	SkyProfileMissingNameSource,
	type SkyProfileMissingNameSources,
	totalHearts,
} from "./heart.js";
export { AreaName, isRealm, RealmName } from "./kingdom/geography.js";
export { spirits } from "./kingdom/spirits.js";
export {
	TREASURE_CANDLES_DOUBLE_CONFIGURATIONS,
	treasureCandles,
	type TreasureCandle,
} from "./kingdom/treasure-candles.js";
export {
	computeMaximumWingedLight,
	MAXIMUM_WINGED_LIGHT,
	TOP_LEVEL_WINGED_LIGHT_IN_AREAS,
	TopLevelAreaToWingedLight,
	WINGED_LIGHT_AREAS,
	WINGED_LIGHT_THRESHOLDS,
} from "./kingdom/winged-light.js";
export {
	MAINTENANCE_PERIODS,
	maintenancePeriodsOn,
	upcomingMaintenancePeriods,
} from "./maintenance.js";
export const de = deLocale;
export { default as enGB } from "./locales/en-gb.js";
export const es419 = es419Locale;
export const esES = esESLocale;
export const fr = frLocale;
export const it = itLocale;
export const ja = jaLocale;
export const ko = koLocale;
export const ptBR = ptBRLocale;
export const ru = ruLocale;
export const th = thLocale;
export const vi = viLocale;
export const zhCN = zhCNLocale;
export const zhTW = zhTWLocale;
export { CDN } from "./cdn.js";
export { KINGDOM } from "./kingdom/index.js";
export {
	resolveReturningSpirits,
	resolveTravellingSpirit,
	RETURNING_DATES,
	skyCurrentSeason,
	skySeasons,
	skySeasonsBetween,
	skyUpcomingSeason,
	TRAVELLING_DATES,
	VISITS_ABSENT,
	VISITS_ABSENT_WITH_SEASONS,
	visitsForSpirit,
} from "./kingdom/seasons/index.js";
export { EventFamily, type EventFamilyOccurrences } from "./models/event-family.js";
export { Event } from "./models/event.js";
export { Realm } from "./models/realm.js";
export { type DoubleSeasonalLightDate, Season } from "./models/season.js";
export {
	ElderSpirit,
	GuideSpirit,
	SeasonalSpirit,
	type SeasonalSpiritVisitTravellingErrorData,
	type Spirit,
	SpiritKind,
	StandardSpirit,
} from "./models/spirits.js";
export {
	NOTIFICATION_TYPE_VALUES,
	NotificationOffsetToMaximumValues,
	NotificationType,
	NotificationTypeToLocaleKey,
	type NotificationTypes,
	type PushMessage,
	REPEATING_NOTIFICATION_TYPES,
} from "./notifications.js";
export { isPlatformId, PLATFORM_ID_VALUES, PlatformId, type PlatformIds } from "./platforms.js";
export {
	AURORA_START_DATE,
	auroraSchedule,
	AVIARYS_FIREWORK_FESTIVAL_START_DATE,
	aviarysFireworkFestivalSchedule,
	currentNestingWorkshop,
	dailyResetSchedule,
	dragonSchedule,
	DREAMS_SKATER_START_DATE,
	dreamsSkaterSchedule,
	eyeOfEdenSchedule,
	GRANDMA_START_DATE,
	grandmaSchedule,
	internationalSpaceStationDates,
	internationalSpaceStationSchedule,
	isInternationalSpaceStationDate,
	meteorShowerSchedule,
	nestingWorkshopSchedule,
	NEW_YEAR_FIREWORKS_PERIODS,
	newYearFireworksSchedule,
	nextDailyReset,
	nextEyeOfEden,
	NESTING_WORKSHOP_START_DATE,
	nextNestingWorkshop,
	nextPassage,
	nextScheduleOccurrences,
	NINE_COLOURED_DEER_START_DATE,
	nineColouredDeerSchedule,
	occurrencesForDay,
	passageSchedule,
	POLLUTED_GEYSER_START_DATE,
	pollutedGeyserSchedule,
	PROJECTOR_OF_MEMORIES_START_DATE,
	projectorOfMemoriesSchedule,
	returningSpiritsSchedule,
	SCHEDULE_TYPE_VALUES,
	SCHEDULES,
	type ScheduleDefinition,
	type ScheduleOccurrence,
	ScheduleType,
	ScheduleTypeToLocaleKey,
	type ScheduleTypes,
	shardEruptionSchedule,
	travellingSpiritSchedule,
	TURTLE_START_DATE,
	turtleSchedule,
	VAULT_ELDERS_BLESSING_START_DATE,
	vaultEldersBlessingSchedule,
} from "./schedule.js";
export {
	isSeasonId,
	SEASON_ID_VALUES,
	SEASONAL_CANDLES_PER_DAY,
	SEASONAL_CANDLES_PER_DAY_WITH_SEASON_PASS,
	SeasonId,
	type SeasonIds,
} from "./season.js";
export {
	resolveShardEruptionMaximumDate,
	type ShardEruptionData,
	shardEruption,
	shardEruptionContainer,
	shardEruptionInformationString,
	shardEruptionTimestampString,
	shardEruptionTimestampsString,
	SHARD_ERUPTION_SCHEDULE_START_DATE,
	SHARD_ERUPTION_START_DATE,
	SHARD_MEMORY_VALUES,
	ShardMemory,
	type ShardMemories,
} from "./shard-eruption.js";
export {
	fetchSkyProfileWithFlags,
	isSkyProfilePersonalityType,
	SKY_PROFILE_EDIT_TYPE_VALUES,
	SKY_PROFILE_MAXIMUM_DESCRIPTION_LENGTH,
	SKY_PROFILE_MAXIMUM_HANGOUT_LENGTH,
	SKY_PROFILE_MAXIMUM_NAME_LENGTH,
	SKY_PROFILE_MINIMUM_HANGOUT_LENGTH,
	SKY_PROFILE_PERSONALITY_TYPE_VALUES,
	SKY_PROFILE_WINGED_LIGHT_TYPE_VALUES,
	type SkyProfileData,
	SkyProfileEditType,
	SkyProfileEditTypeToLocaleKey,
	type SkyProfileEditTypes,
	SkyProfilePersonalityToMBTI,
	type SkyProfilePersonalityTypes,
	SkyProfileWingedLightType,
	type SkyProfileWingedLightTypes,
	isSkyProfileReportAsset,
	skyProfileReportRoute,
	SKY_PROFILE_REPORT_MAXIMUM_LENGTH,
	SKY_PROFILE_REPORT_MINIMUM_LENGTH,
	type SkyProfileReportAsset,
} from "./sky-profile.js";
export { skyProfileCatalogueStatistics, skyProfileContainer } from "./sky-profile-container.js";
export {
	friendshipTreeTotalCost,
	MAXIMUM_SPIRITS_HISTORY_ENTRIES,
	spiritContainer,
	spiritsHistoryContainer,
	spiritsHistoryData,
	spiritWikiMarkdownLink,
} from "./spirits.js";
export {
	type BaseVisit,
	type IndividualSpiritVisit,
	type MessageFormatting,
	type ReturningIndividualSpiritVisit,
	type ReturningSpiritVisit,
	type Snowflake,
	type TravellingSpiritVisit,
	type Visit,
	type VisitPeriod,
	VisitType,
} from "./types/index.js";
export {
	EventFamilyId,
	type EventFamilyIds,
	EventId,
	type EventIds,
	isEventFamilyId,
	isEventId,
} from "./utility/event.js";
export {
	type CostEntry,
	getRandomElement,
	resolveAllCosmeticsFromItems,
	resolveOfferFromItems,
	sumCosts,
} from "./utility/functions.js";
export {
	displayFriendshipTreeVariant,
	type FriendshipTree,
	type FriendshipTreeVariant,
	friendshipTreeFor,
	friendshipTreeToItems,
	friendshipTreeVariants,
	type Item,
	type ItemCost,
	isSpiritId,
	isSpiritsHistoryOrderType,
	type LegacyFriendshipTree,
	SPIRITS_HISTORY_ORDER_LABEL_KEYS,
	SPIRITS_HISTORY_ORDER_TYPE_VALUES,
	SPIRITS_HISTORY_TITLE_KEYS,
	SpiritId,
	type SpiritIds,
	spiritNotReturnedTranslationKey,
	SpiritsHistoryOrderType,
	type SpiritsHistoryOrderTypes,
} from "./utility/spirits.js";
export { skyWebStoreURL } from "./web-store.js";
