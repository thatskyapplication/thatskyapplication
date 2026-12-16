import { clsx } from "clsx";
import type { Item } from "@thatskyapplication/utility";
import { CARD_CLASS } from "~/utility/catalogue.js";
import { SUBSECTION_HEADING_CLASS } from "~/utility/styles.js";
import { EverythingButton } from "./EverythingButton";
import { ItemChecklist } from "./ItemChecklist";
import { RemainingCostList } from "./RemainingCostList";

export function CollectionView({
	collection,
	data,
	featured,
	locale,
	showEverythingButton,
}: {
	collection: { readonly items: readonly Item[] };
	data: ReadonlySet<number>;
	featured?: { items: readonly Item[]; title: string };
	locale: string;
	showEverythingButton: boolean;
}) {
	return (
		<>
			<RemainingCostList data={data} items={collection.items} locale={locale} />

			{featured && featured.items.length > 0 && (
				<div className={CARD_CLASS}>
					<h2 className={clsx(SUBSECTION_HEADING_CLASS, "mb-2")}>{featured.title}</h2>
					<ItemChecklist data={data} items={featured.items} locale={locale} />
				</div>
			)}

			<ItemChecklist data={data} items={collection.items} locale={locale} />

			{showEverythingButton && <EverythingButton data={data} items={collection.items} />}
		</>
	);
}
