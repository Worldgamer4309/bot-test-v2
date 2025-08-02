const {
    SlashCommandBuilder,
    EmbedBuilder,
    ChannelType,
    PermissionsBitField
} = require('discord.js');
const TicketConfig = require('../../models/ticket/TicketConfig');
const cmdIcons = require('../../UI/icons/commandicons');
const checkPermissions = require('../../utils/checkPermissions');
module.exports = {
    data: new SlashCommandBuilder()
        .setName('setup-ticket')
        .setDescription('Configurer ou consulter les paramètres des tickets pour le serveur')
        .setDefaultMemberPermissions(PermissionsBitField.Flags.ManageChannels)
        .addSubcommand(sub =>
            sub.setName('set')
                .setDescription('Définir les salons de tickets et de transcripts')
                .addChannelOption(option =>
                    option.setName('ticket_channel')
                        .setDescription('Salon où les utilisateurs peuvent créer un ticket')
                        .addChannelTypes(ChannelType.GuildText)
                        .setRequired(true))
                .addChannelOption(option =>
                    option.setName('transcript_channel')
                        .setDescription('Salon où seront envoyés les transcripts des tickets')
                        .addChannelTypes(ChannelType.GuildText)
                        .setRequired(true))
                .addRoleOption(option =>
                    option.setName('admin_role')
                        .setDescription('Rôle autorisé à gérer les tickets')
                        .setRequired(true))
                        .addBooleanOption(option =>
                            option.setName('status')
                                .setDescription('Activer ou désactiver le système de tickets')
                                .setRequired(true))        
                .addChannelOption(option =>
                    option.setName('category_support')
                        .setDescription('Catégorie pour les tickets de type "Support"')
                        .addChannelTypes(ChannelType.GuildCategory)
                        .setRequired(false))
                .addChannelOption(option =>
                    option.setName('category_unban')
                        .setDescription('Catégorie pour les tickets de type "Débannissement"')
                        .addChannelTypes(ChannelType.GuildCategory)
                        .setRequired(false))
                .addChannelOption(option =>
                    option.setName('category_other')
                        .setDescription('Catégorie pour les tickets de type "Autres"')
                        .addChannelTypes(ChannelType.GuildCategory)
                        .setRequired(false))

        )
        .addSubcommand(sub =>
            sub.setName('view')
                .setDescription('Afficher la configuration actuelle du système de tickets')
        ),

        // ✅ PROPRIÉTÉ AJOUTÉE
        // Mettez ceci à 'true' si la commande ou l'une de ses sous-commandes
        // ne doit fonctionner que sur un serveur.
        // Pour /bot, 'false' est correct car tout peut fonctionner en MP.
        guildOnly: true,

        // ✅ PROPRIÉTÉ AJOUTÉE
        // Votre handler 'interactionCreate' utilise les catégories, il est donc bon de la définir.
        category: 'bot',
    
    async execute(interaction) {
        if (interaction.isCommand && interaction.isCommand()) {
        if (!await checkPermissions(interaction)) return;
        const { options, guild, user } = interaction;
        const sub = options.getSubcommand();
        const serverId = guild.id;

        const existing = await TicketConfig.findOne({ serverId });
        const ownerOrManager = existing?.ownerId === user.id || (existing?.botManagers || []).includes(user.id);

        if (sub === 'set') {
            // ✅ Répondre immédiatement
            await interaction.deferReply({ ephemeral: true });

            try {
                const ticketChannel = options.getChannel('ticket_channel');
                const transcriptChannel = options.getChannel('transcript_channel');
                const adminRole = options.getRole('admin_role');
                const status = options.getBoolean('status');
                const categorySupport = options.getChannel('category_support');
                const categoryUnban = options.getChannel('category_unban');
                const categoryOther = options.getChannel('category_other');

                let categoryId = null;

                if (!categorySupport && !categoryUnban && !categoryOther) {
                    const createdCategory = await guild.channels.create({
                        name: '🎫・𝐓𝐈𝐂𝐊𝐄𝐓𝐒',
                        type: ChannelType.GuildCategory,
                        reason: 'Catégorie par défaut créée par le bot'
                    });
                    categoryId = createdCategory.id;
                }

                await TicketConfig.findOneAndUpdate(
                    { serverId },
                    {
                        serverId,
                        ticketChannelId: ticketChannel.id,
                        transcriptChannelId: transcriptChannel.id,
                        adminRoleId: adminRole.id,
                        status,
                        ownerId: guild.ownerId,
                        categoryId,
                        categories: {
                            support: categorySupport?.id || null,
                            debannissement: categoryUnban?.id || null,
                            autres: categoryOther?.id || null
                        }
                    },
                    { upsert: true }
                );

                return interaction.editReply({
                    content: `✔️ Le système de tickets a été mis à jour pour **${guild.name}**.`
                });

            } catch (err) {
                console.error('Erreur lors du setup-ticket set :', err);

                if (interaction.deferred || interaction.replied) {
                    return interaction.editReply({
                        content: '❌ Une erreur est survenue lors de la configuration. Veuillez réessayer plus tard.'
                    });
                } else {
                    return interaction.reply({
                        content: '❌ Une erreur est survenue et aucune réponse n’a pu être envoyée à temps.',
                        ephemeral: true
                    });
                }
            }
        }

        if (sub === 'view') {
            const config = await TicketConfig.findOne({ serverId });
            if (!config) {
                return interaction.reply({ content: '❌ Aucune configuration trouvée.', ephemeral: true });
            }

            const embed = new EmbedBuilder()
                .setColor('#3498db')
                .setTitle('🎟️ Configuration du système de tickets')
                .setDescription(`
                **Salon des tickets :** <#${config.ticketChannelId}>
                **Salon des transcriptions :** <#${config.transcriptChannelId ?? 'Non défini'}>
                **Rôle admin :** <@&${config.adminRoleId}>
                **Catégorie des tickets :** ${config.categoryId ? `<#${config.categoryId}>` : 'Non définie'}
                **Statut :** ${config.status ? '🟢 Activé' : '🔴 Désactivé'}
                `)
                .setFooter({ text: 'Configuration des tickets', iconURL: cmdIcons.dotIcon })
                .setTimestamp();

            return interaction.reply({ embeds: [embed], ephemeral: true });
        }
    } else {
        const embed = new EmbedBuilder()
            .setColor('#3498db')
            .setAuthor({ 
                name: "Alerte !", 
                iconURL: cmdIcons.dotIcon,
                url: "https://discord.gg/PxK48bcgfH"
            })
            .setDescription('- Cette commande ne peut être utilisée que via les commandes slash !\n- Veuillez utiliser `/setup-ticket`')
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });
    }
    }
};
