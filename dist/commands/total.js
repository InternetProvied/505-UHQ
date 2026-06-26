"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.totalCommand = void 0;
const discord_js_1 = require("discord.js");
const permissions_js_1 = require("../utils/permissions.js");
const storage_js_1 = require("../utils/storage.js");
exports.totalCommand = {
    data: new discord_js_1.SlashCommandBuilder()
        .setName("total")
        .setDescription("Afficher les statistiques des tickets"),
    async execute(interaction) {
        if (!(await (0, permissions_js_1.requireCrown)(interaction)))
            return;
        const data = (0, storage_js_1.loadData)();
        const openTickets = data.tickets.filter((t) => !t.closed);
        const closedTickets = data.tickets.filter((t) => t.closed);
        const lockedNames = data.lockedNames.length;
        await interaction.reply({
            content: [
                "📊 **Statistiques du bot**",
                `🎫 Tickets ouverts : **${openTickets.length}**`,
                `✅ Tickets fermés : **${closedTickets.length}**`,
                `📋 Total tickets : **${data.tickets.length}**`,
                `🔒 Pseudos verrouillés : **${lockedNames}**`,
            ].join("\n"),
            ephemeral: true,
        });
    },
};
