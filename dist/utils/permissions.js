"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.founderRoleId = void 0;
exports.hasFounderAccess = hasFounderAccess;
exports.isCrown = isCrown;
exports.requireCrown = requireCrown;
exports.getHighestRole = getHighestRole;
exports.derankMember = derankMember;
exports.botHasPermissions = botHasPermissions;
const discord_js_1 = require("discord.js");
exports.founderRoleId = process.env.FOUNDER_ROLE_ID || "1474852405601505394";
function hasFounderAccess(member) {
    if (!member?.roles?.cache)
        return false;
    if (exports.founderRoleId && member.roles.cache.has(exports.founderRoleId)) {
        return true;
    }
    return member.roles.cache.some((role) => {
        const normalizedName = role.name.toLowerCase();
        return normalizedName === "fondateur" || normalizedName === "founder";
    });
}
function isCrown(interaction) {
    const guild = interaction.guild;
    if (!guild)
        return false;
    const member = interaction.member;
    if (member && "roles" in member && hasFounderAccess(member)) {
        return true;
    }
    return interaction.user.id === guild.ownerId;
}
async function requireCrown(interaction) {
    const guild = interaction.guild;
    if (!guild) {
        await interaction.reply({
            content: "❌ Cette commande ne peut être utilisée que sur un serveur.",
            ephemeral: true,
        });
        return false;
    }
    const member = interaction.member;
    const hasAccess = (member && "roles" in member && hasFounderAccess(member)) ||
        interaction.user.id === guild.ownerId;
    if (hasAccess)
        return true;
    const reply = {
        content: "❌ Tu n’as pas le rôle fondateur, tu ne peux pas utiliser cette commande.",
        ephemeral: true,
    };
    if (interaction.replied || interaction.deferred) {
        await interaction.followUp(reply).catch(() => { });
    }
    else {
        await interaction.reply(reply).catch(() => { });
    }
    return false;
}
function getHighestRole(member) {
    return member.roles.cache
        .filter((r) => r.id !== member.guild.id)
        .sort((a, b) => b.position - a.position)
        .first();
}
async function derankMember(member, reason) {
    const highestRole = getHighestRole(member);
    if (!highestRole) {
        return "Aucun rôle à retirer.";
    }
    try {
        await member.roles.remove(highestRole, reason);
        return `Rôle **${highestRole.name}** retiré pour dépassement de la limite quotidienne.`;
    }
    catch {
        return "Impossible de retirer le rôle (permissions insuffisantes).";
    }
}
function botHasPermissions(member) {
    const me = member.guild.members.me;
    if (!me)
        return false;
    return me.permissions.has(discord_js_1.PermissionFlagsBits.Administrator);
}
