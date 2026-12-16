import { catalogueSpiritItems, KINGDOM } from "@thatskyapplication/utility";
import { EverythingButton } from "./EverythingButton";
import { FriendshipTreeCarousel } from "./FriendshipTreeCarousel";
import { RemainingCostList } from "./RemainingCostList";
import { SpiritTreeColumn } from "./SpiritTreeColumn";

export function EldersView({
	data,
	locale,
	showEverythingButton,
}: {
	data: ReadonlySet<number>;
	locale: string;
	showEverythingButton: boolean;
}) {
	const items = catalogueSpiritItems(KINGDOM.elderSpirits.values());
	const spiritTreeColumns = [];

	for (const spirit of KINGDOM.elderSpirits.values()) {
		if (spirit.displayFriendshipTree.length === 0) {
			continue;
		}

		spiritTreeColumns.push(
			<SpiritTreeColumn data={data} key={spirit.id} locale={locale} spirit={spirit} />,
		);
	}

	return (
		<>
			<RemainingCostList data={data} items={items} locale={locale} />

			<FriendshipTreeCarousel>{spiritTreeColumns}</FriendshipTreeCarousel>

			{showEverythingButton && <EverythingButton data={data} items={items} />}
		</>
	);
}
