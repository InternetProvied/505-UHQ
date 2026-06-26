"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MAX_DAILY_KICKS = exports.MAX_DAILY_BANS = void 0;
exports.loadData = loadData;
exports.saveData = saveData;
exports.getTodayDate = getTodayDate;
exports.getOrCreateDailyRecord = getOrCreateDailyRecord;
const fs_1 = require("fs");
const path_1 = require("path");
const DATA_DIR = (0, path_1.join)(process.cwd(), "data");
const DATA_FILE = (0, path_1.join)(DATA_DIR, "bot-data.json");
const defaultData = {
    lockedNames: [],
    dailyModeration: [],
    tickets: [],
    ticketCategoryId: null,
    ticketRequestChannelId: null,
};
function ensureDataDir() {
    if (!(0, fs_1.existsSync)(DATA_DIR)) {
        (0, fs_1.mkdirSync)(DATA_DIR, { recursive: true });
    }
}
function loadData() {
    ensureDataDir();
    if (!(0, fs_1.existsSync)(DATA_FILE)) {
        saveData(defaultData);
        return { ...defaultData };
    }
    try {
        const raw = (0, fs_1.readFileSync)(DATA_FILE, "utf-8");
        const parsed = JSON.parse(raw);
        return {
            lockedNames: parsed.lockedNames ?? [],
            dailyModeration: parsed.dailyModeration ?? [],
            tickets: parsed.tickets ?? [],
            ticketCategoryId: parsed.ticketCategoryId ?? null,
            ticketRequestChannelId: parsed.ticketRequestChannelId ?? null,
        };
    }
    catch {
        return { ...defaultData };
    }
}
function saveData(data) {
    ensureDataDir();
    (0, fs_1.writeFileSync)(DATA_FILE, JSON.stringify(data, null, 2), "utf-8");
}
function getTodayDate() {
    return new Date().toISOString().slice(0, 10);
}
function getOrCreateDailyRecord(data, userId) {
    const today = getTodayDate();
    let record = data.dailyModeration.find((r) => r.userId === userId && r.date === today);
    if (!record) {
        record = { userId, date: today, bans: 0, kicks: 0 };
        data.dailyModeration.push(record);
    }
    data.dailyModeration = data.dailyModeration.filter((r) => r.date === today || r.userId === userId);
    return record;
}
const MAX_DAILY_BANS = 4;
exports.MAX_DAILY_BANS = MAX_DAILY_BANS;
const MAX_DAILY_KICKS = 4;
exports.MAX_DAILY_KICKS = MAX_DAILY_KICKS;
