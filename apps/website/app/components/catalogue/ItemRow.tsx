import { clsx } from "clsx";
import { useTranslation } from "react-i18next";
import { type Item, itemName, sumCosts } from "@thatskyapplication/utility";
import { EmojiIcon } from "~/components/EmojiIcon.js";
import { Tooltip } from "~/components/Tooltip";
import { useItemOwnership } from "~/hooks/use-item-ownership.js";
import { CosmeticToEmoji, itemEmoji, MISCELLANEOUS_EMOJIS } from "~/utility/emojis.js";
import { COMPLETE_CARD_CLASS } from "~/utility/styles.js";
import { CostList } from "./CostList";

export function ItemRow({
	data,
	item,
	locale,
}: {
	data: ReadonlySet<number>;
	item: Item;
	locale: string;
}) {
	const { t } = useTranslation();
	const { owned, toggle } = useItemOwnership(item, data);
	const emoji = itemEmoji(item);
	const costs = item.cost ? sumCosts([item.cost]) : [];
	const otherCosmetics = item.cosmetics.filter((cosmetic) => cosmetic !== item.cosmeticDisplay);

	return (
		<label
			className={clsx(
				"flex cursor-pointer items-center gap-3 rounded-lg border p-3 transition-colors",
				owned
					? COMPLETE_CARD_CLASS
					: "border-gray-200 bg-gray-100 hover:bg-gray-100/50 dark:border-gray-700 dark:bg-gray-900 dark:hover:bg-gray-900/50",
			)}
		>
			<input
				checked={owned}
				className="button-focus size-4 shrink-0 accent-green-600"
				onChange={toggle}
				type="checkbox"
			/>
			{emoji ? <EmojiIcon className="h-6 w-6" emoji={emoji} /> : null}
			<span className="flex min-w-0 flex-1 flex-col gap-1">
				<span className="text-sm text-gray-900 dark:text-gray-100">{itemName(item, t)}</span>
				{otherCosmetics.length > 0 && (
					<span className="flex flex-wrap gap-1">
						{otherCosmetics.map((cosmetic) => {
							const name = t(`cosmetic-names.${cosmetic}`, { ns: "general" });

							return (
								<Tooltip content={name} key={cosmetic}>
									<span aria-label={name} role="img">
										<EmojiIcon
											className="h-5 w-5"
											emoji={CosmeticToEmoji[cosmetic] ?? MISCELLANEOUS_EMOJIS.QuestionMark}
										/>
									</span>
								</Tooltip>
							);
						})}
					</span>
				)}
			</span>
			<span className="text-sm text-gray-600 dark:text-gray-400">
				<CostList costs={costs} locale={locale} />
			</span>
		</label>
	);
}
