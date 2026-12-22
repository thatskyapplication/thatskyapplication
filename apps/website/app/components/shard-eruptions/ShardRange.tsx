import { useTranslation } from "react-i18next";
import { Link } from "react-router";
import { ChevronLeftIcon, ChevronRightIcon } from "~/components/InterfaceIcons.js";
import { type ShardFilters, shardPath } from "~/utility/shard-eruptions.js";

export function ShardRange({
	page,
	minimumPage,
	maximumPage,
	range,
	filters,
}: {
	page: number;
	minimumPage: number;
	maximumPage: number;
	range: string;
	filters: ShardFilters;
}) {
	const { t } = useTranslation();
	const controls = [-1, 1].map((step) => {
		const target = page + step;
		const disabled = target < minimumPage || target > maximumPage;
		const label = t(step === 1 ? "pagination.go-to-next-page" : "pagination.go-to-previous-page", {
			ns: "general",
		});
		const Icon = step === 1 ? ChevronRightIcon : ChevronLeftIcon;
		const icon = <Icon className="size-4 rtl:rotate-180" />;
		return disabled ? (
			<button
				aria-label={label}
				className="flex size-9 items-center justify-center opacity-35"
				disabled
				key={step}
				type="button"
			>
				{icon}
			</button>
		) : (
			<Link
				aria-label={label}
				className="flex size-9 items-center justify-center rounded-lg transition-colors hover:bg-black/5 focus-visible:outline-blue-500 dark:hover:bg-white/10"
				key={step}
				to={shardPath({ page: target }, filters)}
			>
				{icon}
			</Link>
		);
	});

	return (
		<nav
			aria-label={t("pagination.dates-label", { ns: "general" })}
			className="flex items-center justify-between gap-1"
		>
			{controls[0]}
			<span
				aria-live="polite"
				className="text-center text-base font-semibold tabular-nums sm:text-lg"
			>
				{range}
			</span>
			{controls[1]}
		</nav>
	);
}
