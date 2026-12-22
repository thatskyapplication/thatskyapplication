import { useTranslation } from "react-i18next";
import { ShardEruptionsIcon } from "~/components/SkyIcons.js";
import { NO_SHARD_FILTERS, type ShardFilters } from "~/utility/shard-eruptions.js";

export function ShardEmpty({
	filters,
	onChange,
}: {
	filters: ShardFilters;
	onChange: (filters: ShardFilters) => void;
}) {
	const { t } = useTranslation();
	const { types, memories } = filters;
	const incompatible = memories.length > 0 && types.length > 0 && !types.includes("dangerous");

	return (
		<div className="flex flex-col items-center gap-3 rounded-2xl border border-gray-200 bg-white p-5 text-center text-sm shadow-sm dark:border-gray-700 dark:bg-gray-900">
			<ShardEruptionsIcon className="size-8 text-gray-400" />
			<div role="status">
				<p className="font-semibold">{t("shard-eruption.no-matches", { ns: "features" })}</p>
				{incompatible && (
					<p className="mt-1 text-gray-600 dark:text-gray-300">
						{t("shard-eruption.memories-require-dangerous", { ns: "features" })}
					</p>
				)}
			</div>
			{incompatible ? (
				<div className="flex flex-wrap justify-center gap-x-4">
					<button
						className="regular-link min-h-9 font-medium"
						onClick={() => onChange({ memories, types: [...types, "dangerous"] })}
						type="button"
					>
						{t("shard-eruption.include-dangerous", { ns: "features" })}
					</button>
					<button
						className="regular-link min-h-9 font-medium"
						onClick={() => onChange({ types, memories: [] })}
						type="button"
					>
						{t("shard-eruption.clear-memories", { ns: "features" })}
					</button>
				</div>
			) : (
				<button
					className="regular-link min-h-9 font-medium"
					onClick={() => onChange(NO_SHARD_FILTERS)}
					type="button"
				>
					{t("shard-eruption.reset-filters", { ns: "features" })}
				</button>
			)}
		</div>
	);
}
