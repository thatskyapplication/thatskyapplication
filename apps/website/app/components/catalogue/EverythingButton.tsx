import { useTranslation } from "react-i18next";
import { useFetcher } from "react-router";
import {
	catalogueComplete,
	catalogueProgress,
	type Item,
	resolveAllCosmeticsFromItems,
} from "@thatskyapplication/utility";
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
			<button
				className="inline-flex w-fit items-center gap-2 rounded-md bg-green-600 px-3 py-1.5 text-sm font-medium text-white transition-colors hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
				disabled={catalogueComplete(progress) || fetcher.state !== "idle"}
				type="submit"
			>
				<EmojiIcon emoji={MISCELLANEOUS_EMOJIS.ConstellationFlag} />
				{t("catalogue.i-have-everything-button-label", { ns: "features" })}
			</button>
		</fetcher.Form>
	);
}
