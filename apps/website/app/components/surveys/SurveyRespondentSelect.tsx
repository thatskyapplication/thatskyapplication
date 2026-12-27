import { Combobox } from "@base-ui/react/combobox";
import { Field } from "@base-ui/react/field";
import type { Snowflake } from "@discordjs/core/http-only";
import { clsx } from "clsx";
import { useRef } from "react";
import { useTranslation } from "react-i18next";
import { CheckIcon, ChevronDownIcon, CloseIcon } from "~/components/InterfaceIcons.js";
import { USER_CHIP_SHAPE_CLASS, type UserChipUser } from "~/components/UserChip.js";
import { UserChipLabel } from "~/components/UserChipLabel.js";
import { PASSWORD_MANAGER_IGNORE_ATTRIBUTES } from "~/utility/password-manager.js";
import {
	SELECT_BORDER_CLASS,
	SELECT_EMPTY_CLASS,
	SELECT_ICON_BUTTON_CLASS,
	SELECT_POPUP_CLASS,
	SELECT_SURFACE_CLASSES,
	selectItemClass,
} from "~/utility/styles.js";

export function SurveyRespondentSelect({
	onChange,
	respondents,
	selectedRespondentIds,
}: {
	onChange: (respondentIds: Snowflake[]) => void;
	respondents: readonly UserChipUser[];
	selectedRespondentIds: readonly Snowflake[];
}) {
	const { t } = useTranslation();
	const chipsReference = useRef<HTMLDivElement>(null);
	const respondentsById = new Map(respondents.map((respondent) => [respondent.id, respondent]));

	const selectedRespondents = selectedRespondentIds.flatMap((respondentId) => {
		const respondent = respondentsById.get(respondentId);
		return respondent ? [respondent] : [];
	});

	return (
		<Field.Root className="flex flex-col gap-1 sm:max-w-xl">
			<Field.Label className="text-sm font-semibold text-gray-600 dark:text-gray-400">
				Respondents
			</Field.Label>
			<Combobox.Root
				autoHighlight
				isItemEqualToValue={(respondent, selectedRespondent) =>
					respondent.id === selectedRespondent.id
				}
				itemToStringLabel={(respondent) => respondent.name ?? respondent.id}
				itemToStringValue={(respondent) => respondent.id}
				items={respondents}
				multiple
				onValueChange={(nextRespondents) =>
					onChange(nextRespondents.map((respondent) => respondent.id))
				}
				value={selectedRespondents}
			>
				<Combobox.Chips
					className={clsx(
						"relative flex min-h-10 w-full flex-wrap items-center gap-1.5 rounded-lg border py-1.5 pr-16 pl-1.5 text-sm has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-[color:-webkit-focus-ring-color]",
						SELECT_SURFACE_CLASSES.page,
						SELECT_BORDER_CLASS,
					)}
					ref={chipsReference}
				>
					{selectedRespondents.map((respondent) => (
						<Combobox.Chip
							aria-label={respondent.name ?? respondent.id}
							className={clsx(USER_CHIP_SHAPE_CLASS, "pr-1")}
							key={respondent.id}
						>
							<UserChipLabel user={respondent} />
							<Combobox.ChipRemove
								aria-label={`Remove ${respondent.name ?? respondent.id}`}
								className="cursor-pointer rounded-full p-0.5 text-gray-500 transition-colors hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100"
							>
								<CloseIcon aria-hidden="true" className="h-3 w-3" />
							</Combobox.ChipRemove>
						</Combobox.Chip>
					))}
					<Combobox.Input
						className="h-6.5 min-w-24 flex-1 bg-transparent px-1.5 text-gray-900 outline-none placeholder:text-gray-600 dark:text-gray-100 dark:placeholder:text-gray-400"
						placeholder={selectedRespondents.length === 0 ? "Everyone" : undefined}
						{...PASSWORD_MANAGER_IGNORE_ATTRIBUTES}
					/>
					<div className="absolute inset-y-0 right-0 flex items-center">
						{selectedRespondents.length > 0 && (
							<Combobox.Clear
								aria-label={t("clear", { ns: "general" })}
								className={clsx(SELECT_ICON_BUTTON_CLASS, "transition-colors")}
							>
								<CloseIcon className="h-4 w-4" />
							</Combobox.Clear>
						)}
						<Combobox.Trigger
							className={(state) =>
								clsx(SELECT_ICON_BUTTON_CLASS, "transition-transform", state.open && "rotate-180")
							}
						>
							<ChevronDownIcon className="h-4 w-4" />
						</Combobox.Trigger>
					</div>
				</Combobox.Chips>
				<Combobox.Portal>
					<Combobox.Positioner
						align="start"
						anchor={chipsReference}
						className="z-50"
						collisionPadding={12}
						side="bottom"
						sideOffset={8}
					>
						<Combobox.Popup className={SELECT_POPUP_CLASS}>
							<Combobox.Empty>
								<p className={SELECT_EMPTY_CLASS}>{t("no-results", { ns: "general" })}</p>
							</Combobox.Empty>
							<Combobox.List>
								{(respondent: UserChipUser) => (
									<Combobox.Item
										className={(state) =>
											clsx(
												selectItemClass(state.highlighted, state.selected),
												"flex items-center gap-2",
											)
										}
										key={respondent.id}
										value={respondent}
									>
										<UserChipLabel user={respondent} />
										<Combobox.ItemIndicator className="ms-auto shrink-0">
											<CheckIcon aria-hidden="true" className="h-4 w-4" />
										</Combobox.ItemIndicator>
									</Combobox.Item>
								)}
							</Combobox.List>
						</Combobox.Popup>
					</Combobox.Positioner>
				</Combobox.Portal>
			</Combobox.Root>
		</Field.Root>
	);
}
