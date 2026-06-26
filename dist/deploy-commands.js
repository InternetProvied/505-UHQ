"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const discord_js_1 = require("discord.js");
const index_js_1 = require("./commands/index.js");
const token = process.env.DISCORD_TOKEN;
const clientId = process.env.CLIENT_ID;
const guildId = process.env.GUILD_ID;
if (!token || !clientId || !guildId) {
    console.error("❌ DISCORD_TOKEN, CLIENT_ID et GUILD_ID sont requis dans .env");
    process.exit(1);
}
const rest = new discord_js_1.REST().setToken(token);
async function deploy() {
    const body = index_js_1.commands.map((cmd) => cmd.data.toJSON());
    console.log(`Enregistrement de ${body.length} commandes slash...`);
    await rest.put(discord_js_1.Routes.applicationGuildCommands(clientId, guildId), {
        body,
    });
    console.log("✅ Commandes enregistrées avec succès !");
}
deploy().catch(console.error);
