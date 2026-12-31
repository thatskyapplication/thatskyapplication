import {
	ApplicationCommandType,
	ApplicationIntegrationType,
	InteractionContextType,
	type RESTPostAPIApplicationCommandsJSONBody,
} from "discord-api-types/v10";

export const command = {
	name: "Mirror",
	type: ApplicationCommandType.Message,
	integration_types: [ApplicationIntegrationType.UserInstall],
	contexts: [InteractionContextType.Guild],
} satisfies RESTPostAPIApplicationCommandsJSONBody;
