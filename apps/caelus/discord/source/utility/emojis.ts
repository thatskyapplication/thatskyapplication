import {
	type Emoji,
	emojiConstants,
	formatEmoji,
	NotificationType,
	type NotificationTypes,
	SkyProfileEditType,
	type SkyProfileEditTypes,
	SpiritsHistoryOrderType,
	type SpiritsHistoryOrderTypes,
} from "@thatskyapplication/utility";
import { PRODUCTION } from "./configuration.js";

export const EMOJIS = emojiConstants(PRODUCTION);

export const {
	MISCELLANEOUS_EMOJIS,
	EMOTE_EMOJIS,
	FRIEND_ACTION_EMOJIS,
	SEASON_EMOJIS,
	EVENT_EMOJIS,
	CAPE_EMOJIS,
	SMALL_PLACEABLE_PROPS_EMOJIS,
	CosmeticToEmoji,
	itemEmoji,
	SeasonIdToSeasonalEmoji,
	seasonalCandleEmoji,
	shardEruptionEmoji,
	EventIdToEventTicketEmoji,
	SkyProfilePersonalityToEmoji,
	DyeTypeToEmoji,
	PlatformIdToEmoji,
} = EMOJIS;

export const SpiritsHistoryOrderTypeToEmoji = {
	[SpiritsHistoryOrderType.Natural]: MISCELLANEOUS_EMOJIS.Calendar,
	[SpiritsHistoryOrderType.Rarity]: MISCELLANEOUS_EMOJIS.ReturningStar,
	[SpiritsHistoryOrderType.Cost]: MISCELLANEOUS_EMOJIS.CurrencyTrio,
} as const satisfies Readonly<Record<SpiritsHistoryOrderTypes, Emoji>>;

export const NotificationTypeToEmoji: Readonly<Partial<Record<NotificationTypes, Emoji>>> = {
	[NotificationType.RegularShardEruption]: MISCELLANEOUS_EMOJIS.ShardRegular,
	[NotificationType.StrongShardEruption]: MISCELLANEOUS_EMOJIS.ShardStrong,
	[NotificationType.TravellingSpirit]: MISCELLANEOUS_EMOJIS.Spirits,
	[NotificationType.ReturningSpirits]: MISCELLANEOUS_EMOJIS.Spirits,
	[NotificationType.Maintenance]: MISCELLANEOUS_EMOJIS.Warning,
};

export const SkyProfileEditTypeToEmoji: Readonly<Partial<Record<SkyProfileEditTypes, Emoji>>> = {
	[SkyProfileEditType.Icon]: MISCELLANEOUS_EMOJIS.SkyProfiles,
	[SkyProfileEditType.Hangout]: MISCELLANEOUS_EMOJIS.MapPin,
	[SkyProfileEditType.CatalogueProgression]: MISCELLANEOUS_EMOJIS.Catalogue,
	[SkyProfileEditType.GuessRank]: MISCELLANEOUS_EMOJIS.Trophy,
	[SkyProfileEditType.Country]: MISCELLANEOUS_EMOJIS.Globe,
	[SkyProfileEditType.Spirit]: MISCELLANEOUS_EMOJIS.Spirits,
};

export const CUSTOM_EMOJI_REPLACEMENTS = [
	{ from: formatEmoji(MISCELLANEOUS_EMOJIS.Yes), to: "✅" },
	{ from: formatEmoji(MISCELLANEOUS_EMOJIS.No), to: "❌" },
	{ from: formatEmoji(MISCELLANEOUS_EMOJIS.Heart), to: "🤍" },
] as const;
