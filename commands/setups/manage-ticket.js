const {
    SlashCommandBuilder,
    EmbedBuilder,
    PermissionsBitField,
    ChannelType, AttachmentBuilder
} = require('discord.js');
const TicketConfig = require('../../models/ticket/TicketConfig');
const TicketUserData = require('../../models/ticket/TicketUserData');
const ticketIcons = require('../../UI/icons/ticketicons');
const generateTranscript = require('../../utils/generateTranscript');
const setupBanners = require('../../UI/banners/SetupBanners');
const cmdIcons = require('../../UI/icons/commandicons');
module.exports = {
    data: new SlashCommandBuilder()
        .setName('manage-ticket')
        .setDescription('Gérer le système de tickets')
        .addSubcommand(sub =>
            sub.setName('create')
                .setDescription('Créer un nouveau ticket manuellement')
                .addStringOption(option =>
                    option.setName('type')
                        .setDescription('Type de ticket à créer')
                        .setRequired(true)
                        .addChoices(
                            { name: 'Support', value: 'support' },
                            { name: 'Débannissement', value: 'debannissement' },
                            { name: 'Autres', value: 'autres' },
                        ))
                .addUserOption(option =>
                    option.setName('user')
                        .setDescription('Utilisateur pour qui créer le ticket (mod uniquement)')
                        .setRequired(false))
                .addStringOption(option =>
                    option.setName('reason')
                        .setDescription('Raison initiale du ticket')
                        .setRequired(false))
        )
        .addSubcommand(sub =>
            sub.setName('close')
                .setDescription('Fermer un ticket')
                .addStringOption(option =>
                    option.setName('reason')
                        .setDescription('Raison de la fermeture du ticket')
                        .setRequired(false))
        )
        .addSubcommand(sub =>
            sub.setName('refresh')
                .setDescription('Rafraîchir le message de création de ticket dans le salon dédié')
        ),

        // ✅ PROPRIÉTÉ AJOUTÉE
        // Mettez ceci à 'true' si la commande ou l'une de ses sous-commandes
        // ne doit fonctionner que sur un serveur.
        // Pour /bot, 'false' est correct car tout peut fonctionner en MP.
        guildOnly: true,

        // ✅ PROPRIÉTÉ AJOUTÉE
        // Votre handler 'interactionCreate' utilise les catégories, il est donc bon de la définir.
        category: 'bot',
   
    async execute(interaction, client) {
        if (interaction.isCommand && interaction.isCommand()) {
        const { options, guild, user, channel, member } = interaction;
        const subCommand = options.getSubcommand();
        
        // Get server config
        const config = await TicketConfig.findOne({ serverId: guild.id });
        if (!config) {
            return interaction.reply({
                content: '❌ Le système de tickets n’est pas configuré pour ce serveur. Utilisez d’abord `/setup-ticket`.',
                ephemeral: true
            });
        }

        // Check if the ticket system is enabled
        if (!config.status) {
            return interaction.reply({
                content: '❌ Le système de tickets est actuellement désactivé sur ce serveur.',
                ephemeral: true
            });
        }

        // Handle refresh command
        if (subCommand === 'refresh') {
            const hasPermission = member.permissions.has(PermissionsBitField.Flags.ManageChannels) ||
                                config.ownerId === user.id ||
                                member.roles.cache.has(config.adminRoleId);

            if (!hasPermission) {
                return interaction.reply({
                    content: '❌ Vous n’avez pas la permission de rafraîchir le message de ticket.',
                    ephemeral: true
                });
            }

            const ticketChannel = guild.channels.cache.get(config.ticketChannelId);
            if (!ticketChannel) {
                return interaction.reply({
                    content: '❌ Le salon de ticket configuré est introuvable. Veuillez vérifier les paramètres.',
                    ephemeral: true
                });
            }

            // ✅ Répond d'abord pour éviter le délai
            await interaction.deferReply({ ephemeral: true });

            const success = await sendTicketEmbed(ticketChannel);

            return interaction.editReply({
                content: success
                    ? '✅ Le message de création de ticket a été rafraîchi.'
                    : '❌ Une erreur est survenue lors de l’envoi du message de ticket.'
            });
        }

        // Handle create command
        if (subCommand === 'create') {
            const ticketType = options.getString('type');
            const targetUser = options.getUser('user') || user;
            const reason = options.getString('reason');
            
            // Check if creating for someone else and if user has permission
            if (targetUser.id !== user.id) {
                const hasPermission = member.permissions.has(PermissionsBitField.Flags.ManageChannels) || 
                                    config.ownerId === user.id || 
                                    member.roles.cache.has(config.adminRoleId);
                
                if (!hasPermission) {
                    return interaction.reply({
                        content: '❌ Vous n’avez pas la permission de créer des tickets pour d’autres utilisateurs.',
                        ephemeral: true
                    });
                }
            }
            
            // Check for existing tickets
            const existingTicket = await TicketUserData.findOne({ 
                userId: targetUser.id, 
                guildId: guild.id 
            });
            
            if (existingTicket) {
                const existingChannel = guild.channels.cache.get(existingTicket.ticketChannelId);
                if (existingChannel) {
                    return interaction.reply({
                        content: `❌ ${targetUser} a déjà un ticket ouvert : ${existingChannel}`,
                        ephemeral: true
                    });
                } else {
                    // Clean up stale data if channel doesn't exist
                    await TicketUserData.deleteOne({ 
                        userId: targetUser.id, 
                        guildId: guild.id 
                    });
                }
            }
            
            await interaction.deferReply({ ephemeral: true });

            let parentCategoryId = config.categoryId; // fallback

            if (config.categories) {
                if (ticketType === 'support' && config.categories.support) parentCategoryId = config.categories.support;
                else if (ticketType === 'debannissement' && config.categories.debannissement) parentCategoryId = config.categories.debannissement;
                else if (ticketType === 'autres' && config.categories.autres) parentCategoryId = config.categories.autres;
            }
            
            // Create ticket channel
            const ticketChannel = await guild.channels.create({
                name: `${targetUser.username}-${ticketType}`,
                type: ChannelType.GuildText,
                parent: parentCategoryId || null,
                permissionOverwrites: [
                    { 
                        id: guild.roles.everyone, 
                        deny: [PermissionsBitField.Flags.ViewChannel] 
                    },
                    { 
                        id: targetUser.id, 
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
            
            // Create ticket in database
            await TicketUserData.create({
                userId: targetUser.id,
                guildId: guild.id,
                ticketChannelId: ticketChannel.id
            });
            
            // Send ticket welcome message with buttons
            await sendTicketWelcomeMessage(ticketChannel, targetUser, reason, ticketType);
            
            return interaction.followUp({
                content: `✅ Ticket créé avec succès dans ${ticketChannel}`,
                ephemeral: true
            });
        }
        
        // Handle close command
        if (subCommand === 'close') {
            // Check if this is a ticket channel
            const ticketData = await TicketUserData.findOne({ 
                ticketChannelId: channel.id,
                guildId: guild.id
            });
            
            if (!ticketData) {
                return interaction.reply({
                    content: '❌ Cette commande ne peut être utilisée que dans les salons de tickets.',
                    ephemeral: true
                });
            }
        
            // Seul le rôle adminRoleId peut fermer le ticket
            const isAdminRole = member.roles.cache.has(config.adminRoleId);
            if (!isAdminRole) {
                return interaction.reply({
                    content: '❌ Seul le rôle autorisé peut fermer ce ticket.',
                    ephemeral: true
                });
            }
        
            await interaction.deferReply({ ephemeral: true });
            
            const reason = options.getString('reason') || 'Aucune raison fournie';
            const ticketOwner = await client.users.fetch(ticketData.userId).catch(() => null);
            
            // Generate transcript
            const transcriptAttachment = await generateTranscript(channel, client);
            
            // Notify the ticket owner
            if (ticketOwner) {
                const closeEmbed = new EmbedBuilder()
                    .setColor('#FF5555')
                    .setAuthor({ name: "Ticket Fermé", iconURL: ticketIcons.correctIcon })
                    .setDescription(`Votre ticket dans **${guild.name}** a été fermé.`)
                    .addFields({ name: 'Raison de la fermeture', value: reason })
                    .setFooter({ text: 'Merci d\'avoir utilisé notre système de support !', iconURL: ticketIcons.modIcon })
                    .setTimestamp();
                
                await ticketOwner.send({
                    content: 'Voici la transcription de votre ticket :',
                    embeds: [closeEmbed],
                    files: [transcriptAttachment]
                }).catch(err => {
                    console.warn(`Could not DM user ${ticketOwner.tag}:`, err.message);
                });
            }
            
            // Send transcript to log channel
            if (config.transcriptChannelId) {
                const logChannel = guild.channels.cache.get(config.transcriptChannelId);
                if (logChannel) {
                    const logEmbed = new EmbedBuilder()
                        .setColor('#5865F2')
                        .setTitle('Ticket Fermé')
                        .addFields(
                            { name: 'Ticket', value: channel.name, inline: true },
                            { name: 'Fermé par', value: user.tag, inline: true },
                            { name: 'Raison', value: reason }
                        )
                        .setTimestamp();
                    
                    await logChannel.send({ 
                        content: `📩 Transcription du ticket ${channel.name}`,
                        embeds: [logEmbed],
                        files: [transcriptAttachment] 
                    });
                }
            }
            
            await interaction.followUp({
                content: '✅ Fermeture du ticket dans 5 secondes...',
                ephemeral: true
            });
            
            // Delete channel and clean up database
            setTimeout(async () => {
                try {
                    await channel.delete();
                    await TicketUserData.deleteOne({ _id: ticketData._id });
                } catch (err) {
                    console.error("Error deleting ticket channel:", err);
                }
            }, 5000);
        }
    } else {
        const embed = new EmbedBuilder()
            .setColor('#3498db')
            .setAuthor({ 
                name: "Alerte !", 
                iconURL: cmdIcons.dotIcon,
                url: "https://discord.gg/PxK48bcgfH"
            })
            .setDescription('- Cette commande ne peut être utilisée que via des commandes slash !\n- Veuillez utiliser `/manage-ticket`')
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });
    }
    }
};

// Helper function to send the ticket creation embed
async function sendTicketEmbed(channel) {

    const embed = new EmbedBuilder()
        .setAuthor({ name: "Bienvenue dans le support des tickets", iconURL: ticketIcons.mainIcon })
        .setDescription(
            '- Veuillez cliquer sur le menu ci-dessous pour créer un nouveau ticket.\n\n' +
            '**Règles des tickets :**\n' +
            '- Les tickets vides ne sont pas autorisés.\n' +
            '- Merci de patienter pendant que notre équipe de support vous répond.'
        )
        .setFooter({ text: 'Nous sommes là pour vous aider !', iconURL: ticketIcons.modIcon })
        .setColor('#00FF00')
        .setImage(setupBanners.ticketBanner)
        .setTimestamp();

    const { StringSelectMenuBuilder, ActionRowBuilder } = require('discord.js');
    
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
        // First try to fetch recent messages to avoid duplicate embeds
        const messages = await channel.messages.fetch({ limit: 10 });
        const botMessages = messages.filter(m => 
            m.author.bot && 
            m.embeds.length > 0 && 
            m.embeds[0].data.author?.name === "Bienvenue dans le support des tickets"
        );
        
        if (botMessages.size > 0) {
            // Update existing message instead of creating a new one
            await botMessages.first().edit({ embeds: [embed], components: [row] });
        } else {
            // Send new message
            await channel.send({ embeds: [embed], components: [row] });
        }
        return true;
    } catch (err) {
        console.error("Error sending ticket menu:", err);
        return false;
    }
}

// Helper function to send ticket welcome message
async function sendTicketWelcomeMessage(channel, user, reason, ticketType) {
    const { ButtonBuilder, ButtonStyle, ActionRowBuilder } = require('discord.js');
    
    const ticketId = `${user.id}-${channel.id}`;
    const ticketEmbed = new EmbedBuilder()
        .setAuthor({ name: `Ticket ${ticketType.charAt(0).toUpperCase() + ticketType.slice(1)}`, iconURL: ticketIcons.modIcon })
        .setDescription(`Bonjour ${user}, bienvenue dans notre support !\n${reason ? `**Raison :** ${reason}\n\n` : ''}Merci de décrire votre problème en détail.`)
        .setFooter({ text: 'Votre satisfaction est notre priorité', iconURL: ticketIcons.heartIcon })
        .setColor('#00FF00')
        .setTimestamp();

    const closeButton = new ButtonBuilder()
        .setCustomId(`close_ticket_${ticketId}`)
        .setLabel('Fermer le Ticket')
        .setStyle(ButtonStyle.Danger);

    const pingButton = new ButtonBuilder()
        .setCustomId(`ping_staff_${ticketId}`)
        .setLabel('Ping le Staff')
        .setStyle(ButtonStyle.Primary);

    const actionRow = new ActionRowBuilder().addComponents(closeButton, pingButton);

    await channel.send({ 
        content: `${user}`,
        embeds: [ticketEmbed], 
        components: [actionRow] 
    });
    
    // Try to send a DM to the user
    const confirmEmbed = new EmbedBuilder()
        .setColor(0x0099ff)
        .setAuthor({ name: "Ticket créé !", iconURL: ticketIcons.correctIcon })
        .setDescription(`Votre ticket **${ticketType}** a été créé.`)
        .addFields({ name: 'Salon du ticket', value: `${channel.url}` })
        .setFooter({ text: 'Merci de nous avoir contactés !', iconURL: ticketIcons.modIcon })
        .setTimestamp();

    try {
        await user.send({ embeds: [confirmEmbed] });
    } catch (e) {
        console.log("Could not send DM to user");
    }
}