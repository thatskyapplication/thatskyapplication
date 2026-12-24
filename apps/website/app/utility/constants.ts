import { Locale } from "@discordjs/core/http-only";
import { WEBSITE_URL } from "@thatskyapplication/utility";

export const EXCLUDE_TOP_BAR_AND_FOOTER = ["/"] as const;
export const PUBLIC_PATHS = [
	"/",
	"/acknowledgements",
	"/caelus",
	"/caelus/terms-privacy",
	"/calendar",
	"/cosmetics",
	"/daily-guides",
	"/donate",
	"/puzzles",
	"/puzzles/crosswords",
	"/puzzles/crosswords/0",
	"/puzzles/word-searches",
	"/puzzles/word-searches/0",
	"/schedule",
	"/shard-eruptions",
	"/sky-elder/terms-privacy",
	"/sky-profiles",
	"/spirits",
	"/thatskylink",
	"/whats-happening-in-sky",
] as const;
export const APPLICATION_NAME = "Caelus" as const;
export const APPLICATION_COLOUR = 0xa5b5f1 as const;
export const WEBSITE_NAME = "thatskyapplication" as const;
export const WEBSITE_COLOUR = 0x49add8 as const;
const APPLICATION_ICON_PATH = "/caelus.webp" as const;
const WEBSITE_ICON_PATH = "/web-app-icon-1024x1024.png" as const;
export const SKY_LOGO_PATH = "/sky_logo.avif" as const;
export const PIECE_OF_LIGHT_PATH = "/piece_of_light.avif" as const;
export const SKY_KID_PATH = "/sky_kid.avif" as const;
export const APPLICATION_ICON_URL = new URL(APPLICATION_ICON_PATH, WEBSITE_URL).href;
export const WEBSITE_ICON_URL = new URL(WEBSITE_ICON_PATH, WEBSITE_URL).href;
export const APPLICATION_BADGE_PATH = "/caelus_badge.avif" as const;
export const GUIDE_URL = "https://guide.thatskyapplication.com" as const;
export const WIKI_URL = "https://sky-children-of-the-light.fandom.com" as const;
export const WIKI_DISCORD_URL = "https://discord.gg/N2SNBmZr8c" as const;

export const WIKI_BLUESKY_URL =
	"https://bsky.app/profile/did:plc:rkfwolx4jqhwkrzodefz7xoq" as const;

export const SKY_COTL_INFOGRAPHICS_DATABASE_URL =
	"https://discord.gg/skyinfographicsdatabase" as const;

export const SKY_COTL_INFOGRAPHICS_DATABASE_INSTAGRAM_URL =
	"https://instagram.com/ourskyjourney" as const;

export const SKY_COTL_INFOGRAPHICS_DATABASE_X_URL = "https://x.com/ourskyjourney" as const;

export const APPLICATION_DESCRIPTION =
	`${APPLICATION_NAME} is a Discord application for Sky: Children of the Light. Comes equipped with fun, hugs, and smiles. Share the love with your community!` as const;

export const WEBSITE_DESCRIPTION =
	`${WEBSITE_NAME} is a constellation of tools for Sky: Children of the Light. Comes equipped with fun, hugs, and smiles. Share the love with your community!` as const;

export const CALENDAR_DESCRIPTION =
	"See seasons, events, travelling spirits, returning spirits, double treasure candles, and more laid out on a calendar!" as const;

export const SCHEDULE_DESCRIPTION =
	"The schedule of events in Sky!\n\nSee the timings for the polluted geyser, grandma, turtle, Dreams skater, shard eruption, projector of memories, and more!" as const;

export const SHARD_ERUPTION_DESCRIPTION =
	"See today's shard eruption, and view a schedule of future shard eruptions." as const;

export const WHATS_HAPPENING_IN_SKY_DESCRIPTION = "Find what to do in Sky right now!" as const;

export const SPIRITS_TITLE = "Spirits" as const;

export const SPIRITS_DESCRIPTION =
	"Browse spirit history in Sky, see which spirits have been away the longest, and explore their friendship trees." as const;

export const DISCORD_USER_ID_REGEX = /^\d{17,19}$/;

export const USER_CHIP_BATCH_SIZE = 10 as const;

export const SKY_PROFILES_DESCRIPTION = "See the Sky profiles of the community!" as const;

export const INVITE_APPLICATION_URL =
	"https://discord.com/oauth2/authorize?client_id=982740693070012506" as const;

export const DISCORD_INVITE_BASE_URL = "https://discord.gg/" as const;

export const INVITE_SUPPORT_SERVER_URL = "https://discord.gg/BFT7EAhrNz" as const;
export const DISCORD_DONATION_URL =
	"https://discord.com/discovery/applications/982740693070012506/store/1439417543029817425" as const;

export const LOCALE_RESOURCES_ELEMENT_ID = "locale-resources" as const;
export const RELEASE_HEADER = "X-Release" as const;

export const LOCALES = [
	Locale.German,
	Locale.EnglishGB,
	Locale.SpanishLATAM,
	Locale.SpanishES,
	Locale.French,
	Locale.Italian,
	Locale.Japanese,
	Locale.Korean,
	Locale.PortugueseBR,
	Locale.Russian,
	Locale.Thai,
	Locale.Vietnamese,
	Locale.ChineseCN,
	Locale.ChineseTW,
] as const satisfies readonly Locale[];
