import { deepEqual, ok } from "node:assert/strict";
import { test } from "node:test";
import { skyDate } from "../source/dates.js";
import {
	treasureCandles,
	TREASURE_CANDLES_DOUBLE_CONFIGURATIONS,
} from "../source/kingdom/treasure-candles.js";
import { CDN_URL } from "../source/routes.js";

const EXPECTED_ROTATIONS = [
	{
		date: skyDate(2023, 1, 1),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 1, 2),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 1, 3),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 1, 4),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 1, 5),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 1, 6),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 1, 7),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 1, 8),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 1, 9),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 1, 10),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 1, 11),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 1, 12),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 1, 13),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 1, 14),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 1, 15),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 1, 16),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 1, 17),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 1, 18),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 1, 19),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 1, 20),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 1, 21),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 1, 22),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 1, 23),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 1, 24),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 1, 25),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 1, 26),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 1, 27),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 1, 28),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 1, 29),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 1, 30),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 1, 31),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 2, 1),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 2, 2),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 2, 3),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 2, 4),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 2, 5),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 2, 6),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 2, 7),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 2, 8),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 2, 9),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 2, 10),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 2, 11),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 2, 12),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 2, 13),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 2, 14),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 2, 15),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 2, 16),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 2, 17),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 2, 18),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 2, 19),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 2, 20),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 2, 21),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 2, 22),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 2, 23),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 2, 24),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 2, 25),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 2, 26),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 2, 27),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 2, 28),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 3, 1),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 3, 2),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 3, 3),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 3, 4),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 3, 5),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 3, 6),
		expected: [
			String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2023, 3, 7),
		expected: [
			String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2023, 3, 8),
		expected: [
			String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2023, 3, 9),
		expected: [
			String(new URL("daily_guides/treasure_candles/daylight_prairie/3.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2023, 3, 10),
		expected: [
			String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/hidden_forest/2.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2023, 3, 11),
		expected: [
			String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2023, 3, 12),
		expected: [
			String(new URL("daily_guides/treasure_candles/golden_wasteland/3.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2023, 3, 13),
		expected: [
			String(new URL("daily_guides/treasure_candles/golden_wasteland/3.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2023, 3, 14),
		expected: [
			String(new URL("daily_guides/treasure_candles/daylight_prairie/2.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/daylight_prairie/3.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2023, 3, 15),
		expected: [
			String(new URL("daily_guides/treasure_candles/hidden_forest/3.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2023, 3, 16),
		expected: [
			String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2023, 3, 17),
		expected: [
			String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/golden_wasteland/3.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2023, 3, 18),
		expected: [
			String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2023, 3, 19),
		expected: [
			String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/daylight_prairie/2.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2023, 3, 20),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 3, 21),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 3, 22),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 3, 23),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 3, 24),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 3, 25),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 3, 26),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 3, 27),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 3, 28),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 3, 29),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 3, 30),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 3, 31),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 4, 1),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 4, 2),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 4, 3),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 4, 4),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 4, 5),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 4, 6),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 4, 7),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 4, 8),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 4, 9),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 4, 10),
		expected: [
			String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2023, 4, 11),
		expected: [
			String(new URL("daily_guides/treasure_candles/golden_wasteland/3.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2023, 4, 12),
		expected: [
			String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2023, 4, 13),
		expected: [
			String(new URL("daily_guides/treasure_candles/daylight_prairie/2.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/daylight_prairie/3.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2023, 4, 14),
		expected: [
			String(new URL("daily_guides/treasure_candles/hidden_forest/3.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2023, 4, 15),
		expected: [
			String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2023, 4, 16),
		expected: [
			String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/golden_wasteland/3.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2023, 4, 17),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 4, 18),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 4, 19),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 4, 20),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 4, 21),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 4, 22),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 4, 23),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 4, 24),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 4, 25),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 4, 26),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 4, 27),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 4, 28),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 4, 29),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 4, 30),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 5, 1),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 5, 2),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 5, 3),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 5, 4),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 5, 5),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 5, 6),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 5, 7),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 5, 8),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 5, 9),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 5, 10),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 5, 11),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 5, 12),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 5, 13),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 5, 14),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 5, 15),
		expected: [
			String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2023, 5, 16),
		expected: [
			String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/golden_wasteland/3.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2023, 5, 17),
		expected: [
			String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2023, 5, 18),
		expected: [
			String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/daylight_prairie/2.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2023, 5, 19),
		expected: [
			String(new URL("daily_guides/treasure_candles/hidden_forest/2.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/hidden_forest/3.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2023, 5, 20),
		expected: [
			String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2023, 5, 21),
		expected: [
			String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2023, 5, 22),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 5, 23),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 5, 24),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 5, 25),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 5, 26),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 5, 27),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 5, 28),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 5, 29),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 5, 30),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 5, 31),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 6, 1),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 6, 2),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 6, 3),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 6, 4),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 6, 5),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 6, 6),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 6, 7),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 6, 8),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 6, 9),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 6, 10),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 6, 11),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 6, 12),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 6, 13),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 6, 14),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 6, 15),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 6, 16),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 6, 17),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 6, 18),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 6, 19),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 6, 20),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 6, 21),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 6, 22),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 6, 23),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 6, 24),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 6, 25),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 6, 26),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 6, 27),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 6, 28),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 6, 29),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 6, 30),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/3.avif", CDN_URL))],
	},
	// Daylight Prairie observed.
	{
		date: skyDate(2023, 7, 1),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 7, 2),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 7, 3),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 7, 4),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 7, 5),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 7, 6),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 7, 7),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 7, 8),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 7, 9),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 7, 10),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 7, 11),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/2.avif", CDN_URL))],
	},
	// Daylight Prairie observed again.
	{
		date: skyDate(2023, 7, 12),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 7, 13),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 7, 14),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 7, 15),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 7, 16),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 7, 17),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 7, 18),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 7, 19),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 7, 20),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 7, 21),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 7, 22),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 7, 23),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 7, 24),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 7, 25),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 7, 26),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 7, 27),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 7, 28),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 7, 29),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 7, 30),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 7, 31),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 8, 1),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 8, 2),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 8, 3),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 8, 4),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 8, 5),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 8, 6),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 8, 7),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 8, 8),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 8, 9),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 8, 10),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 8, 11),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 8, 12),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 8, 13),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 8, 14),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 8, 15),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 8, 16),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 8, 17),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 8, 18),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 8, 19),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 8, 20),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 8, 21),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 8, 22),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 8, 23),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 8, 24),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 8, 25),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 8, 26),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 8, 27),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 8, 28),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 8, 29),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 8, 30),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 8, 31),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 9, 1),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 9, 2),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 9, 3),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 9, 4),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 9, 5),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 9, 6),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 9, 7),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 9, 8),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 9, 9),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 9, 10),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 9, 11),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 9, 12),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 9, 13),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 9, 14),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 9, 15),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 9, 16),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 9, 17),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 9, 18),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 9, 19),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 9, 20),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 9, 21),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 9, 22),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 9, 23),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 9, 24),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 9, 25),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 9, 26),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 9, 27),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 9, 28),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 9, 29),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 9, 30),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/2.avif", CDN_URL))],
	},
	// Valley of Triumph observed.
	{
		date: skyDate(2023, 10, 1),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 10, 2),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 10, 3),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 10, 4),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 10, 5),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 10, 6),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 10, 7),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 10, 8),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 10, 9),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 10, 10),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 10, 11),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 10, 12),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 10, 13),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 10, 14),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 10, 15),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 10, 16),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 10, 17),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 10, 18),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 10, 19),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 10, 20),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 10, 21),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 10, 22),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 10, 23),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 10, 24),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 10, 25),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 10, 26),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 10, 27),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 10, 28),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 10, 29),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 10, 30),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 10, 31),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 11, 1),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 11, 2),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 11, 3),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 11, 4),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 11, 5),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 11, 6),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 11, 7),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 11, 8),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 11, 9),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 11, 10),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 11, 11),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 11, 12),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 11, 13),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 11, 14),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 11, 15),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 11, 16),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 11, 17),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 11, 18),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 11, 19),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 11, 20),
		expected: [
			String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2023, 11, 21),
		expected: [
			String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2023, 11, 22),
		expected: [
			String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2023, 11, 23),
		expected: [
			String(new URL("daily_guides/treasure_candles/daylight_prairie/3.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2023, 11, 24),
		expected: [
			String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/hidden_forest/2.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2023, 11, 25),
		expected: [
			String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2023, 11, 26),
		expected: [
			String(new URL("daily_guides/treasure_candles/golden_wasteland/3.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2023, 11, 27),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 11, 28),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 11, 29),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 11, 30),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 12, 1),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 12, 2),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 12, 3),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 12, 4),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 12, 5),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 12, 6),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 12, 7),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 12, 8),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 12, 9),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 12, 10),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 12, 11),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 12, 12),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 12, 13),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 12, 14),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 12, 15),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 12, 16),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 12, 17),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 12, 18),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 12, 19),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 12, 20),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 12, 21),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 12, 22),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 12, 23),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 12, 24),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 12, 25),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 12, 26),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 12, 27),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 12, 28),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 12, 29),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 12, 30),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2023, 12, 31),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 1, 1),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 1, 2),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 1, 3),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 1, 4),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 1, 5),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 1, 6),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 1, 7),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 1, 8),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 1, 9),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 1, 10),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 1, 11),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 1, 12),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 1, 13),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 1, 14),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 1, 15),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 1, 16),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 1, 17),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 1, 18),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 1, 19),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 1, 20),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 1, 21),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 1, 22),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 1, 23),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 1, 24),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 1, 25),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 1, 26),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 1, 27),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 1, 28),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 1, 29),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 1, 30),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 1, 31),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 2, 1),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 2, 2),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 2, 3),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 2, 4),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 2, 5),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 2, 6),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 2, 7),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 2, 8),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 2, 9),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 2, 10),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 2, 11),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 2, 12),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 2, 13),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 2, 14),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 2, 15),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 2, 16),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 2, 17),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 2, 18),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 2, 19),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 2, 20),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 2, 21),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 2, 22),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 2, 23),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 2, 24),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 2, 25),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 2, 26),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 2, 27),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 2, 28),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 2, 29),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 3, 1),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 3, 2),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 3, 3),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 3, 4),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 3, 5),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 3, 6),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 3, 7),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 3, 8),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 3, 9),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 3, 10),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 3, 11),
		expected: [
			String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2024, 3, 12),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 3, 13),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 3, 14),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 3, 15),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 3, 16),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 3, 17),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 3, 18),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 3, 19),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 3, 20),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 3, 21),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 3, 22),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 3, 23),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 3, 24),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 3, 25),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 3, 26),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 3, 27),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 3, 28),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 3, 29),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 3, 30),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 3, 31),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 4, 1),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 4, 2),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 4, 3),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 4, 4),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 4, 5),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 4, 6),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 4, 7),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 4, 8),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 4, 9),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 4, 10),
		expected: [
			String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/daylight_prairie/2.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/hidden_forest/3.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/golden_wasteland/3.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2024, 4, 11),
		expected: [
			String(new URL("daily_guides/treasure_candles/daylight_prairie/2.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/hidden_forest/3.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/golden_wasteland/3.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2024, 4, 12),
		expected: [
			String(new URL("daily_guides/treasure_candles/hidden_forest/3.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/daylight_prairie/2.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/golden_wasteland/3.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2024, 4, 13),
		expected: [
			String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/daylight_prairie/2.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/hidden_forest/3.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/golden_wasteland/3.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2024, 4, 14),
		expected: [
			String(new URL("daily_guides/treasure_candles/golden_wasteland/3.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/daylight_prairie/2.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/hidden_forest/3.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2024, 4, 15),
		expected: [
			String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/daylight_prairie/2.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/hidden_forest/3.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/golden_wasteland/3.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2024, 4, 16),
		expected: [
			String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/daylight_prairie/2.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/hidden_forest/3.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/golden_wasteland/3.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2024, 4, 17),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 4, 18),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 4, 19),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 4, 20),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 4, 21),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 4, 22),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 4, 23),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 4, 24),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 4, 25),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 4, 26),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 4, 27),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 4, 28),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 4, 29),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 4, 30),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 5, 1),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 5, 2),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 5, 3),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 5, 4),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 5, 5),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 5, 6),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 5, 7),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 5, 8),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 5, 9),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 5, 10),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 5, 11),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 5, 12),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 5, 13),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 5, 14),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 5, 15),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 5, 16),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 5, 17),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 5, 18),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 5, 19),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 5, 20),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 5, 21),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 5, 22),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 5, 23),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 5, 24),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 5, 25),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 5, 26),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 5, 27),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 5, 28),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 5, 29),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 5, 30),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 5, 31),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 6, 1),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 6, 2),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 6, 3),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 6, 4),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 6, 5),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 6, 6),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 6, 7),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 6, 8),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 6, 9),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 6, 10),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 6, 11),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 6, 12),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 6, 13),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 6, 14),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 6, 15),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 6, 16),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 6, 17),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 6, 18),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 6, 19),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 6, 20),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 6, 21),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 6, 22),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 6, 23),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 6, 24),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 6, 25),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 6, 26),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 6, 27),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 6, 28),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 6, 29),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 6, 30),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/2.avif", CDN_URL))],
	},
	// Daylight Prairie observed again.
	{
		date: skyDate(2024, 7, 1),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 7, 2),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 7, 3),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 7, 4),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 7, 5),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 7, 6),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 7, 7),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 7, 8),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 7, 9),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 7, 10),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 7, 11),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 7, 12),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 7, 13),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 7, 14),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 7, 15),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 7, 16),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 7, 17),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 7, 18),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 7, 19),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 7, 20),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 7, 21),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 7, 22),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 7, 23),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 7, 24),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 7, 25),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 7, 26),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 7, 27),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 7, 28),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 7, 29),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 7, 30),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 7, 31),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 8, 1),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 8, 2),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 8, 3),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 8, 4),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 8, 5),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 8, 6),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 8, 7),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 8, 8),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 8, 9),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 8, 10),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 8, 11),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 8, 12),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 8, 13),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 8, 14),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 8, 15),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 8, 16),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 8, 17),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 8, 18),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 8, 19),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 8, 20),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 8, 21),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 8, 22),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 8, 23),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 8, 24),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 8, 25),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 8, 26),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 8, 27),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 8, 28),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 8, 29),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 8, 30),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 8, 31),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 9, 1),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 9, 2),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 9, 3),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 9, 4),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 9, 5),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 9, 6),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 9, 7),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 9, 8),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 9, 9),
		expected: [
			String(new URL("daily_guides/treasure_candles/daylight_prairie/3.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2024, 9, 10),
		expected: [
			String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/hidden_forest/2.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2024, 9, 11),
		expected: [
			String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2024, 9, 12),
		expected: [
			String(new URL("daily_guides/treasure_candles/golden_wasteland/3.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2024, 9, 13),
		expected: [
			String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2024, 9, 14),
		expected: [
			String(new URL("daily_guides/treasure_candles/daylight_prairie/2.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/daylight_prairie/3.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2024, 9, 15),
		expected: [
			String(new URL("daily_guides/treasure_candles/hidden_forest/3.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2024, 9, 16),
		expected: [
			String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2024, 9, 17),
		expected: [
			String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2024, 9, 18),
		expected: [
			String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2024, 9, 19),
		expected: [
			String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/daylight_prairie/2.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2024, 9, 20),
		expected: [
			String(new URL("daily_guides/treasure_candles/hidden_forest/2.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/hidden_forest/3.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2024, 9, 21),
		expected: [
			String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2024, 9, 22),
		expected: [
			String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/golden_wasteland/3.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2024, 9, 23),
		expected: [
			String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2024, 9, 24),
		expected: [
			String(new URL("daily_guides/treasure_candles/daylight_prairie/3.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2024, 9, 25),
		expected: [
			String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/hidden_forest/2.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2024, 9, 26),
		expected: [
			String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2024, 9, 27),
		expected: [
			String(new URL("daily_guides/treasure_candles/golden_wasteland/3.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2024, 9, 28),
		expected: [
			String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2024, 9, 29),
		expected: [
			String(new URL("daily_guides/treasure_candles/daylight_prairie/2.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/daylight_prairie/3.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2024, 9, 30),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 10, 1),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 10, 2),
		expected: [
			String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2024, 10, 3),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 10, 4),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 10, 5),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 10, 6),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 10, 7),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 10, 8),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 10, 9),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 10, 10),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 10, 11),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 10, 12),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 10, 13),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 10, 14),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 10, 15),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 10, 16),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 10, 17),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 10, 18),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 10, 19),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 10, 20),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 10, 21),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 10, 22),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 10, 23),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 10, 24),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 10, 25),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 10, 26),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 10, 27),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 10, 28),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 10, 29),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 10, 30),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 10, 31),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 11, 1),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 11, 2),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 11, 3),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 11, 4),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 11, 5),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 11, 6),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 11, 7),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 11, 8),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 11, 9),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 11, 10),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 11, 11),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 11, 12),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 11, 13),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 11, 14),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 11, 15),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 11, 16),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 11, 17),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 11, 18),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 11, 19),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 11, 20),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 11, 21),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 11, 22),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 11, 23),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 11, 24),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 11, 25),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 11, 26),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 11, 27),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 11, 28),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 11, 29),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 11, 30),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 12, 1),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 12, 2),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 12, 3),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 12, 4),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 12, 5),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 12, 6),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 12, 7),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 12, 8),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 12, 9),
		expected: [
			String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/hidden_forest/2.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2024, 12, 10),
		expected: [
			String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2024, 12, 11),
		expected: [
			String(new URL("daily_guides/treasure_candles/golden_wasteland/3.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2024, 12, 12),
		expected: [
			String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2024, 12, 13),
		expected: [
			String(new URL("daily_guides/treasure_candles/daylight_prairie/2.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/daylight_prairie/3.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2024, 12, 14),
		expected: [
			String(new URL("daily_guides/treasure_candles/hidden_forest/3.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2024, 12, 15),
		expected: [
			String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2024, 12, 16),
		expected: [
			String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2024, 12, 17),
		expected: [
			String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2024, 12, 18),
		expected: [
			String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/daylight_prairie/2.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2024, 12, 19),
		expected: [
			String(new URL("daily_guides/treasure_candles/hidden_forest/2.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/hidden_forest/3.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2024, 12, 20),
		expected: [
			String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2024, 12, 21),
		expected: [
			String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/golden_wasteland/3.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2024, 12, 22),
		expected: [
			String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2024, 12, 23),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 12, 24),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 12, 25),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 12, 26),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 12, 27),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 12, 28),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 12, 29),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 12, 30),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2024, 12, 31),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 1, 1),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 1, 2),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 1, 3),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 1, 4),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 1, 5),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 1, 6),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 1, 7),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 1, 8),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 1, 9),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 1, 10),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 1, 11),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 1, 12),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 1, 13),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 1, 14),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 1, 15),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 1, 16),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 1, 17),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 1, 18),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 1, 19),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 1, 20),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 1, 21),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 1, 22),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 1, 23),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 1, 24),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 1, 25),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 1, 26),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 1, 27),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 1, 28),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 1, 29),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 1, 30),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 1, 31),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 2, 1),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 2, 2),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 2, 3),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 2, 4),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 2, 5),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 2, 6),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 2, 7),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 2, 8),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 2, 9),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 2, 10),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 2, 11),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 2, 12),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 2, 13),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 2, 14),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 2, 15),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 2, 16),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 2, 17),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 2, 18),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 2, 19),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 2, 20),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 2, 21),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 2, 22),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 2, 23),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 2, 24),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 2, 25),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 2, 26),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 2, 27),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 2, 28),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 3, 1),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 3, 2),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 3, 3),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 3, 4),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 3, 5),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 3, 6),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 3, 7),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 3, 8),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 3, 9),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 3, 10),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 3, 11),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 3, 12),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 3, 13),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 3, 14),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 3, 15),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 3, 16),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 3, 17),
		expected: [
			String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2025, 3, 18),
		expected: [
			String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/daylight_prairie/3.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2025, 3, 19),
		expected: [
			String(new URL("daily_guides/treasure_candles/hidden_forest/2.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2025, 3, 20),
		expected: [
			String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2025, 3, 21),
		// Abnormally, all three were available.
		expected: [
			String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/golden_wasteland/3.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2025, 3, 22),
		expected: [
			String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2025, 3, 23),
		expected: [
			String(new URL("daily_guides/treasure_candles/daylight_prairie/3.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2025, 3, 24),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 3, 25),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 3, 26),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 3, 27),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 3, 28),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 3, 29),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 3, 30),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 3, 31),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 4, 1),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 4, 2),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 4, 3),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 4, 4),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 4, 5),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 4, 6),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 4, 7),
		expected: [
			String(new URL("daily_guides/treasure_candles/daylight_prairie/3.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2025, 4, 8),
		expected: [
			String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/hidden_forest/2.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2025, 4, 9),
		expected: [
			String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2025, 4, 10),
		expected: [
			String(new URL("daily_guides/treasure_candles/golden_wasteland/3.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2025, 4, 11),
		expected: [
			String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2025, 4, 12),
		expected: [
			String(new URL("daily_guides/treasure_candles/daylight_prairie/2.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/daylight_prairie/3.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2025, 4, 13),
		expected: [
			String(new URL("daily_guides/treasure_candles/hidden_forest/3.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2025, 4, 14),
		expected: [
			String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2025, 4, 15),
		expected: [
			String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2025, 4, 16),
		expected: [
			String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2025, 4, 17),
		expected: [
			String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/daylight_prairie/2.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2025, 4, 18),
		expected: [
			String(new URL("daily_guides/treasure_candles/hidden_forest/2.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/hidden_forest/3.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2025, 4, 19),
		expected: [
			String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2025, 4, 20),
		expected: [
			String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/golden_wasteland/3.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2025, 4, 21),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 4, 22),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 4, 23),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 4, 24),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 4, 25),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 4, 26),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 4, 27),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 4, 28),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 4, 29),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 4, 30),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 5, 1),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 5, 2),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 5, 3),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 5, 4),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 5, 5),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 5, 6),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 5, 7),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 5, 8),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 5, 9),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 5, 10),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 5, 11),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 5, 12),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 5, 13),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 5, 14),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 5, 15),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 5, 16),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 5, 17),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 5, 18),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 5, 19),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 5, 20),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 5, 21),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 5, 22),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 5, 23),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 5, 24),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 5, 25),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 5, 26),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 5, 27),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 5, 28),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 5, 29),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 5, 30),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 5, 31),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 6, 1),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 6, 2),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 6, 3),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 6, 4),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 6, 5),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 6, 6),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 6, 7),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 6, 8),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 6, 9),
		expected: [
			String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2025, 6, 10),
		expected: [
			String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2025, 6, 11),
		expected: [
			String(new URL("daily_guides/treasure_candles/daylight_prairie/2.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/daylight_prairie/3.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2025, 6, 12),
		expected: [
			String(new URL("daily_guides/treasure_candles/hidden_forest/3.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/hidden_forest/2.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2025, 6, 13),
		expected: [
			String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2025, 6, 14),
		expected: [
			String(new URL("daily_guides/treasure_candles/golden_wasteland/3.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2025, 6, 15),
		expected: [
			String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2025, 6, 16),
		expected: [
			String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/daylight_prairie/2.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2025, 6, 17),
		expected: [
			String(new URL("daily_guides/treasure_candles/hidden_forest/2.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2025, 6, 18),
		expected: [
			String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2025, 6, 19),
		expected: [
			String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/golden_wasteland/3.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2025, 6, 20),
		expected: [
			String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2025, 6, 21),
		expected: [
			String(new URL("daily_guides/treasure_candles/daylight_prairie/3.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2025, 6, 22),
		expected: [
			String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/hidden_forest/3.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2025, 6, 23),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 6, 24),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 6, 25),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 6, 26),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 6, 27),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 6, 28),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 6, 29),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 6, 30),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 7, 1),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 7, 2),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 7, 3),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 7, 4),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 7, 5),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 7, 6),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 7, 7),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 7, 8),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 7, 9),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 7, 10),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 7, 11),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 7, 12),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 7, 13),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 7, 14),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 7, 15),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 7, 16),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 7, 17),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 7, 18),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 7, 19),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 7, 20),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 7, 21),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 7, 22),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 7, 23),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 7, 24),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 7, 25),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 7, 26),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 7, 27),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 7, 28),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 7, 29),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 7, 30),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 7, 31),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 8, 1),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 8, 2),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 8, 3),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 8, 4),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 8, 5),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 8, 6),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 8, 7),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 8, 8),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 8, 9),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 8, 10),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 8, 11),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 8, 12),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 8, 13),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 8, 14),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 8, 15),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 8, 16),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 8, 17),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 8, 18),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 8, 19),
		expected: [
			String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2025, 8, 20),
		expected: [
			String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/daylight_prairie/3.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2025, 8, 21),
		expected: [
			String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/hidden_forest/2.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2025, 8, 22),
		expected: [
			String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2025, 8, 23),
		expected: [
			String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2025, 8, 24),
		expected: [
			String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2025, 8, 25),
		expected: [
			String(new URL("daily_guides/treasure_candles/daylight_prairie/3.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/daylight_prairie/2.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2025, 8, 26),
		expected: [
			String(new URL("daily_guides/treasure_candles/hidden_forest/3.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2025, 8, 27),
		expected: [
			String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2025, 8, 28),
		expected: [
			String(new URL("daily_guides/treasure_candles/golden_wasteland/3.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2025, 8, 29),
		expected: [
			String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2025, 8, 30),
		expected: [
			String(new URL("daily_guides/treasure_candles/daylight_prairie/2.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2025, 8, 31),
		expected: [
			String(new URL("daily_guides/treasure_candles/hidden_forest/2.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/hidden_forest/3.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2025, 9, 1),
		expected: [
			String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2025, 9, 2),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 9, 3),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 9, 4),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 9, 5),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 9, 6),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 9, 7),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 9, 8),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 9, 9),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 9, 10),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 9, 11),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 9, 12),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 9, 13),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 9, 14),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 9, 15),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 9, 16),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 9, 17),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 9, 18),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 9, 19),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 9, 20),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 9, 21),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 9, 22),
		expected: [
			String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2025, 9, 23),
		expected: [
			String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2025, 9, 24),
		expected: [
			String(new URL("daily_guides/treasure_candles/daylight_prairie/3.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2025, 9, 25),
		expected: [
			String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/hidden_forest/3.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2025, 9, 26),
		expected: [
			String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2025, 9, 27),
		expected: [
			String(new URL("daily_guides/treasure_candles/golden_wasteland/3.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2025, 9, 28),
		expected: [
			String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2025, 9, 29),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 9, 30),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 10, 1),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 10, 2),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 10, 3),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 10, 4),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 10, 5),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 10, 6),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 10, 7),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 10, 8),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 10, 9),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 10, 10),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 10, 11),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 10, 12),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 10, 13),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 10, 14),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 10, 15),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 10, 16),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 10, 17),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 10, 18),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 10, 19),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 10, 20),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 10, 21),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 10, 22),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 10, 23),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 10, 24),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 10, 25),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 10, 26),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 10, 27),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 10, 28),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 10, 29),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 10, 30),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 10, 31),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 11, 1),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 11, 2),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 11, 3),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 11, 4),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 11, 5),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 11, 6),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 11, 7),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 11, 8),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 11, 9),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 11, 10),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 11, 11),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 11, 12),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 11, 13),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 11, 14),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 11, 15),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 11, 16),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 11, 17),
		expected: [
			String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2025, 11, 18),
		expected: [
			String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/daylight_prairie/3.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2025, 11, 19),
		expected: [
			String(new URL("daily_guides/treasure_candles/hidden_forest/2.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2025, 11, 20),
		expected: [
			String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2025, 11, 21),
		expected: [
			String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2025, 11, 22),
		expected: [
			String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2025, 11, 23),
		expected: [
			String(new URL("daily_guides/treasure_candles/daylight_prairie/3.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/daylight_prairie/2.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2025, 11, 24),
		expected: [
			String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/hidden_forest/3.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2025, 11, 25),
		expected: [
			String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2025, 11, 26),
		expected: [
			String(new URL("daily_guides/treasure_candles/golden_wasteland/3.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2025, 11, 27),
		expected: [
			String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2025, 11, 28),
		expected: [
			String(new URL("daily_guides/treasure_candles/daylight_prairie/2.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2025, 11, 29),
		expected: [
			String(new URL("daily_guides/treasure_candles/hidden_forest/3.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/hidden_forest/2.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2025, 11, 30),
		expected: [
			String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2025, 12, 1),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 12, 2),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 12, 3),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 12, 4),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 12, 5),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 12, 6),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 12, 7),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 12, 8),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 12, 9),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 12, 10),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 12, 11),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 12, 12),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 12, 13),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 12, 14),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 12, 15),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 12, 16),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 12, 17),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 12, 18),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 12, 19),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 12, 20),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 12, 21),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 12, 22),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 12, 23),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 12, 24),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 12, 25),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 12, 26),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 12, 27),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 12, 28),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 12, 29),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 12, 30),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2025, 12, 31),
		expected: [
			String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2026, 1, 1),
		expected: [
			String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2026, 1, 2),
		expected: [
			String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/daylight_prairie/3.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2026, 1, 3),
		expected: [
			String(new URL("daily_guides/treasure_candles/hidden_forest/2.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2026, 1, 4),
		expected: [
			String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2026, 1, 5),
		expected: [
			String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2026, 1, 6),
		expected: [
			String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2026, 1, 7),
		expected: [
			String(new URL("daily_guides/treasure_candles/daylight_prairie/3.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/daylight_prairie/2.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2026, 1, 8),
		expected: [
			String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/hidden_forest/3.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2026, 1, 9),
		expected: [
			String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2026, 1, 10),
		expected: [
			String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/golden_wasteland/3.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2026, 1, 11),
		expected: [
			String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2026, 1, 12),
		expected: [
			String(new URL("daily_guides/treasure_candles/daylight_prairie/2.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2026, 1, 13),
		expected: [
			String(new URL("daily_guides/treasure_candles/hidden_forest/3.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/hidden_forest/2.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2026, 1, 14),
		expected: [
			String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2026, 1, 15),
		expected: [
			String(new URL("daily_guides/treasure_candles/golden_wasteland/3.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2026, 1, 16),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 1, 17),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 1, 18),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 1, 19),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 1, 20),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 1, 21),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 1, 22),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 1, 23),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 1, 24),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 1, 25),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 1, 26),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 1, 27),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 1, 28),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 1, 29),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 1, 30),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 1, 31),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 2, 1),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 2, 2),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 2, 3),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 2, 4),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 2, 5),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 2, 6),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 2, 7),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 2, 8),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 2, 9),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 2, 10),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 2, 11),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 2, 12),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 2, 13),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 2, 14),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 2, 15),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 2, 16),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 2, 17),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 2, 18),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 2, 19),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 2, 20),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 2, 21),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 2, 22),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 2, 23),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 2, 24),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 2, 25),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 2, 26),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 2, 27),
		expected: [
			String(new URL("daily_guides/treasure_candles/hidden_forest/3.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2026, 2, 28),
		expected: [
			String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2026, 3, 1),
		expected: [
			String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2026, 3, 2),
		expected: [
			String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2026, 3, 3),
		expected: [
			String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/daylight_prairie/3.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2026, 3, 4),
		expected: [
			String(new URL("daily_guides/treasure_candles/hidden_forest/2.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2026, 3, 5),
		expected: [
			String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2026, 3, 6),
		expected: [
			String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/golden_wasteland/3.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2026, 3, 7),
		expected: [
			String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2026, 3, 8),
		expected: [
			String(new URL("daily_guides/treasure_candles/daylight_prairie/3.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2026, 3, 9),
		expected: [
			String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/hidden_forest/2.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2026, 3, 10),
		expected: [
			String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2026, 3, 11),
		expected: [
			String(new URL("daily_guides/treasure_candles/golden_wasteland/3.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2026, 3, 12),
		expected: [
			String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2026, 3, 13),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 3, 14),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 3, 15),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 3, 16),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 3, 17),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 3, 18),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 3, 19),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 3, 20),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 3, 21),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 3, 22),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 3, 23),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 3, 24),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 3, 25),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 3, 26),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 3, 27),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 3, 28),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 3, 29),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 3, 30),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 3, 31),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 4, 1),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 4, 2),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 4, 3),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 4, 4),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 4, 5),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 4, 6),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 4, 7),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 4, 8),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 4, 9),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 4, 10),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 4, 11),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 4, 12),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 4, 13),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 4, 14),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 4, 15),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 4, 16),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 4, 17),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 4, 18),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 4, 19),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 4, 20),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 4, 21),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 4, 22),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 4, 23),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 4, 24),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 4, 25),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 4, 26),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 4, 27),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 4, 28),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 4, 29),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 4, 30),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 5, 1),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 5, 2),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 5, 3),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 5, 4),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 5, 5),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 5, 6),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 5, 7),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 5, 8),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 5, 9),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 5, 10),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 5, 11),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 5, 12),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 5, 13),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 5, 14),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 5, 15),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 5, 16),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 5, 17),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 5, 18),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 5, 19),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 5, 20),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 5, 21),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 5, 22),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 5, 23),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 5, 24),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 5, 25),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 5, 26),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 5, 27),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 5, 28),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 5, 29),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 5, 30),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 5, 31),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 6, 1),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 6, 2),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 6, 3),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 6, 4),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 6, 5),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 6, 6),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 6, 7),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 6, 8),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 6, 9),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 6, 10),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 6, 11),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 6, 12),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 6, 13),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 6, 14),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 6, 15),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 6, 16),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 6, 17),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 6, 18),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 6, 19),
		expected: [
			String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2026, 6, 20),
		expected: [
			String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2026, 6, 21),
		expected: [
			String(new URL("daily_guides/treasure_candles/daylight_prairie/3.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/daylight_prairie/2.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2026, 6, 22),
		expected: [
			String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/hidden_forest/3.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2026, 6, 23),
		expected: [
			String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2026, 6, 24),
		expected: [
			String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/golden_wasteland/3.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2026, 6, 25),
		expected: [
			String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2026, 6, 26),
		expected: [
			String(new URL("daily_guides/treasure_candles/daylight_prairie/2.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2026, 6, 27),
		expected: [
			String(new URL("daily_guides/treasure_candles/hidden_forest/3.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/hidden_forest/2.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2026, 6, 28),
		expected: [
			String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2026, 6, 29),
		expected: [
			String(new URL("daily_guides/treasure_candles/golden_wasteland/3.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2026, 6, 30),
		expected: [
			String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2026, 7, 1),
		expected: [
			String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/daylight_prairie/3.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2026, 7, 2),
		expected: [
			String(new URL("daily_guides/treasure_candles/hidden_forest/2.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2026, 7, 3),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 7, 4),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 7, 5),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 7, 6),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 7, 7),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 7, 8),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 7, 9),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 7, 10),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 7, 11),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 7, 12),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 7, 13),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 7, 14),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 7, 15),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 7, 16),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 7, 17),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 7, 18),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 7, 19),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 7, 20),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 7, 21),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 7, 22),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 7, 23),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 7, 24),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 7, 25),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 7, 26),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 7, 27),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 7, 28),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 7, 29),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 7, 30),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 7, 31),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 8, 1),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 8, 2),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 8, 3),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 8, 4),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 8, 5),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 8, 6),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 8, 7),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 8, 8),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 8, 9),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 8, 10),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 8, 11),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 8, 12),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 8, 13),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 8, 14),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 8, 15),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 8, 16),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 8, 17),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 8, 18),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 8, 19),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 8, 20),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 8, 21),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 8, 22),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 8, 23),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 8, 24),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 8, 25),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 8, 26),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 8, 27),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 8, 28),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 8, 29),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 8, 30),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 8, 31),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 9, 1),
		expected: [
			String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2026, 9, 2),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 9, 3),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 9, 4),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 9, 5),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 9, 6),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 9, 7),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 9, 8),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 9, 9),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 9, 10),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 9, 11),
		expected: [
			String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2026, 9, 12),
		expected: [
			String(new URL("daily_guides/treasure_candles/golden_wasteland/3.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2026, 9, 13),
		expected: [
			String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2026, 9, 14),
		expected: [
			String(new URL("daily_guides/treasure_candles/daylight_prairie/2.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2026, 9, 15),
		expected: [
			String(new URL("daily_guides/treasure_candles/hidden_forest/3.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/hidden_forest/2.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2026, 9, 16),
		expected: [
			String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2026, 9, 17),
		expected: [
			String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2026, 9, 18),
		expected: [
			String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2026, 9, 19),
		expected: [
			String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/daylight_prairie/3.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2026, 9, 20),
		expected: [
			String(new URL("daily_guides/treasure_candles/hidden_forest/2.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2026, 9, 21),
		expected: [
			String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2026, 9, 22),
		expected: [
			String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/golden_wasteland/3.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2026, 9, 23),
		expected: [
			String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2026, 9, 24),
		expected: [
			String(new URL("daily_guides/treasure_candles/daylight_prairie/3.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/daylight_prairie/2.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2026, 9, 25),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 9, 26),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 9, 27),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 9, 28),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 9, 29),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 9, 30),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 10, 1),
		expected: [
			String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2026, 10, 2),
		expected: [
			String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2026, 10, 3),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 10, 4),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 10, 5),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 10, 6),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 10, 7),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 10, 8),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 10, 9),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 10, 10),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 10, 11),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 10, 12),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 10, 13),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 10, 14),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 10, 15),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 10, 16),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 10, 17),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 10, 18),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 10, 19),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 10, 20),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 10, 21),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 10, 22),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 10, 23),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 10, 24),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 10, 25),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 10, 26),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 10, 27),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 10, 28),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 10, 29),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 10, 30),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 10, 31),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 11, 1),
		expected: [],
	},
	{
		date: skyDate(2026, 11, 2),
		// Came back at around 11:32 PT.
		// https://canary.discord.com/channels/575762611111592007/575827782144098304/1566897886887944323
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 11, 3),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 11, 4),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 11, 5),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 11, 6),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 11, 7),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 11, 8),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 11, 9),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 11, 10),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 11, 11),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 11, 12),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 11, 13),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 11, 14),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 11, 15),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 11, 16),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 11, 17),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 11, 18),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 11, 19),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 11, 20),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 11, 21),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 11, 22),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 11, 23),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 11, 24),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 11, 25),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 11, 26),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 11, 27),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 11, 28),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 11, 29),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 11, 30),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 12, 1),
		expected: [
			String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2026, 12, 2),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 12, 3),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 12, 4),
		expected: [
			String(new URL("daily_guides/treasure_candles/hidden_forest/2.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2026, 12, 5),
		expected: [
			String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2026, 12, 6),
		expected: [
			String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2026, 12, 7),
		expected: [
			String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2026, 12, 8),
		expected: [
			String(new URL("daily_guides/treasure_candles/daylight_prairie/3.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2026, 12, 9),
		expected: [
			String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/hidden_forest/3.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2026, 12, 10),
		expected: [
			String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2026, 12, 11),
		expected: [
			String(new URL("daily_guides/treasure_candles/golden_wasteland/3.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2026, 12, 12),
		expected: [
			String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2026, 12, 13),
		expected: [
			String(new URL("daily_guides/treasure_candles/daylight_prairie/2.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/daylight_prairie/3.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2026, 12, 14),
		expected: [
			String(new URL("daily_guides/treasure_candles/hidden_forest/3.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/hidden_forest/2.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2026, 12, 15),
		expected: [
			String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2026, 12, 16),
		expected: [
			String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/golden_wasteland/3.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2026, 12, 17),
		expected: [
			String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL)),
		],
	},
	{
		date: skyDate(2026, 12, 18),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 12, 19),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 12, 20),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 12, 21),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 12, 22),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 12, 23),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 12, 24),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 12, 25),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 12, 26),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 12, 27),
		expected: [String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 12, 28),
		expected: [String(new URL("daily_guides/treasure_candles/daylight_prairie/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 12, 29),
		expected: [String(new URL("daily_guides/treasure_candles/hidden_forest/3.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 12, 30),
		expected: [String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL))],
	},
	{
		date: skyDate(2026, 12, 31),
		expected: [String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL))],
	},
	{
		date: skyDate(2027, 1, 1),
		expected: [
			String(new URL("daily_guides/treasure_candles/daylight_prairie/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/daylight_prairie/2.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/daylight_prairie/3.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/hidden_forest/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/hidden_forest/2.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/hidden_forest/3.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/valley_of_triumph/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/valley_of_triumph/2.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/golden_wasteland/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/golden_wasteland/3.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/vault_of_knowledge/1.avif", CDN_URL)),
			String(new URL("daily_guides/treasure_candles/vault_of_knowledge/2.avif", CDN_URL)),
		],
	},
] as const;

function scheduleTestDates(reset: Temporal.ZonedDateTime) {
	const oneOClock = reset.with({ hour: 1 });

	return [
		reset,
		oneOClock.subtract({ nanoseconds: 1 }),
		oneOClock,
		reset.add({ hours: 2 }),
		reset.with({ hour: 12 }),
		reset.add({ days: 1 }).subtract({ nanoseconds: 1 }),
	].flatMap((date) => [date, date.withTimeZone("UTC")]);
}

function assertTreasureCandleSchedule(
	date: Temporal.ZonedDateTime,
	expected: readonly {
		layout: string;
		availableFrom?: Temporal.ZonedDateTime;
		unavailableAt?: Temporal.ZonedDateTime;
	}[],
) {
	const actual = treasureCandles(date);
	const message = date.toString();
	const expectedURLs = expected.map(({ layout }) =>
		String(new URL(`daily_guides/treasure_candles/${layout}.avif`, CDN_URL)),
	);

	deepEqual(
		actual.map(({ url }) => url),
		expectedURLs,
		message,
	);

	for (const [index, expectedCandle] of expected.entries()) {
		const candle = actual[index]!;

		if (!expectedCandle.availableFrom && !expectedCandle.unavailableAt) {
			deepEqual(candle, { url: expectedURLs[index] }, message);
			continue;
		}

		for (const key of ["availableFrom", "unavailableAt"] as const) {
			const timestamp = expectedCandle[key];

			if (timestamp) {
				ok(candle[key]?.equals(timestamp), `${message}: candle ${index} ${key}`);
			} else {
				ok(!Object.hasOwn(candle, key), `${message}: candle ${index} omits ${key}`);
			}
		}
	}
}

test("Treasure candles rotations.", async (t) => {
	for (const { date, expected } of EXPECTED_ROTATIONS) {
		await t.test(date.toPlainDate().toString(), () => {
			deepEqual(
				treasureCandles(date).map(({ url }) => url),
				expected,
			);
		});
	}
});

test("Spring carryover precedes today's candles with its first-hour availability.", () => {
	const scenarios = [
		{
			reset: skyDate(2023, 3, 13),
			today: ["vault_of_knowledge/1", "vault_of_knowledge/2"],
			previous: ["golden_wasteland/3", "golden_wasteland/1"],
		},
		{
			reset: skyDate(2024, 3, 11),
			today: ["vault_of_knowledge/1"],
			previous: ["golden_wasteland/1"],
		},
	];

	for (const { reset, today, previous } of scenarios) {
		const expected = [
			...previous.map((layout) => ({
				layout,
				availableFrom: reset.subtract({ days: 1 }),
				unavailableAt: reset.add({ hours: 1 }),
			})),
			...today.map((layout) => ({ layout })),
		];

		for (const date of scheduleTestDates(reset)) {
			assertTreasureCandleSchedule(date, expected);
		}
	}
});

test("Autumn schedules retain the scheduled layouts and their 01:00 availability.", () => {
	const scenarios = [
		{ reset: skyDate(2023, 11, 6), layouts: ["golden_wasteland/1"] },
		{ reset: skyDate(2024, 11, 4), layouts: ["hidden_forest/2"] },
	];

	for (const { reset, layouts } of scenarios) {
		const expected = layouts.map((layout) => ({
			layout,
			availableFrom: reset.add({ hours: 1 }),
		}));

		for (const date of scheduleTestDates(reset)) {
			assertTreasureCandleSchedule(date, expected);
		}
	}
});

test("Days adjacent to historical daylight-saving anomalies keep ordinary schedules.", () => {
	const scenarios = [
		{ reset: skyDate(2023, 3, 12), layouts: ["golden_wasteland/3", "golden_wasteland/1"] },
		{ reset: skyDate(2023, 3, 14), layouts: ["daylight_prairie/2", "daylight_prairie/3"] },
		{ reset: skyDate(2024, 3, 10), layouts: ["golden_wasteland/1"] },
		{ reset: skyDate(2024, 3, 12), layouts: ["daylight_prairie/2"] },
		{ reset: skyDate(2023, 11, 5), layouts: ["valley_of_triumph/2"] },
		{ reset: skyDate(2023, 11, 7), layouts: ["vault_of_knowledge/2"] },
		{ reset: skyDate(2024, 11, 3), layouts: ["daylight_prairie/1"] },
		{ reset: skyDate(2024, 11, 5), layouts: ["valley_of_triumph/2"] },
	];

	for (const { reset, layouts } of scenarios) {
		for (const date of scheduleTestDates(reset)) {
			assertTreasureCandleSchedule(
				date,
				layouts.map((layout) => ({ layout })),
			);
		}
	}
});

test("Daylight-saving availability anomalies no longer apply from 2025.", () => {
	const scenarios = [
		{ reset: skyDate(2025, 3, 10), layouts: ["valley_of_triumph/1"] },
		{ reset: skyDate(2025, 11, 3), layouts: ["daylight_prairie/1"] },
		{ reset: skyDate(2026, 3, 9), layouts: ["hidden_forest/1", "hidden_forest/2"] },
	];

	for (const { reset, layouts } of scenarios) {
		for (const date of scheduleTestDates(reset)) {
			assertTreasureCandleSchedule(
				date,
				layouts.map((layout) => ({ layout })),
			);
		}
	}
});

test("Treasure candle realm anchors change at the Sky reset.", () => {
	const boundaries = [
		{
			reset: skyDate(2023, 7, 1),
			before: "golden_wasteland/3",
			after: "daylight_prairie/1",
		},
		{
			reset: skyDate(2023, 7, 12),
			before: "daylight_prairie/2",
			after: "daylight_prairie/2",
		},
		{
			reset: skyDate(2023, 10, 1),
			before: "daylight_prairie/2",
			after: "valley_of_triumph/2",
		},
		{
			reset: skyDate(2024, 7, 1),
			before: "daylight_prairie/2",
			after: "daylight_prairie/1",
		},
	];

	for (const { reset, before, after } of boundaries) {
		const beforeReset = reset.subtract({ nanoseconds: 1 });

		for (const date of [beforeReset, beforeReset.withTimeZone("UTC")]) {
			deepEqual(
				treasureCandles(date).map(({ url }) => url),
				[String(new URL(`daily_guides/treasure_candles/${before}.avif`, CDN_URL))],
				date.toString(),
			);
		}

		for (const date of [reset, reset.withTimeZone("UTC")]) {
			deepEqual(
				treasureCandles(date).map(({ url }) => url),
				[String(new URL(`daily_guides/treasure_candles/${after}.avif`, CDN_URL))],
				date.toString(),
			);
		}
	}
});

test("The first treasure candle realm anchor applies at the Sky reset.", () => {
	const start = skyDate(2023, 1, 1);

	for (const date of [start, start.withTimeZone("UTC")]) {
		deepEqual(
			treasureCandles(date).map(({ url }) => url),
			[String(new URL("daily_guides/treasure_candles/golden_wasteland/2.avif", CDN_URL))],
		);
	}
});

test("Dates before the first treasure candle anchor project its cycle backwards.", () => {
	const projections = [
		{ date: skyDate(2020, 1, 1), layout: "valley_of_triumph/2" },
		{ date: skyDate(2022, 12, 22), layout: "golden_wasteland/1" },
		{ date: skyDate(2022, 12, 23), layout: "vault_of_knowledge/1" },
		{ date: skyDate(2022, 12, 24), layout: "daylight_prairie/3" },
		{ date: skyDate(2022, 12, 25), layout: "hidden_forest/1" },
		{ date: skyDate(2022, 12, 26), layout: "valley_of_triumph/1" },
		{ date: skyDate(2022, 12, 31, 23, 59, 59), layout: "valley_of_triumph/2" },
	];

	for (const { date, layout } of projections) {
		const expected = [String(new URL(`daily_guides/treasure_candles/${layout}.avif`, CDN_URL))];
		deepEqual(
			treasureCandles(date).map(({ url }) => url),
			expected,
			date.toString(),
		);
		deepEqual(
			treasureCandles(date.withTimeZone("UTC")).map(({ url }) => url),
			expected,
			date.toString(),
		);
	}
});

test("Double treasure candle configurations are positive and chronological.", () => {
	for (const [index, configuration] of TREASURE_CANDLES_DOUBLE_CONFIGURATIONS.entries()) {
		ok(
			Temporal.ZonedDateTime.compare(configuration.start, configuration.end) < 0,
			`Expected double treasure candle configuration ${index} to end after it starts.`,
		);

		const next = TREASURE_CANDLES_DOUBLE_CONFIGURATIONS[index + 1];

		if (next) {
			ok(
				Temporal.ZonedDateTime.compare(configuration.end, next.start) <= 0,
				`Expected double treasure candle configuration ${index} to end before the next one starts.`,
			);
		}
	}
});
