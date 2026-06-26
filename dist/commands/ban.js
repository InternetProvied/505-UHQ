"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.banCommand = void 0;
exports.trackKick = trackKick;
exports.checkKickLimitAndDerank = checkKickLimitAndDerank;
const discord_js_1 = require("discord.js");
const permissions_js_1 = require("../utils/permissions.js");
const storage_js_1 = require("../utils/storage.js");
exports.banCommand = {
    data: new discord_js_1.SlashCommandBuilder()
        .setName("ban")
        .setDescription("Bannir un membre (max 4 par jour)")
        .addUserOption((opt) => opt.setName("utilisateur").setDescription("Membre à bannir").setRequired(true))
        .addStringOption((opt) => opt.setName("raison").setDescription("Raison du ban").setRequired(false)),
    async execute(interaction) {
        if (!(await (0, permissions_js_1.requireCrown)(interaction)))
            return;
        const target = interaction.options.getUser("utilisateur", true);
        const reason = interaction.options.getString("raison") ?? "Aucune raison spécifiée";
        const guild = interaction.guild;
        const executor = interaction.member;
        if (target.id === guild.ownerId) {
            await interaction.reply({
                content: "❌ Impossible de bannir le propriétaire du serveur.",
                ephemeral: true,
            });
            return;
        }
        const data = (0, storage_js_1.loadData)();
        const record = (0, storage_js_1.getOrCreateDailyRecord)(data, interaction.user.id);
        const isOwner = interaction.user.id === guild.ownerId;
        if (record.bans >= storage_js_1.MAX_DAILY_BANS && !isOwner) {
            const derankMsg = await (0, permissions_js_1.derankMember)(executor, "Dépassement de la limite de 4 bans par jour");
            await interaction.reply({
                content: `❌ Limite de **${storage_js_1.MAX_DAILY_BANS} bans par jour** atteinte.\n${derankMsg}`,
                ephemeral: true,
            });
            return;
        }
        try {
            await guild.members.ban(target.id, { reason: `[${interaction.user.tag}] ${reason}` });
            record.bans++;
            (0, storage_js_1.saveData)(data);
            await interaction.reply({
                content: `✅ **${target.tag}** a été banni.\nRaison : ${reason}\n(Bans aujourd'hui : ${record.bans}/${storage_js_1.MAX_DAILY_BANS})`,
            });
        }
        catch {
            await interaction.reply({
                content: "❌ Impossible de bannir ce membre (permissions ou hiérarchie).",
                ephemeral: true,
            });
        }
    },
};
async function trackKick(userId) {
    const data = (0, storage_js_1.loadData)();
    const record = (0, storage_js_1.getOrCreateDailyRecord)(data, userId);
    if (record.kicks >= 4) {
        return { allowed: false, derankMessage: null };
    }
    record.kicks++;
    (0, storage_js_1.saveData)(data);
    return { allowed: true, derankMessage: null };
}
async function checkKickLimitAndDerank(member) {
    const data = (0, storage_js_1.loadData)();
    const record = (0, storage_js_1.getOrCreateDailyRecord)(data, member.id);
    if (record.kicks < 4) {
        record.kicks++;
        (0, storage_js_1.saveData)(data);
        return {
            allowed: true,
            message: `Kick effectué (${record.kicks}/4 aujourd'hui)`,
        };
    }
    const derankMsg = await (0, permissions_js_1.derankMember)(member, "Dépassement de la limite de 4 kicks par jour");
    return {
        allowed: false,
        message: `❌ Limite de 4 kicks par jour atteinte.\n${derankMsg}`,
    };
}
