import { useTranslation } from "react-i18next";
import { SHARD_MEMORY_VALUES } from "@thatskyapplication/utility";
import { EmojiIcon } from "~/components/EmojiIcon.js";
import { MISCELLANEOUS_EMOJIS } from "~/utility/emojis.js";
import {
	NO_SHARD_FILTERS,
	SHARD_DAY_TYPES,
	type ShardFilters as Filters,
} from "~/utility/shard-eruptions.js";
import { ShardFilterToggle } from "./ShardFilterToggle.js";

const SHARD_DAY_EMOJIS = {
	"no-eruption": MISCELLANEOUS_EMOJIS.NoShard,
	regular: MISCELLANEOUS_EMOJIS.ShardRegular,
	dangerous: MISCELLANEOUS_EMOJIS.ShardStrong,
} as const;

function toggle<T>(values: readonly T[], value: T) {
	return values.includes(value) ? values.filter((item) => item !== value) : [...values, value];
}

export function ShardFilters({
	filters: { types, memories },
	onChange,
}: {
	filters: Filters;
	onChange: (filters: Filters) => void;
}) {
	const { t } = useTranslation();
	return (
		<div className="flex flex-col gap-2">
			<div
				aria-label={t("shard-eruption.day-type", { ns: "features" })}
				className="flex flex-wrap gap-1.5 max-[384px]:gap-1"
				role="group"
			>
				{SHARD_DAY_TYPES.map((type) => (
					<ShardFilterToggle
						key={type}
						onToggle={() => onChange({ types: toggle(types, type), memories })}
						selected={types.includes(type)}
					>
						<EmojiIcon emoji={SHARD_DAY_EMOJIS[type]} />
						{t(`shard-eruption.${type}`, { ns: "features" })}
					</ShardFilterToggle>
				))}
			</div>
			<div
				aria-label={t("shard-eruption.memories", { ns: "features" })}
				className="flex flex-wrap items-center gap-1.5"
				role="group"
			>
				{SHARD_MEMORY_VALUES.map((memory) => (
					<ShardFilterToggle
						key={memory}
						onToggle={() => onChange({ types, memories: toggle(memories, memory) })}
						selected={memories.includes(memory)}
					>
						{t(`shard-memories.${memory}`, { ns: "general" })}
					</ShardFilterToggle>
				))}
				{(types.length > 0 || memories.length > 0) && (
					<button
						className="regular-link ms-auto min-h-8 px-1 text-sm"
						onClick={() => onChange(NO_SHARD_FILTERS)}
						type="button"
					>
						{t("shard-eruption.reset-filters", { ns: "features" })}
					</button>
				)}
			</div>
		</div>
	);
}
