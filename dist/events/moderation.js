"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.handleMemberBan = handleMemberBan;
exports.handleMemberRemove = handleMemberRemove;
const discord_js_1 = require("discord.js");
const storage_js_1 = require("../utils/storage.js");
const permissions_js_1 = require("../utils/permissions.js");
async function getRecentAuditEntry(guild, targetId, type) {
    try {
        const logs = await guild.fetchAuditLogs({ type, limit: 5 });
        return (logs.entries.find((e) => e.targetId === targetId && Date.now() - e.createdTimestamp < 5000) ?? null);
    }
    catch {
        return null;
    }
}
async function processModerationAction(executor, action) {
    if (executor.id === executor.guild.ownerId)
        return;
    if (executor.user.bot)
        return;
    const data = (0, storage_js_1.loadData)();
    const record = (0, storage_js_1.getOrCreateDailyRecord)(data, executor.id);
    if (action === "ban") {
        record.bans++;
        (0, storage_js_1.saveData)(data);
        if (record.bans > storage_js_1.MAX_DAILY_BANS) {
            await (0, permissions_js_1.derankMember)(executor, `Dépassement de la limite de ${storage_js_1.MAX_DAILY_BANS} bans par jour`);
        }
    }
    else {
        record.kicks++;
        (0, storage_js_1.saveData)(data);
        if (record.kicks > storage_js_1.MAX_DAILY_KICKS) {
            await (0, permissions_js_1.derankMember)(executor, `Dépassement de la limite de ${storage_js_1.MAX_DAILY_KICKS} kicks par jour`);
        }
    }
}
async function handleMemberBan(guild, user) {
    const entry = await getRecentAuditEntry(guild, user.id, discord_js_1.AuditLogEvent.MemberBanAdd);
    if (!entry?.executorId)
        return;
    const executor = await guild.members.fetch(entry.executorId).catch(() => null);
    if (!executor)
        return;
    await processModerationAction(executor, "ban");
}
async function handleMemberRemove(guild, userId) {
    await new Promise((resolve) => setTimeout(resolve, 800));
    const entry = await getRecentAuditEntry(guild, userId, discord_js_1.AuditLogEvent.MemberKick);
    if (!entry?.executorId)
        return;
    const executor = await guild.members.fetch(entry.executorId).catch(() => null);
    if (!executor)
        return;
    await processModerationAction(executor, "kick");
}
