"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.unlockchannelCommand = exports.lockchannelCommand = void 0;
const discord_js_1 = require("discord.js");
const permissions_js_1 = require("../utils/permissions.js");
exports.lockchannelCommand = {
    data: new discord_js_1.SlashCommandBuilder()
        .setName("lockchannel")
        .setDescription("Verrouiller le salon actuel (personne ne peut plus écrire)")
        .addChannelOption((opt) => opt
        .setName("salon")
        .setDescription("Salon à verrouiller (salon actuel par défaut)")
        .setRequired(false)),
    async execute(interaction) {
        if (!(await (0, permissions_js_1.requireCrown)(interaction)))
            return;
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
            await channel.permissionOverwrites.edit(interaction.guildId, {
                SendMessages: false,
            });
            await interaction.reply({
                content: `🔒 Salon ${channel} verrouillé.`,
            });
        }
        catch {
            await interaction.reply({
                content: "❌ Impossible de verrouiller ce salon.",
                ephemeral: true,
            });
        }
    },
};
exports.unlockchannelCommand = {
    data: new discord_js_1.SlashCommandBuilder()
        .setName("unlockchannel")
        .setDescription("Déverrouiller un salon")
        .addChannelOption((opt) => opt
        .setName("salon")
        .setDescription("Salon à déverrouiller (salon actuel par défaut)")
        .setRequired(false)),
    async execute(interaction) {
        if (!(await (0, permissions_js_1.requireCrown)(interaction)))
            return;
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
            await channel.permissionOverwrites.edit(interaction.guildId, {
                SendMessages: null,
            });
            await interaction.reply({
                content: `🔓 Salon ${channel} déverrouillé.`,
            });
        }
        catch {
            await interaction.reply({
                content: "❌ Impossible de déverrouiller ce salon.",
                ephemeral: true,
            });
        }
    },
};
