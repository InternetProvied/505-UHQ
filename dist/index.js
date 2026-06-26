"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const discord_js_1 = require("discord.js");
const index_js_1 = require("./commands/index.js");
const ticket_js_1 = require("./commands/ticket.js");
const lockname_js_1 = require("./events/lockname.js");
const moderation_js_1 = require("./events/moderation.js");
const token = process.env.DISCORD_TOKEN;
if (!token) {
    console.error("❌ DISCORD_TOKEN manquant dans .env");
    process.exit(1);
}
const client = new discord_js_1.Client({
    intents: [
        discord_js_1.GatewayIntentBits.Guilds,
        discord_js_1.GatewayIntentBits.GuildMembers,
        discord_js_1.GatewayIntentBits.GuildModeration,
    ],
});
client.once(discord_js_1.Events.ClientReady, (c) => {
    console.log(`✅ Bot connecté en tant que ${c.user.tag}`);
});
client.on(discord_js_1.Events.InteractionCreate, async (interaction) => {
    if (interaction.isChatInputCommand()) {
        const command = index_js_1.commandMap.get(interaction.commandName);
        if (!command)
            return;
        try {
            await command.execute(interaction);
        }
        catch (error) {
            console.error(`Erreur commande /${interaction.commandName}:`, error);
            const reply = {
                content: "❌ Une erreur est survenue lors de l'exécution de la commande.",
                ephemeral: true,
            };
            if (interaction.replied || interaction.deferred) {
                await interaction.followUp(reply).catch(() => { });
            }
            else {
                await interaction.reply(reply).catch(() => { });
            }
        }
        return;
    }
    if (interaction.isButton()) {
        if (interaction.customId === "create_ticket") {
            await (0, ticket_js_1.handleCreateTicketButton)(interaction).catch(console.error);
        }
        else if (interaction.customId === "close_ticket") {
            await (0, ticket_js_1.handleCloseTicketButton)(interaction).catch(console.error);
        }
        else if (interaction.customId.startsWith("accept_ticket") ||
            interaction.customId.startsWith("reject_ticket")) {
            await (0, ticket_js_1.handleTicketDecisionButton)(interaction).catch(console.error);
        }
    }
});
client.on(discord_js_1.Events.GuildMemberUpdate, async (oldMember, newMember) => {
    let oldFull = oldMember;
    let newFull = newMember;
    if (oldMember.partial) {
        try {
            oldFull = await oldMember.fetch();
        }
        catch {
            return;
        }
    }
    if (newMember.partial) {
        try {
            newFull = await newMember.fetch();
        }
        catch {
            return;
        }
    }
    await (0, lockname_js_1.handleNicknameLock)(oldFull, newFull).catch(console.error);
});
client.on(discord_js_1.Events.GuildBanAdd, async (ban) => {
    if (!ban.guild)
        return;
    await (0, moderation_js_1.handleMemberBan)(ban.guild, ban.user).catch(console.error);
});
client.on(discord_js_1.Events.GuildMemberRemove, async (member) => {
    if (!member.guild)
        return;
    await (0, moderation_js_1.handleMemberRemove)(member.guild, member.id).catch(console.error);
});
client.login(token);
