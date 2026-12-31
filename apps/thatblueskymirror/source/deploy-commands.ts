import process from "node:process";
import { info, setFailed } from "@actions/core";
import { API } from "@discordjs/core/http-only";
import { REST } from "@discordjs/rest";
import { command } from "./command.js";

const { DISCORD_TOKEN } = process.env;

if (!DISCORD_TOKEN) {
	throw new Error("DISCORD_TOKEN is required to deploy the command.");
}

const rest = new REST().setToken(DISCORD_TOKEN);
const api = new API(rest);

try {
	const { id, name } = await api.applications.getCurrent();
	await api.applicationCommands.bulkOverwriteGlobalCommands(id, [command]);
	info(`Deployed ${command.name} for ${name}.`);
} catch (error) {
	setFailed(error as Error);
}
