import { Collection, type ReadonlyCollection } from "@discordjs/collection";
import {
	type APIInteractionDataResolved,
	type APIModalSubmission,
	ComponentType,
	type ModalSubmitComponent,
} from "@discordjs/core";

export class ModalResolver {
	private readonly components: ReadonlyCollection<string, ModalSubmitComponent>;

	private readonly resolved: Pick<APIInteractionDataResolved, "attachments" | "users" | "channels">;

	public constructor({ components: data, resolved }: APIModalSubmission) {
		const components = new Collection<string, ModalSubmitComponent>();

		for (const label of data) {
			if (label.type === ComponentType.ActionRow) {
				throw new Error("Encountered an action row in a modal.");
			}

			if (label.type === ComponentType.TextDisplay) {
				// No custom id.
				continue;
			}

			components.set(label.component.custom_id, label.component);
		}

		this.components = components;
		let attachments = {};
		let users = {};
		let channels = {};

		if (resolved) {
			if (resolved.attachments) {
				attachments = resolved.attachments;
			}

			if (resolved.users) {
				users = resolved.users;
			}

			if (resolved.channels) {
				channels = resolved.channels;
			}
		}

		this.resolved = { attachments, users, channels };
	}

	public getTextInputValue(customId: string) {
		const field = this.components.get(customId);

		if (!(field && ComponentType.TextInput === field.type)) {
			throw new Error(`Custom id ${customId} is not a text input component.`);
		}

		return field.value;
	}

	public getStringSelectValues(customId: string) {
		const field = this.components.get(customId);

		if (!(field && ComponentType.StringSelect === field.type)) {
			throw new Error(`Custom id ${customId} is not a string select component.`);
		}

		return field.values;
	}

	public getUserValues(customId: string) {
		const field = this.components.get(customId);

		if (!(field && ComponentType.UserSelect === field.type)) {
			throw new Error(`Custom id ${customId} is not a user select component.`);
		}

		return field.values.map((value) => this.resolved.users![value]!);
	}

	public getChannelValues(customId: string) {
		const field = this.components.get(customId);

		if (!(field && ComponentType.ChannelSelect === field.type)) {
			throw new Error(`Custom id ${customId} is not a channel select component.`);
		}

		return field.values.map((value) => this.resolved.channels![value]!);
	}

	public getFileUploadValues(customId: string) {
		const field = this.components.get(customId);

		if (!(field && ComponentType.FileUpload === field.type)) {
			throw new Error(`Custom id ${customId} is not a file upload component.`);
		}

		return field.values.map((value) => this.resolved.attachments![value]!);
	}

	public getRadioGroupValue(customId: string, required: true): string;

	public getRadioGroupValue(customId: string, required?: boolean): string | null;

	public getRadioGroupValue(customId: string, required = false) {
		const field = this.components.get(customId);

		if (!(field && ComponentType.RadioGroup === field.type)) {
			throw new Error(`Custom id ${customId} is not a radio group component.`);
		}

		if (required && field.value === null) {
			throw new Error(`Custom id ${customId} is required but no value was selected.`);
		}

		return field.value;
	}

	public getCheckboxValue(customId: string) {
		const field = this.components.get(customId);

		if (!(field && ComponentType.Checkbox === field.type)) {
			throw new Error(`Custom id ${customId} is not a checkbox component.`);
		}

		return field.value;
	}

	public getColourPickerValue(customId: string) {
		const field = this.components.get(customId);

		if (!(field && ComponentType.ColorPicker === field.type)) {
			throw new Error(`Custom id ${customId} is not a colour picker component.`);
		}

		return field.value;
	}
}
