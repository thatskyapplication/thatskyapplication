import { Combobox } from "@base-ui/react/combobox";
import { Field } from "@base-ui/react/field";
import { clsx } from "clsx";
import { useTranslation } from "react-i18next";
import { PASSWORD_MANAGER_IGNORE_ATTRIBUTES } from "~/utility/password-manager.js";
import {
	FIELD_BORDER_CLASS,
	FIELD_ERROR_BORDER_CLASS,
	FIELD_ERROR_CLASS,
	SELECT_EMPTY_CLASS,
	SELECT_ICON_BUTTON_CLASS,
	SELECT_POPUP_CLASS,
	SELECT_SURFACE_CLASSES,
	selectItemClass,
} from "~/utility/styles.js";
import { CheckIcon, ChevronDownIcon, CloseIcon } from "./InterfaceIcons.js";

interface SelectOption {
	value: string;
	label: string;
}

type SelectSurface = keyof typeof SELECT_SURFACE_CLASSES;

interface SelectProps {
	ariaDescribedBy?: string;
	ariaLabel?: string;
	ariaLabelledBy?: string;
	label?: string;
	isClearable?: boolean;
	value: string;
	options: readonly SelectOption[];
	onChange: (value: string) => void;
	error?: string | null | undefined;
	placeholder?: string;
	className?: string;
	disabled?: boolean;
	surface?: SelectSurface;
}

const CONTROL_CLASS =
	"button-focus min-h-10 w-full rounded-lg border py-2.5 pl-3 text-sm text-gray-900 placeholder:text-gray-600 disabled:cursor-not-allowed dark:text-gray-100 dark:placeholder:text-gray-400" as const;

export default function Select({
	ariaDescribedBy,
	ariaLabel,
	ariaLabelledBy,
	label,
	value,
	isClearable = false,
	options,
	onChange,
	error,
	placeholder,
	className,
	disabled = false,
	surface = "card",
}: SelectProps) {
	const { t } = useTranslation();
	const selectedOption = options.find((option) => option.value === value) ?? null;
	const showClearButton = isClearable && selectedOption !== null;

	return (
		<Field.Root className="flex flex-col gap-1" disabled={disabled} invalid={Boolean(error)}>
			{label && (
				<Field.Label className="text-sm font-semibold text-gray-600 dark:text-gray-400">
					{label}
				</Field.Label>
			)}
			<div className={className}>
				<Combobox.Root
					autoHighlight
					disabled={disabled}
					isItemEqualToValue={(option, selected) => option.value === selected.value}
					itemToStringLabel={(option) => option.label}
					itemToStringValue={(option) => option.value}
					items={options}
					onValueChange={(nextValue) => {
						if (nextValue === null) {
							if (isClearable) {
								onChange("");
							}

							return;
						}

						onChange(nextValue.value);
					}}
					value={selectedOption}
				>
					<Combobox.InputGroup
						className={(state) =>
							clsx(
								"relative flex w-full items-center",
								state.disabled && "cursor-not-allowed opacity-60",
							)
						}
					>
						<Combobox.Input
							aria-describedby={ariaDescribedBy}
							aria-label={ariaLabel}
							aria-labelledby={ariaLabelledBy}
							className={clsx(
								CONTROL_CLASS,
								SELECT_SURFACE_CLASSES[surface],
								error ? FIELD_ERROR_BORDER_CLASS : FIELD_BORDER_CLASS,
								showClearButton ? "pr-16" : "pr-8",
							)}
							placeholder={placeholder}
							{...PASSWORD_MANAGER_IGNORE_ATTRIBUTES}
						/>
						<div className="absolute inset-y-0 right-0 flex items-center">
							{showClearButton && (
								<Combobox.Clear
									aria-label={t("clear", { ns: "general" })}
									className={clsx(SELECT_ICON_BUTTON_CLASS, "transition-colors")}
									disabled={disabled}
								>
									<CloseIcon className="h-4 w-4" />
								</Combobox.Clear>
							)}
							<Combobox.Trigger
								aria-label={ariaLabel ?? label}
								aria-labelledby={ariaLabelledBy}
								className={(state) =>
									clsx(SELECT_ICON_BUTTON_CLASS, "transition-transform", state.open && "rotate-180")
								}
								disabled={disabled}
							>
								<ChevronDownIcon className="h-4 w-4" />
							</Combobox.Trigger>
						</div>
					</Combobox.InputGroup>
					<Combobox.Portal>
						<Combobox.Positioner
							align="start"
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
									{(option: SelectOption) => (
										<Combobox.Item
											className={(state) => selectItemClass(state.highlighted, state.selected)}
											key={option.value}
											value={option}
										>
											<span className="min-w-0 wrap-anywhere">{option.label}</span>
											<Combobox.ItemIndicator className="ms-auto shrink-0">
												<CheckIcon className="size-4" />
											</Combobox.ItemIndicator>
										</Combobox.Item>
									)}
								</Combobox.List>
							</Combobox.Popup>
						</Combobox.Positioner>
					</Combobox.Portal>
				</Combobox.Root>
			</div>
			{error && (
				<Field.Error className={FIELD_ERROR_CLASS} match>
					{error}
				</Field.Error>
			)}
		</Field.Root>
	);
}
