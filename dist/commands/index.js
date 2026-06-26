"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.commandMap = exports.commands = void 0;
const discord_js_1 = require("discord.js");
const ticket_js_1 = require("./ticket.js");
const total_js_1 = require("./total.js");
const ban_js_1 = require("./ban.js");
const kick_js_1 = require("./kick.js");
const addrole_js_1 = require("./addrole.js");
const lockchannel_js_1 = require("./lockchannel.js");
const dm_js_1 = require("./dm.js");
const lockname_js_1 = require("./lockname.js");
const message_js_1 = require("./message.js");
exports.commands = [
    ticket_js_1.ticketCommand,
    total_js_1.totalCommand,
    ban_js_1.banCommand,
    kick_js_1.kickCommand,
    addrole_js_1.addroleCommand,
    lockchannel_js_1.lockchannelCommand,
    lockchannel_js_1.unlockchannelCommand,
    dm_js_1.dmCommand,
    lockname_js_1.locknameCommand,
    lockname_js_1.unlocknameCommand,
    message_js_1.messageCommand,
];
exports.commandMap = new discord_js_1.Collection(exports.commands.map((cmd) => [cmd.data.name, cmd]));
