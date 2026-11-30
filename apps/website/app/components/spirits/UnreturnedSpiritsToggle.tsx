import { Field } from "@base-ui/react/field";
import { Switch } from "@base-ui/react/switch";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";
import { SWITCH_CLASS, SWITCH_THUMB_CLASS } from "~/utility/styles.js";

export function UnreturnedSpiritsToggle({
	excludeUnreturned,
	search,
}: {
	excludeUnreturned: boolean;
	search: string;
}) {
	const { t } = useTranslation();
	const navigate = useNavigate();

	return (
		<Field.Root className="flex w-fit items-center gap-2">
			<Switch.Root
				checked={excludeUnreturned}
				className={SWITCH_CLASS}
				onCheckedChange={(checked) => {
					void navigate(checked ? `${search}&exclude=unreturned` : search, {
						preventScrollReset: true,
						replace: true,
					});
				}}
			>
				<Switch.Thumb className={SWITCH_THUMB_CLASS} />
			</Switch.Root>
			<Field.Label className="cursor-pointer text-sm text-gray-600 dark:text-gray-400">
				{t("spirits.exclude-unreturned", { ns: "features" })}
			</Field.Label>
		</Field.Root>
	);
}
