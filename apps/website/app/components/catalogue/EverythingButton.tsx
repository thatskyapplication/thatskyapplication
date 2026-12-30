import { useTranslation } from "react-i18next";
import { useFetcher } from "react-router";
import {
	catalogueComplete,
	catalogueProgress,
	type Item,
	resolveAllCosmeticsFromItems,
} from "@thatskyapplication/utility";
import { ActionButton } from "~/components/ActionButton.js";
import { EmojiIcon } from "~/components/EmojiIcon.js";
import { MISCELLANEOUS_EMOJIS } from "~/utility/emojis.js";

export function EverythingButton({
	data,
	items,
}: {
	data: ReadonlySet<number>;
	items: readonly Item[];
}) {
	const fetcher = useFetcher();
	const { t } = useTranslation();
	const progress = catalogueProgress(items, data);

	if (progress.total === 0) {
		return null;
	}

	return (
		<fetcher.Form method="post">
			<input name="intent" type="hidden" value="set-items" />
			<input name="owned" type="hidden" value="true" />
			<input
				name="cosmetics"
				type="hidden"
				value={JSON.stringify(resolveAllCosmeticsFromItems(items))}
			/>
			<ActionButton
				disabled={catalogueComplete(progress) || fetcher.state !== "idle"}
				size="small"
				type="submit"
				variant="primary"
			>
				<EmojiIcon emoji={MISCELLANEOUS_EMOJIS.ConstellationFlag} />
				{t("catalogue.i-have-everything-button-label", { ns: "features" })}
			</ActionButton>
		</fetcher.Form>
	);
}
