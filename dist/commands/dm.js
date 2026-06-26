"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.dmCommand = void 0;
const discord_js_1 = require("discord.js");
const permissions_js_1 = require("../utils/permissions.js");
exports.dmCommand = {
    data: new discord_js_1.SlashCommandBuilder()
        .setName("dm")
        .setDescription("Envoyer un message privé à un utilisateur")
        .addUserOption((opt) => opt
        .setName("utilisateur")
        .setDescription("Destinataire du message")
        .setRequired(true))
        .addStringOption((opt) => opt
        .setName("message")
        .setDescription("Contenu du message privé")
        .setRequired(true)),
    async execute(interaction) {
        if (!(await (0, permissions_js_1.requireCrown)(interaction)))
            return;
        const user = interaction.options.getUser("utilisateur", true);
        const message = interaction.options.getString("message", true);
        try {
            await user.send(message);
            await interaction.reply({
                content: `✅ Message privé envoyé à **${user.tag}**.`,
                ephemeral: true,
            });
        }
        catch {
            await interaction.reply({
                content: "❌ Impossible d'envoyer le message (DMs fermés ou utilisateur introuvable).",
                ephemeral: true,
            });
        }
    },
};
