"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.handleNicknameLock = handleNicknameLock;
const storage_js_1 = require("../utils/storage.js");
async function handleNicknameLock(oldMember, newMember) {
    if (oldMember.nickname === newMember.nickname)
        return;
    const data = (0, storage_js_1.loadData)();
    const lock = data.lockedNames.find((l) => l.userId === newMember.id);
    if (!lock)
        return;
    if (newMember.nickname !== lock.nickname) {
        try {
            await newMember.setNickname(lock.nickname, "Lockname — pseudo imposé par le propriétaire");
        }
        catch {
            /* permissions insuffisantes */
        }
    }
}
