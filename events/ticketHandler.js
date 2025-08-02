const {
    EmbedBuilder,
    ButtonBuilder,
    ButtonStyle,
    ActionRowBuilder,
    StringSelectMenuBuilder,
    PermissionsBitField,
    ChannelType, AttachmentBuilder
} = require('discord.js');
const ticketIcons = require('../UI/icons/ticketicons');
const TicketConfig = require('../models/ticket/TicketConfig');
const TicketUserData = require('../models/ticket/TicketUserData');
const generateTranscript = require('../utils/generateTranscript');
const fs = require('fs').promises;
const path = require('path');
const setupBanners = require('../UI/banners/SetupBanners');

let configCache = {};
let lastConfigLoad = null;
const CONFIG_REFRESH_INTERVAL = 60000; 


async function loadConfig() {
    try {
        const tickets = await TicketConfig.find({});
        const newCache = {};
        
        for (const ticket of tickets) {
            newCache[ticket.serverId] = {
                ticketChannelId: ticket.ticketChannelId,
                transcriptChannelId: ticket.transcriptChannelId,
                adminRoleId: ticket.adminRoleId,
                status: ticket.status,
                categoryId: ticket.categoryId,
                ownerId: ticket.ownerId,
                categories: ticket.categories
            };
        }
        
        configCache = newCache;
        lastConfigLoad = Date.now();
        return configCache;
    } catch (err) {
        console.error('Error loading ticket configs:', err);
        return configCache; 
    }
}


async function getConfig(force = false) {
    if (force || !lastConfigLoad || (Date.now() - lastConfigLoad > CONFIG_REFRESH_INTERVAL)) {
        await loadConfig();
    }
    return configCache;
}

module.exports = (client) => {
  
    client.on('ready', async () => {
        console.log('Initializing ticket system...');
        await loadConfig();
        
     
        setTimeout(() => setupTicketChannels(client), 5000);
        
       
        //setInterval(() => syncTicketChannels(client), 30 * 60 * 1000); 
        
       
        setInterval(() => cleanupStaleTickets(client), 15 * 60 * 1000); 
    });

 
    client.on('interactionCreate', async (interaction) => {
   
        if (interaction.isStringSelectMenu() && interaction.customId === 'select_ticket_type') {
            await handleTicketCreation(interaction, client);
        } 
      
        else if (interaction.isButton() && interaction.customId.startsWith('close_ticket_')) {
            await handleTicketClose(interaction, client);
        } 
    
        else if (interaction.isButton() && interaction.customId.startsWith('ping_staff_')) {
            await handleStaffPing(interaction, client);
        }
    });

   
    client.on('guildDelete', async (guild) => {
        try {
         
            await TicketConfig.deleteOne({ serverId: guild.id });
            await TicketUserData.deleteMany({ guildId: guild.id });
            
           
            const config = await getConfig(true);
            delete config[guild.id];
            
            console.log(`Cleaned up ticket data for deleted guild: ${guild.name} (${guild.id})`);
        } catch (err) {
            console.error(`Error cleaning up data for deleted guild ${guild.id}:`, err);
        }
    });
};


async function setupTicketChannels(client) {
    const config = await getConfig(true);
    
    for (const [guildId, settings] of Object.entries(config)) {
        if (settings.status && settings.ticketChannelId) {
            const guild = client.guilds.cache.get(guildId);
            if (!guild) continue;
            
            const ticketChannel = guild.channels.cache.get(settings.ticketChannelId);
            if (!ticketChannel) continue;
            
           
            try {
                const messages = await ticketChannel.messages.fetch({ limit: 10 });
                const botMessages = messages.filter(m => 
                    m.author.bot && 
                    m.embeds.length > 0 && 
                    m.embeds[0].data.author?.name === "Bienvenue dans le support des tickets"
                );
                
                if (botMessages.size === 0) {
                   
                    await sendTicketEmbed(ticketChannel);
                    console.log(`Initialized ticket embed in channel ${ticketChannel.name} (${ticketChannel.id})`);
                }
            } catch (err) {
                console.error(`Error checking for ticket embeds in guild ${guildId}:`, err);
            }
        }
    }
}


async function sendTicketEmbed(channel) {
    const embed = new EmbedBuilder()
        .setAuthor({ name: "Bienvenue dans le support des tickets", iconURL: ticketIcons.mainIcon })
        .setDescription(
            '- Veuillez cliquer sur le menu ci-dessous pour créer un nouveau ticket.\n\n' +
            '**Règles des tickets :**\n' +
            '- Les tickets vides ne sont pas autorisés.\n' +
            '- Merci de faire preuve de patience en attendant une réponse de notre équipe de support.'
        )

        .setFooter({ text: 'Nous sommes là pour vous aider !', iconURL: ticketIcons.modIcon })
        .setColor('#00FF00')
        .setImage(setupBanners.ticketBanner)
        .setTimestamp();

    const menu = new StringSelectMenuBuilder()
        .setCustomId('select_ticket_type')
        .setPlaceholder('Choisissez le type de ticket')
        .addOptions([
            { label: '🆘 Support', value: 'support' },
            { label: '🔓 Débannissement', value: 'debannissement' },
            { label: '🗂️ Autres', value: 'autres' },
        ]);

    const row = new ActionRowBuilder().addComponents(menu);

    try {
        return await channel.send({ embeds: [embed], components: [row] });
    } catch (err) {
        console.error(`Error sending ticket embed to channel ${channel.id}:`, err);
        return null;
    }
}


async function handleTicketCreation(interaction, client) {
    await interaction.deferReply({ ephemeral: true });

    const { guild, user, values } = interaction;
    const ticketType = values[0];

  
    const config = await TicketConfig.findOne({ serverId: guild.id });
    if (!config || !config.status) {
        return interaction.followUp({ 
            content: '⚠️ Le système de tickets n’est pas configuré ou est désactivé.',
            ephemeral: true 
        });
    }

    
    const existingTicket = await TicketUserData.findOne({ 
        userId: user.id, 
        guildId: guild.id 
    });
    
    if (existingTicket) {
        const existingChannel = guild.channels.cache.get(existingTicket.ticketChannelId);
        if (existingChannel) {
            return interaction.followUp({
                content: `❌ Vous avez déjà un ticket ouvert : ${existingChannel}`,
                ephemeral: true
            });
        } else {
          
            await TicketUserData.deleteOne({ _id: existingTicket._id });
        }
    }

  
    try {
        let parentCategory = null;

        if (config.categories) {
            if (ticketType === 'support' && config.categories.support) {
                parentCategory = config.categories.support;
            } else if (ticketType === 'debannissement' && config.categories.debannissement) {
                parentCategory = config.categories.debannissement;
            } else if (ticketType === 'autres' && config.categories.autres) {
                parentCategory = config.categories.autres;
            } else {
                parentCategory = config.categoryId || null; // fallback
            }
        }

        const ticketTypeMap = {
            support: 'support',
            debannissement: 'debannissement',
            autres: 'autres'
        };

        const mappedType = ticketTypeMap[ticketType] || null;
        const categoryId = config.categories?.[mappedType] || config.categoryId;

        const ticketChannel = await guild.channels.create({
            name: `🎫┇${ticketType}-${user.username}`,
            type: ChannelType.GuildText,
            parent: categoryId,
            permissionOverwrites: [
                { 
                    id: guild.roles.everyone, 
                    deny: [PermissionsBitField.Flags.ViewChannel] 
                },
                { 
                    id: user.id, 
                    allow: [
                        PermissionsBitField.Flags.ViewChannel, 
                        PermissionsBitField.Flags.SendMessages, 
                        PermissionsBitField.Flags.ReadMessageHistory
                    ] 
                },
                { 
                    id: config.adminRoleId, 
                    allow: [
                        PermissionsBitField.Flags.ViewChannel, 
                        PermissionsBitField.Flags.SendMessages, 
                        PermissionsBitField.Flags.ReadMessageHistory
                    ] 
                }
            ]
        });

        
        await TicketUserData.create({
            userId: user.id,
            guildId: guild.id,
            ticketChannelId: ticketChannel.id
        });

      
        const ticketId = `${user.id}-${ticketChannel.id}`;
        const ticketEmbed = new EmbedBuilder()
            .setAuthor({ name: `Ticket ${ticketType.charAt(0).toUpperCase() + ticketType.slice(1)}`, iconURL: ticketIcons.modIcon })
            .setDescription(`Bonjour ${user}, bienvenue dans notre support !\nVeuillez décrire votre problème en détail.`)
            .setFooter({ text: 'Votre satisfaction est notre priorité', iconURL: ticketIcons.heartIcon })
            .setColor('#00FF00')
            .setTimestamp();

        const closeButton = new ButtonBuilder()
            .setCustomId(`close_ticket_${ticketId}`)
            .setLabel('Fermer le ticket')
            .setStyle(ButtonStyle.Danger);

        const pingButton = new ButtonBuilder()
            .setCustomId(`ping_staff_${ticketId}`)
            .setLabel('Ping le Staff')
            .setStyle(ButtonStyle.Primary);

        const actionRow = new ActionRowBuilder().addComponents(closeButton, pingButton);

        await ticketChannel.send({ 
            content: `${user}`, 
            embeds: [ticketEmbed], 
            components: [actionRow] 
        });

      
        try {
            const confirmEmbed = new EmbedBuilder()
                .setColor(0x0099ff)
                .setAuthor({ name: "Ticket créé !", iconURL: ticketIcons.correctIcon })
                .setDescription(`Votre ticket **${ticketType}** a été créé.`)
                .addFields({ name: 'Salon du ticket', value: `${ticketChannel.url}` })
                .setFooter({ text: 'Merci de nous avoir contactés !', iconURL: ticketIcons.modIcon })
                .setTimestamp();

            await user.send({ embeds: [confirmEmbed] });
        } catch (err) {
            console.log(`Could not send DM to user ${user.tag}`);
        }

        return interaction.followUp({ 
            content: `✅ Votre ticket a été créé : ${ticketChannel}`,
            ephemeral: true 
        });
    } catch (err) {
        console.error(`Error creating ticket for ${user.tag}:`, err);
        return interaction.followUp({ 
            content: '❌ Échec de la création du ticket. Veuillez réessayer plus tard.',
            ephemeral: true 
        });
    }
}


async function handleTicketClose(interaction, client) {
    await interaction.deferReply({ ephemeral: true });

    const ticketId = interaction.customId.replace('close_ticket_', '');
    const [userId, channelId] = ticketId.split('-');
    const { guild, user } = interaction;

  
    const config = await TicketConfig.findOne({ serverId: guild.id });
    
    if (!config) {
        return interaction.followUp({ 
            content: '❌ Configuration des tickets introuvable.',
            ephemeral: true 
        });
    }
    
    // Seul le rôle adminRoleId peut fermer le ticket
    const isAdminRole = interaction.member.roles.cache.has(config.adminRoleId);
    
    if (!isAdminRole) {
        return interaction.followUp({ 
            content: '❌ Seul le rôle autorisé peut fermer ce ticket.',
            ephemeral: true 
        });
    }


    try {
        const transcriptAttachment = await generateTranscript(interaction.channel, client);
        
   
        const ticketOwner = await client.users.fetch(userId).catch(() => null);
        if (ticketOwner) {
            const dmEmbed = new EmbedBuilder()
                .setColor(0x0099ff)
                .setAuthor({ name: "Ticket fermé", iconURL: ticketIcons.correctIcon })
                .setDescription(`Votre ticket dans **${guild.name}** a été fermé.`)
                .setTimestamp()
                .setFooter({ text: 'Merci d’avoir utilisé notre système de support !', iconURL: ticketIcons.modIcon });

            try {
                await ticketOwner.send({
                    content: 'Voici la transcription de votre ticket :',
                    embeds: [dmEmbed],
                    files: [transcriptAttachment]
                });
            } catch (err) {
                console.warn(`Could not DM user ${ticketOwner.tag}:`, err.message);
            }
        }

       
        if (config.transcriptChannelId) {
            const logChannel = guild.channels.cache.get(config.transcriptChannelId);
            if (logChannel) {
                const logEmbed = new EmbedBuilder()
                    .setColor('#5865F2')
                    .setTitle('Ticket fermé')
                    .addFields(
                        { name: 'Ticket', value: interaction.channel.name, inline: true },
                        { name: 'Fermé par', value: user.tag, inline: true },
                        { name: 'Propriétaire initial', value: ticketOwner?.tag || 'Inconnu', inline: true }
                    )
                    .setTimestamp();
                
                await logChannel.send({ 
                    content: `📩 Transcription du ticket  ${interaction.channel.name}`,
                    embeds: [logEmbed],
                    files: [transcriptAttachment] 
                });
            }
        }

        await interaction.followUp({ 
            content: '✅ Fermeture du ticket dans 5 secondes...',
            ephemeral: true 
        });


setTimeout(async () => {
    try {
        const channel = await guild.channels.fetch(channelId).catch(() => null);
        if (channel) {
            await channel.delete();
            console.log(`Deleted ticket channel: ${channel.id}`);
        } else {
            console.warn(`Channel ${channelId} not found. Possibly already deleted.`);
        }

        await TicketUserData.deleteOne({ userId, guildId: guild.id });

     
        try {
            await fs.unlink(transcriptAttachment.attachment);
        } catch (err) {
            console.warn("Failed to delete transcript file:", err.message);
        }
    } catch (err) {
        console.error("Error while closing ticket:", err);
    }
}, 5000);

    } catch (err) {
        console.error("Error generating transcript:", err);
        return interaction.followUp({ 
            content: '❌ Échec de la fermeture du ticket. Veuillez réessayer.',
            ephemeral: true 
        });
    }
}
async function handleStaffPing(interaction, client) {
    await interaction.deferReply({ ephemeral: true });

    const { guild, channel, member } = interaction;
    const configEntry = await TicketConfig.findOne({ serverId: guild.id });

    if (!configEntry || !configEntry.adminRoleId) {
        return interaction.followUp({
            embeds: [
                new EmbedBuilder()
                    .setColor('Red')
                    .setTitle('⚠️ Rôle du staff non configuré')
                    .setDescription('Impossible d’alerter le staff car aucun rôle admin n’est défini pour les tickets.')
            ],
            ephemeral: true
        });
    }

    const userData = await TicketUserData.findOne({ userId: member.id, guildId: guild.id });
    const now = new Date();

    if (userData?.lastPing && (now - userData.lastPing < 6 * 60 * 60 * 1000)) {
        const nextPing = new Date(userData.lastPing.getTime() + 6 * 60 * 60 * 1000);
        return interaction.followUp({
            embeds: [
                new EmbedBuilder()
                    .setColor('Red')
                    .setTitle('🕒 Temps de recharge actif')
                    .setDescription(`Vous pourrez à nouveau alerter le staff <t:${Math.floor(nextPing.getTime() / 1000)}:R>.`)
            ],
            ephemeral: true
        });
    }

    const staffPingEmbed = new EmbedBuilder()
    .setColor('Orange')
    .setAuthor({ name: "Assistance du staff demandée", iconURL: ticketIcons.pingIcon })
    .setDescription(`${member} a demandé de l’aide dans ce ticket.`)
    .setFooter({ text: 'Notification envoyée via le système de tickets', iconURL: member.displayAvatarURL() })
    .setTimestamp();


    await channel.send({
        content: `<@&${configEntry.adminRoleId}>`,
        embeds: [staffPingEmbed]
    });

    await TicketUserData.updateOne(
        { userId: member.id, guildId: guild.id },
        { $set: { lastPing: now } },
        { upsert: true }
    );

    const confirmationEmbed = new EmbedBuilder()
        .setColor('Green')
        .setTitle('✅ Staff notifié')
        .setDescription('Un membre de l\'équipe support a été prévenu et vous assistera sous peu.');

    await interaction.followUp({ embeds: [confirmationEmbed], ephemeral: true });
}
async function cleanupStaleTickets(client) {
    const allTickets = await TicketUserData.find({});
    for (const ticket of allTickets) {
        const guild = client.guilds.cache.get(ticket.guildId);
        if (!guild) continue;

        const channel = guild.channels.cache.get(ticket.ticketChannelId);
        if (!channel) {
            await TicketUserData.deleteOne({ _id: ticket._id });
            console.log(`Cleaned up stale ticket for user ${ticket.userId} in guild ${ticket.guildId}`);
        }
    }
}
