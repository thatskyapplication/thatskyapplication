import { Client, GatewayIntentBits } from "@discordjs/core";
import { REST } from "@discordjs/rest";
import { WebSocketManager } from "@discordjs/ws";
import { FLUXER_TOKEN } from "./utility/configuration.js";

const rest = new REST({
	api: "https://fluxer.com/api",
	version: "1",
}).setToken(FLUXER_TOKEN);

export const gateway = new WebSocketManager({
	token: FLUXER_TOKEN,
	intents: GatewayIntentBits.None,
	version: "1",
});

export const client = new Client({ rest, gateway });
