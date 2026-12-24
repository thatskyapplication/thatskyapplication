import { clsx } from "clsx";
import { useRef, useState } from "react";
import { Form, useNavigation } from "react-router";
import { ActionButton } from "~/components/ActionButton.js";
import { CheckIcon, PencilIcon, SaveIcon } from "~/components/InterfaceIcons.js";
import { useIsSaving } from "~/hooks/use-is-saving.js";
import { PASSWORD_MANAGER_IGNORE_ATTRIBUTES } from "~/utility/password-manager.js";
import {
	FORM_ERROR_BANNER_CLASS,
	NOTE_CLASS,
	SECTION_CARD_CLASS,
	SECTION_HEADING_CLASS,
	SUCCESS_BANNER_CLASS,
	textFieldClass,
} from "~/utility/styles.js";
import {
	SURVEY_BANNER_PATHS,
	SURVEY_MAXIMUM_DESCRIPTION_LENGTH,
	SURVEY_MAXIMUM_HEART_REWARD,
	SURVEY_MAXIMUM_TITLE_LENGTH,
} from "~/utility/surveys.js";

const SETTING_LABEL_CLASS = "text-sm text-gray-600 dark:text-gray-400" as const;
const SETTING_VALUE_CLASS = "wrap-break-word text-gray-900 dark:text-gray-100" as const;
const SETTING_EMPTY_CLASS = "text-gray-500 dark:text-gray-400" as const;

export function SurveySettingsForm({
	bannerPaths,
	caelusCommands,
	caelusCommandsUnavailable,
	caelusUpsell,
	caelusUpsellCommandIds,
	description,
	error,
	heartReward,
	saved,
	title,
}: {
	bannerPaths: readonly string[];
	caelusCommands: readonly { id: string; label: string }[];
	caelusCommandsUnavailable: boolean;
	caelusUpsell: boolean;
	caelusUpsellCommandIds: readonly string[];
	description: string | null;
	error: string | null;
	heartReward: number;
	saved: boolean;
	title: string;
}) {
	const isSaving = useIsSaving();
	const navigation = useNavigation();
	const saving = navigation.formData?.get("intent") === "settings";
	const titleInputReference = useRef<HTMLInputElement>(null);
	const [editing, setEditing] = useState(false);
	const [previousSaving, setPreviousSaving] = useState(saving);
	const [resultDismissed, setResultDismissed] = useState(false);

	if (saving !== previousSaving) {
		setPreviousSaving(saving);

		if (saving) {
			setResultDismissed(false);
		} else if (saved) {
			setEditing(false);
		}
	}

	if (!editing) {
		const caelusCommandLabels = new Map(caelusCommands.map(({ id, label }) => [id, label]));

		return (
			<div className="flex flex-col gap-3">
				<h2 className={SECTION_HEADING_CLASS}>Settings</h2>

				<div className="flex flex-col gap-4">
					<dl className={SECTION_CARD_CLASS}>
						<div className="flex flex-col gap-1">
							<dt className={SETTING_LABEL_CLASS}>Title</dt>
							<dd className={SETTING_VALUE_CLASS}>{title}</dd>
						</div>

						<div className="flex flex-col gap-1">
							<dt className={SETTING_LABEL_CLASS}>Description</dt>
							<dd className={clsx(SETTING_VALUE_CLASS, "whitespace-pre-line")}>
								{description ?? <span className={SETTING_EMPTY_CLASS}>None</span>}
							</dd>
						</div>

						<div className="flex flex-col gap-1">
							<dt className={SETTING_LABEL_CLASS}>Heart reward</dt>
							<dd className={SETTING_VALUE_CLASS}>{heartReward}</dd>
						</div>

						<div className="flex flex-col gap-1">
							<dt className={SETTING_LABEL_CLASS}>Banner paths</dt>
							<dd className={SETTING_VALUE_CLASS}>
								{bannerPaths.length > 0 ? (
									<ul className="m-0 flex list-none flex-wrap gap-x-4 gap-y-1 p-0">
										{bannerPaths.map((path) => (
											<li className="font-mono text-sm" key={path}>
												{path}
											</li>
										))}
									</ul>
								) : (
									<span className={SETTING_EMPTY_CLASS}>None</span>
								)}
							</dd>
						</div>

						<div className="flex flex-col gap-1">
							<dt className={SETTING_LABEL_CLASS}>Caelus upsell</dt>
							<dd className={SETTING_VALUE_CLASS}>
								{caelusUpsell ? "On" : <span className={SETTING_EMPTY_CLASS}>Off</span>}
							</dd>
						</div>

						<div className="flex flex-col gap-1">
							<dt className={SETTING_LABEL_CLASS}>Caelus upsell commands</dt>
							<dd className={SETTING_VALUE_CLASS}>
								{caelusUpsellCommandIds.length > 0 ? (
									<ul className="m-0 flex list-none flex-wrap gap-x-4 gap-y-1 p-0">
										{caelusUpsellCommandIds.map((commandId) => (
											<li className="text-sm" key={commandId}>
												{caelusCommandLabels.get(commandId) ?? commandId}
											</li>
										))}
									</ul>
								) : (
									<span className={SETTING_EMPTY_CLASS}>Any command</span>
								)}
							</dd>
						</div>
					</dl>

					<div className="flex flex-col gap-2.5">
						<ActionButton
							className="sm:w-fit"
							disabled={isSaving}
							onClick={() => {
								setEditing(true);
								requestAnimationFrame(() => titleInputReference.current?.focus());
							}}
							variant="secondary"
						>
							<PencilIcon className="h-4 w-4" />
							<span>Edit settings</span>
						</ActionButton>

						{saved && !resultDismissed && (
							<div className={SUCCESS_BANNER_CLASS}>
								<CheckIcon className="h-5 w-5 shrink-0" />
								<p>Settings saved.</p>
							</div>
						)}
					</div>
				</div>
			</div>
		);
	}

	return (
		<div className="flex flex-col gap-3">
			<h2 className={SECTION_HEADING_CLASS}>Settings</h2>

			<Form className="flex flex-col gap-4" method="post">
				<input name="intent" type="hidden" value="settings" />

				{error && !resultDismissed && <div className={FORM_ERROR_BANNER_CLASS}>{error}</div>}

				<div className={SECTION_CARD_CLASS}>
					<div className="flex flex-col gap-2">
						<label className={SETTING_LABEL_CLASS} htmlFor="survey-title">
							Title
						</label>
						<input
							className={textFieldClass(false, "medium")}
							defaultValue={title}
							disabled={isSaving}
							id="survey-title"
							maxLength={SURVEY_MAXIMUM_TITLE_LENGTH}
							name="title"
							ref={titleInputReference}
							required
							type="text"
							{...PASSWORD_MANAGER_IGNORE_ATTRIBUTES}
						/>
					</div>

					<div className="flex flex-col gap-2">
						<label className={SETTING_LABEL_CLASS} htmlFor="survey-description">
							Description
						</label>
						<textarea
							className={textFieldClass(false, "medium")}
							defaultValue={description ?? ""}
							disabled={isSaving}
							id="survey-description"
							maxLength={SURVEY_MAXIMUM_DESCRIPTION_LENGTH}
							name="description"
							rows={4}
							{...PASSWORD_MANAGER_IGNORE_ATTRIBUTES}
						/>
						<p className={NOTE_CLASS}>Shown above the first page only.</p>
					</div>

					<div className="flex flex-col gap-2">
						<label className={SETTING_LABEL_CLASS} htmlFor="survey-heart-reward">
							Heart reward
						</label>
						<input
							className={clsx(textFieldClass(false, "medium"), "max-w-20")}
							defaultValue={heartReward}
							disabled={isSaving}
							id="survey-heart-reward"
							max={SURVEY_MAXIMUM_HEART_REWARD}
							min={0}
							name="heart_reward"
							required
							step={1}
							type="number"
							{...PASSWORD_MANAGER_IGNORE_ATTRIBUTES}
						/>
						<p className={NOTE_CLASS}>
							Hearts for each answer given with a name. Anonymous answers get none.
						</p>
					</div>

					<fieldset className="m-0 flex min-w-0 flex-col gap-2 border-0 p-0">
						<legend className={clsx("mb-2 p-0", SETTING_LABEL_CLASS)}>Banner paths</legend>
						<div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
							{SURVEY_BANNER_PATHS.map((path) => (
								<label
									className="flex items-center gap-2 text-sm text-gray-900 dark:text-gray-100"
									key={path}
								>
									<input
										className="h-4 w-4"
										defaultChecked={bannerPaths.includes(path)}
										disabled={isSaving}
										name="banner_path"
										type="checkbox"
										value={path}
									/>
									<span className="font-mono">{path}</span>
								</label>
							))}
						</div>
					</fieldset>

					<fieldset className="m-0 flex min-w-0 flex-col gap-2 border-0 p-0">
						<legend className={clsx("mb-2 p-0", SETTING_LABEL_CLASS)}>Caelus upsell</legend>
						<label className="flex items-center gap-2 text-sm text-gray-900 dark:text-gray-100">
							<input
								className="h-4 w-4"
								defaultChecked={caelusUpsell}
								disabled={isSaving}
								name="caelus_upsell"
								type="checkbox"
							/>
							<span>Invite players in Caelus</span>
						</label>
						<p className={NOTE_CLASS}>
							While the survey is open, Caelus invites each player once, after one of their
							commands. It skips players whose answers are linked to their Discord account.
							Anonymous answers aren't linked to anyone, so those players still get one invite.
						</p>
					</fieldset>

					<fieldset className="m-0 flex min-w-0 flex-col gap-2 border-0 p-0">
						<legend className={clsx("mb-2 p-0", SETTING_LABEL_CLASS)}>
							Caelus upsell commands
						</legend>
						{caelusCommandsUnavailable && (
							<p className={NOTE_CLASS}>Couldn't load Caelus's commands from Discord.</p>
						)}
						<div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
							{caelusCommands.map(({ id, label }) => (
								<label
									className="flex items-center gap-2 text-sm text-gray-900 dark:text-gray-100"
									key={id}
								>
									<input
										className="h-4 w-4"
										defaultChecked={caelusUpsellCommandIds.includes(id)}
										disabled={isSaving}
										name="caelus_upsell_command_id"
										type="checkbox"
										value={id}
									/>
									<span>{label}</span>
								</label>
							))}
						</div>
						<p className={NOTE_CLASS}>
							Caelus only invites after the ticked commands. With none ticked, any command will do.
						</p>
					</fieldset>
				</div>

				<div className="flex flex-wrap gap-2">
					<ActionButton disabled={isSaving} type="submit" variant="primary">
						<SaveIcon className="h-4 w-4" />
						<span>{saving ? "Saving..." : "Save settings"}</span>
					</ActionButton>

					<ActionButton
						disabled={isSaving}
						onClick={() => {
							setEditing(false);
							setResultDismissed(true);
						}}
						variant="secondary"
					>
						Cancel
					</ActionButton>
				</div>
			</Form>
		</div>
	);
}
