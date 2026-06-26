"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.messageCommand = void 0;
const discord_js_1 = require("discord.js");
const permissions_js_1 = require("../utils/permissions.js");
exports.messageCommand = {
    data: new discord_js_1.SlashCommandBuilder()
        .setName("message")
        .setDescription("Envoyer un message dans un salon via le bot")
        .addStringOption((opt) => opt
        .setName("contenu")
        .setDescription("Message à envoyer")
        .setRequired(true))
        .addChannelOption((opt) => opt
        .setName("salon")
        .setDescription("Salon cible (salon actuel par défaut)")
        .setRequired(false)),
    async execute(interaction) {
        if (!(await (0, permissions_js_1.requireCrown)(interaction)))
            return;
        const content = interaction.options.getString("contenu", true);
        const channel = interaction.options.getChannel("salon") ??
            interaction.channel;
        if (!channel?.isTextBased()) {
            await interaction.reply({
                content: "❌ Salon invalide.",
                ephemeral: true,
            });
            return;
        }
        try {
            await channel.send(content);
            await interaction.reply({
                content: `✅ Message envoyé dans ${channel}.`,
                ephemeral: true,
            });
        }
        catch {
            await interaction.reply({
                content: "❌ Impossible d'envoyer le message dans ce salon.",
                ephemeral: true,
            });
        }
    },
};
