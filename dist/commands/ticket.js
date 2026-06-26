"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ticketCommand = void 0;
exports.handleCreateTicketButton = handleCreateTicketButton;
exports.handleCloseTicketButton = handleCloseTicketButton;
exports.handleTicketDecisionButton = handleTicketDecisionButton;
const discord_js_1 = require("discord.js");
const permissions_js_1 = require("../utils/permissions.js");
const storage_js_1 = require("../utils/storage.js");
function isTextChannel(channel) {
    return Boolean(channel && typeof channel === "object" && "type" in channel && channel.type === discord_js_1.ChannelType.GuildText);
}
exports.ticketCommand = {
    data: new discord_js_1.SlashCommandBuilder()
        .setName("ticket")
        .setDescription("Configurer ou créer le système de tickets")
        .addSubcommand((sub) => sub
        .setName("setup")
        .setDescription("Publier le panneau de création de tickets")
        .addChannelOption((opt) => opt
        .setName("salon")
        .setDescription("Salon où envoyer le panneau")
        .addChannelTypes(discord_js_1.ChannelType.GuildText)
        .setRequired(true))
        .addChannelOption((opt) => opt
        .setName("salon_demande")
        .setDescription("Salon où envoyer les demandes de tickets")
        .addChannelTypes(discord_js_1.ChannelType.GuildText)
        .setRequired(true))
        .addChannelOption((opt) => opt
        .setName("categorie")
        .setDescription("Catégorie pour les tickets")
        .addChannelTypes(discord_js_1.ChannelType.GuildCategory)
        .setRequired(true)))
        .addSubcommand((sub) => sub.setName("close").setDescription("Fermer le ticket actuel")),
    async execute(interaction) {
        const { requireCrown } = await import("../utils/permissions.js");
        if (!(await requireCrown(interaction)))
            return;
        const sub = interaction.options.getSubcommand();
        if (sub === "setup") {
            const panelChannel = interaction.options.getChannel("salon", true);
            const requestChannel = interaction.options.getChannel("salon_demande", true);
            const category = interaction.options.getChannel("categorie", true);
            if (!isTextChannel(panelChannel) || !isTextChannel(requestChannel)) {
                await interaction.reply({
                    content: "❌ Les salons doivent être de type texte.",
                    ephemeral: true,
                });
                return;
            }
            const data = (0, storage_js_1.loadData)();
            data.ticketCategoryId = category.id;
            data.ticketRequestChannelId = requestChannel.id;
            (0, storage_js_1.saveData)(data);
            const embed = new discord_js_1.EmbedBuilder()
                .setTitle("🎫 Demande de ticket")
                .setDescription("Cliquez sur le bouton ci-dessous pour envoyer une demande au staff.\nVotre demande sera ensuite acceptée ou refusée.")
                .setColor(0x5865f2);
            const row = new discord_js_1.ActionRowBuilder().addComponents(new discord_js_1.ButtonBuilder()
                .setCustomId("create_ticket")
                .setLabel("Créer une demande")
                .setStyle(discord_js_1.ButtonStyle.Primary)
                .setEmoji("🎫"));
            await panelChannel.send({ embeds: [embed], components: [row] });
            await interaction.reply({
                content: `✅ Panneau configuré dans ${panelChannel}. Demandes envoyées dans ${requestChannel}. Catégorie : ${category.name}`,
                ephemeral: true,
            });
            return;
        }
        if (sub === "close") {
            const channel = interaction.channel;
            if (!isTextChannel(channel)) {
                await interaction.reply({
                    content: "❌ Cette commande doit être utilisée dans un salon de ticket.",
                    ephemeral: true,
                });
                return;
            }
            const data = (0, storage_js_1.loadData)();
            const ticket = data.tickets.find((t) => t.channelId === channel.id && !t.closed);
            if (!ticket) {
                await interaction.reply({
                    content: "❌ Ce salon n'est pas un ticket actif.",
                    ephemeral: true,
                });
                return;
            }
            ticket.closed = true;
            ticket.status = "rejected";
            (0, storage_js_1.saveData)(data);
            await interaction.reply("🔒 Ticket fermé. Suppression du salon dans 5 secondes...");
            setTimeout(async () => {
                try {
                    await channel.delete("Ticket fermé");
                }
                catch {
                    /* salon déjà supprimé */
                }
            }, 5000);
        }
    },
};
async function handleCreateTicketButton(interaction) {
    const data = (0, storage_js_1.loadData)();
    if (!data.ticketCategoryId || !data.ticketRequestChannelId) {
        await interaction.reply({
            content: "❌ Le système de tickets n'est pas configuré.",
            ephemeral: true,
        });
        return;
    }
    const existing = data.tickets.find((t) => t.userId === interaction.user.id && !t.closed && (t.status === "pending" || t.status === "accepted"));
    if (existing) {
        await interaction.reply({
            content: existing.channelId
                ? `❌ Vous avez déjà un ticket ouvert : <#${existing.channelId}>`
                : "❌ Vous avez déjà une demande de ticket en attente.",
            ephemeral: true,
        });
        return;
    }
    const guild = interaction.guild;
    if (!guild)
        return;
    const requestChannel = await guild.channels.fetch(data.ticketRequestChannelId);
    if (!isTextChannel(requestChannel)) {
        await interaction.reply({
            content: "❌ Le salon de demandes de tickets est introuvable ou invalide.",
            ephemeral: true,
        });
        return;
    }
    const requestId = `${interaction.user.id}-${Date.now()}`;
    const row = new discord_js_1.ActionRowBuilder().addComponents(new discord_js_1.ButtonBuilder()
        .setCustomId(`accept_ticket:${requestId}`)
        .setLabel("Accepter")
        .setStyle(discord_js_1.ButtonStyle.Success), new discord_js_1.ButtonBuilder()
        .setCustomId(`reject_ticket:${requestId}`)
        .setLabel("Refuser")
        .setStyle(discord_js_1.ButtonStyle.Danger));
    const embed = new discord_js_1.EmbedBuilder()
        .setTitle("🎫 Nouvelle demande de ticket")
        .setDescription(`Demande envoyée par <@${interaction.user.id}>`)
        .addFields({ name: "Utilisateur", value: `<@${interaction.user.id}>`, inline: true }, { name: "Statut", value: "En attente de validation", inline: true })
        .setColor(0xFFD700);
    const requestMessage = await requestChannel.send({
        content: `📩 Nouvelle demande de ticket de <@${interaction.user.id}>`,
        embeds: [embed],
        components: [row],
    });
    data.tickets.push({
        channelId: null,
        userId: interaction.user.id,
        createdAt: Date.now(),
        closed: false,
        status: "pending",
        requestChannelId: requestChannel.id,
        requestMessageId: requestMessage.id,
        requestId,
        acceptedBy: null,
    });
    (0, storage_js_1.saveData)(data);
    await interaction.reply({
        content: "✅ Votre demande a été envoyée au staff. Elle sera acceptée ou refusée dans le salon de demandes.",
        ephemeral: true,
    });
}
async function handleCloseTicketButton(interaction) {
    const channel = interaction.channel;
    if (!isTextChannel(channel))
        return;
    const data = (0, storage_js_1.loadData)();
    const ticket = data.tickets.find((t) => t.channelId === channel.id && !t.closed);
    if (!ticket) {
        await interaction.reply({
            content: "❌ Ce salon n'est pas un ticket actif.",
            ephemeral: true,
        });
        return;
    }
    const isOwner = interaction.user.id === interaction.guild?.ownerId;
    const isTicketOwner = interaction.user.id === ticket.userId;
    const canStaffManage = interaction.member && "permissions" in interaction.member &&
        typeof interaction.member.permissions !== "string"
        ? interaction.member.permissions.has(discord_js_1.PermissionFlagsBits.ManageChannels)
        : false;
    if (!isOwner && !isTicketOwner && !canStaffManage) {
        await interaction.reply({
            content: "❌ Seul le propriétaire du serveur, le créateur du ticket ou un membre du staff peut le fermer.",
            ephemeral: true,
        });
        return;
    }
    ticket.closed = true;
    ticket.status = "rejected";
    (0, storage_js_1.saveData)(data);
    await interaction.reply("🔒 Ticket fermé. Suppression du salon dans 5 secondes...");
    setTimeout(async () => {
        try {
            await channel.delete("Ticket fermé");
        }
        catch {
            /* ignore */
        }
    }, 5000);
}
async function handleTicketDecisionButton(interaction) {
    if (!interaction.guild)
        return;
    const isStaff = (0, permissions_js_1.hasFounderAccess)(interaction.member) ||
        (interaction.member && "permissions" in interaction.member &&
            typeof interaction.member.permissions !== "string"
            ? interaction.member.permissions.has(discord_js_1.PermissionFlagsBits.ManageChannels)
            : false);
    if (!isStaff) {
        await interaction.reply({
            content: "❌ Seul le staff peut accepter ou refuser une demande de ticket.",
            ephemeral: true,
        });
        return;
    }
    const [, requestId] = interaction.customId.split(":");
    const data = (0, storage_js_1.loadData)();
    const ticket = data.tickets.find((t) => t.requestId === requestId && !t.closed);
    if (!ticket) {
        await interaction.reply({
            content: "❌ Cette demande de ticket n'existe plus.",
            ephemeral: true,
        });
        return;
    }
    const isAccept = interaction.customId.startsWith("accept_ticket");
    if (isAccept) {
        const categoryId = data.ticketCategoryId;
        if (!categoryId) {
            await interaction.reply({
                content: "❌ Aucune catégorie de tickets n'a été configurée.",
                ephemeral: true,
            });
            return;
        }
        const channel = await interaction.guild.channels.create({
            name: `ticket-${ticket.userId}`,
            type: discord_js_1.ChannelType.GuildText,
            parent: categoryId,
            permissionOverwrites: [
                {
                    id: interaction.guild.roles.everyone.id,
                    type: discord_js_1.OverwriteType.Role,
                    deny: [discord_js_1.PermissionFlagsBits.ViewChannel],
                },
                {
                    id: ticket.userId,
                    type: discord_js_1.OverwriteType.Member,
                    allow: [
                        discord_js_1.PermissionFlagsBits.ViewChannel,
                        discord_js_1.PermissionFlagsBits.SendMessages,
                        discord_js_1.PermissionFlagsBits.ReadMessageHistory,
                    ],
                },
                {
                    id: interaction.user.id,
                    type: discord_js_1.OverwriteType.Member,
                    allow: [
                        discord_js_1.PermissionFlagsBits.ViewChannel,
                        discord_js_1.PermissionFlagsBits.SendMessages,
                        discord_js_1.PermissionFlagsBits.ReadMessageHistory,
                        discord_js_1.PermissionFlagsBits.ManageChannels,
                    ],
                },
                {
                    id: interaction.guild.members.me?.id ?? interaction.guild.ownerId,
                    type: discord_js_1.OverwriteType.Member,
                    allow: [
                        discord_js_1.PermissionFlagsBits.ViewChannel,
                        discord_js_1.PermissionFlagsBits.SendMessages,
                        discord_js_1.PermissionFlagsBits.ReadMessageHistory,
                        discord_js_1.PermissionFlagsBits.ManageChannels,
                    ],
                },
                {
                    id: interaction.guild.ownerId,
                    type: discord_js_1.OverwriteType.Member,
                    allow: [
                        discord_js_1.PermissionFlagsBits.ViewChannel,
                        discord_js_1.PermissionFlagsBits.SendMessages,
                        discord_js_1.PermissionFlagsBits.ReadMessageHistory,
                        discord_js_1.PermissionFlagsBits.ManageChannels,
                    ],
                },
            ],
        });
        ticket.channelId = channel.id;
        ticket.status = "accepted";
        ticket.acceptedBy = interaction.user.id;
        (0, storage_js_1.saveData)(data);
        const closeRow = new discord_js_1.ActionRowBuilder().addComponents(new discord_js_1.ButtonBuilder()
            .setCustomId("close_ticket")
            .setLabel("Fermer le ticket")
            .setStyle(discord_js_1.ButtonStyle.Danger));
        await channel.send({
            content: `${interaction.user} a accepté le ticket de <@${ticket.userId}>.\nDécrivez votre problème ci-dessous.`,
            components: [closeRow],
        });
        try {
            const member = await interaction.guild.members.fetch(ticket.userId);
            await member.send({
                content: `✅ Votre ticket a été accepté. Vous pouvez utiliser le salon ${channel}.`,
            });
        }
        catch {
            // Le membre a peut-être désactivé ses MP.
        }
        if (interaction.message) {
            await interaction.message.edit({
                content: `✅ Demande acceptée par ${interaction.user}. Salon ouvert : ${channel}`,
                components: [],
            });
        }
        await interaction.reply({
            content: `✅ Ticket ouvert : ${channel}`,
            ephemeral: true,
        });
        return;
    }
    ticket.status = "rejected";
    ticket.closed = true;
    (0, storage_js_1.saveData)(data);
    if (interaction.message) {
        await interaction.message.edit({
            content: `❌ Demande refusée par ${interaction.user}.`,
            components: [],
        });
    }
    await interaction.reply({
        content: "✅ La demande de ticket a été refusée.",
        ephemeral: true,
    });
}
