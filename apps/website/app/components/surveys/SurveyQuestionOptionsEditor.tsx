import { ActionButton } from "~/components/ActionButton.js";
import { PlusIcon, CloseIcon } from "~/components/InterfaceIcons.js";
import { PASSWORD_MANAGER_IGNORE_ATTRIBUTES } from "~/utility/password-manager.js";
import { textFieldClass } from "~/utility/styles.js";
import { SURVEY_MAXIMUM_OPTION_LENGTH, SURVEY_MINIMUM_OPTIONS } from "~/utility/surveys.js";

export function SurveyQuestionOptionsEditor({
	disabled,
	onChange,
	options,
}: {
	disabled: boolean;
	onChange: (options: readonly string[]) => void;
	options: readonly string[];
}) {
	return (
		<fieldset className="m-0 flex min-w-0 flex-col gap-2 border-0 p-0">
			<legend className="mb-1 p-0 text-sm font-semibold text-gray-600 dark:text-gray-400">
				Options
			</legend>
			<ol className="m-0 flex list-none flex-col gap-2 p-0">
				{options.map((option, index) => (
					<li className="flex items-center gap-2" key={index}>
						<input
							aria-label={`Option ${index + 1}.`}
							className={textFieldClass(false, "small")}
							disabled={disabled}
							maxLength={SURVEY_MAXIMUM_OPTION_LENGTH}
							onChange={(event) => onChange(options.with(index, event.currentTarget.value))}
							type="text"
							value={option}
							{...PASSWORD_MANAGER_IGNORE_ATTRIBUTES}
						/>
						<ActionButton
							aria-label={`Remove option ${index + 1}.`}
							disabled={disabled || options.length <= SURVEY_MINIMUM_OPTIONS}
							onClick={() => onChange(options.toSpliced(index, 1))}
							size="icon"
							variant="secondary"
						>
							<CloseIcon className="h-4 w-4" />
						</ActionButton>
					</li>
				))}
			</ol>
			<ActionButton
				className="sm:w-fit"
				disabled={disabled}
				onClick={() => onChange([...options, ""])}
				variant="secondary"
			>
				<PlusIcon className="h-4 w-4" />
				<span>Add option</span>
			</ActionButton>
		</fieldset>
	);
}
