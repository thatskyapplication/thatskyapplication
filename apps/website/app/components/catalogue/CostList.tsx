import { useTranslation } from "react-i18next";
import { type CostEntry, costEntryEmoji } from "@thatskyapplication/utility";
import { EmojiIcon } from "~/components/EmojiIcon.js";
import { EMOJIS } from "~/utility/emojis.js";

function costEntryKey(entry: CostEntry) {
	return `${entry.type}-${"seasonId" in entry ? entry.seasonId : "eventId" in entry ? entry.eventId : 0}`;
}

export const COST_ENTRY_NAME_KEYS = {
	money: "money",
	candles: "candles",
	hearts: "hearts",
	ascendedCandles: "ascended-candles",
	loyalty: "loyalty-points",
	seasonalCandles: "seasonal-candles",
	seasonalHearts: "seasonal-hearts",
	eventTickets: "event-tickets",
} as const satisfies Record<CostEntry["type"], string>;

export function CostList({ costs, locale }: { costs: readonly CostEntry[]; locale: string }) {
	const { t } = useTranslation();

	if (costs.length === 0) {
		return null;
	}

	return (
		<span className="inline-flex flex-wrap items-center gap-x-3 gap-y-1">
			{costs.map((entry) => {
				if (entry.type === "money") {
					return (
						<span key={costEntryKey(entry)}>
							{`$${entry.amount.toLocaleString(locale, { minimumFractionDigits: 2 })}`}
						</span>
					);
				}

				const emoji = costEntryEmoji(entry, EMOJIS);

				return (
					<span className="inline-flex items-center gap-1" key={costEntryKey(entry)}>
						{emoji ? (
							<EmojiIcon
								emoji={emoji}
								label={t(COST_ENTRY_NAME_KEYS[entry.type], { ns: "general" })}
							/>
						) : null}
						<span>{entry.amount.toLocaleString(locale)}</span>
					</span>
				);
			})}
		</span>
	);
}
