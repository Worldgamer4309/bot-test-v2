const { SlashCommandBuilder, PermissionsBitField, EmbedBuilder } = require('discord.js');
const { notificationsCollection } = require('../../mongodb');
const cmdIcons = require('../../UI/icons/commandicons');
const checkPermissions = require('../../utils/checkPermissions');
module.exports = {
    data: new SlashCommandBuilder()
        .setName('setup-notifications')
        .setDescription('Gérer les notifications pour YouTube, Twitch, TikTok et Instagram.')
        .setDefaultMemberPermissions(PermissionsBitField.Flags.ManageChannels)
        .addSubcommand(subcommand =>
            subcommand
                .setName('setup')
                .setDescription('Configurer les notifications pour une plateforme.')
                .addStringOption(option =>
                    option.setName('platform')
                        .setDescription('La plateforme à configurer.')
                        .setRequired(true)
                        .addChoices(
                            { name: 'YouTube', value: 'youtube' },
                            { name: 'Twitch', value: 'twitch' },
                            { name: 'TikTok', value: 'tiktok' },
                            { name: 'Instagram', value: 'instagram' },
                        ))
                .addStringOption(option =>
                    option.setName('platform_id')
                        .setDescription('ID de la chaîne YouTube, Twitch, TikTok ou du compte Instagram.')
                        .setRequired(true))
                .addChannelOption(option =>
                    option.setName('discord_channel')
                        .setDescription('Le salon Discord où envoyer les notifications.')
                        .setRequired(true))
                .addRoleOption(option =>
                    option.setName('mention_role')
                        .setDescription('Rôle principal à mentionner lors des notifications.')
                        .setRequired(false))
                .addStringOption(option =>
                    option.setName('additional_roles')
                        .setDescription('Liste d’IDs de rôles supplémentaires à mentionner (séparés par des virgules).')
                        .setRequired(false)))
        .addSubcommand(subcommand =>
            subcommand
                .setName('view')
                .setDescription('Afficher toutes les notifications configurées pour une plateforme.')
                .addStringOption(option =>
                    option.setName('platform')
                        .setDescription('La plateforme pour laquelle afficher les notifications.')
                        .setRequired(true)
                        .addChoices(
                            { name: 'YouTube', value: 'youtube' },
                            { name: 'Twitch', value: 'twitch' },
                            { name: 'TikTok', value: 'tiktok' },
                            { name: 'Instagram', value: 'instagram' },
                        )))
        .addSubcommand(subcommand =>
            subcommand
                .setName('delete')
                .setDescription('Supprimer une configuration de notification pour une plateforme.')
                .addStringOption(option =>
                    option.setName('platform')
                        .setDescription('La plateforme pour laquelle supprimer la notification.')
                        .setRequired(true)
                        .addChoices(
                            { name: 'YouTube', value: 'youtube' },
                            { name: 'Twitch', value: 'twitch' },
                            { name: 'TikTok', value: 'tiktok' },
                            { name: 'Instagram', value: 'instagram' },
                        ))
                .addStringOption(option =>
                    option.setName('platform_id')
                        .setDescription('L’ID de la plateforme à supprimer des notifications.')
                        .setRequired(true))),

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
            const guild = interaction.guild;
            const serverId = interaction.guild.id;
            if (!await checkPermissions(interaction)) return;
        const subcommand = interaction.options.getSubcommand();
        const platform = interaction.options.getString('platform');
        const guildId = interaction.guild.id;

        if (subcommand === 'setup') {
            const platformId = interaction.options.getString('platform_id');
            const discordChannel = interaction.options.getChannel('discord_channel');
            const mentionRole = interaction.options.getRole('mention_role');
            const additionalRoles = interaction.options.getString('additional_roles');

            if (!discordChannel.isTextBased()) {
                return interaction.reply({
                    content: 'Veuillez sélectionner un salon textuel pour les notifications.',
                    ephemeral: true,
                });
            }

         
            const additionalRoleIds = additionalRoles
                ? additionalRoles.split(',').map(role => role.trim()).filter(roleId => interaction.guild.roles.cache.has(roleId))
                : [];

        
            const mentionRoles = mentionRole ? [mentionRole.id, ...additionalRoleIds] : additionalRoleIds;

            try {
                await notificationsCollection.updateOne(
                    { guildId, type: platform, platformId },
                    {
                        $set: {
                            discordChannelId: discordChannel.id,
                            mentionRoles,
                            lastNotifiedId: null, 
                        },
                    },
                    { upsert: true }
                );

                const embed = new EmbedBuilder()
                    .setTitle(`Configuration des notifications ${platform.charAt(0).toUpperCase() + platform.slice(1)}`)
                    .setDescription(`Notifications ${platform} configurées avec succès !`)
                    .addFields(
                        { name: `ID ${platform.charAt(0).toUpperCase() + platform.slice(1)}`, value: platformId },
                        { name: 'Salon Discord', value: `<#${discordChannel.id}>` },
                        { name: 'Rôles mentionnés', value: mentionRoles.length > 0 ? mentionRoles.map(role => `<@&${role}>`).join(', ') : 'Aucun' }
                    )
                    .setColor('#00FF00');

                return interaction.reply({ embeds: [embed], ephemeral: true });
            } catch (error) {
                console.error('Error setting up notifications:', error);
                return interaction.reply({
                    content: 'Une erreur est survenue lors de la configuration des notifications. Veuillez réessayer plus tard.',
                    ephemeral: true,
                });
            }
        }

        if (subcommand === 'view') {
            try {
                const configs = await notificationsCollection.find({ guildId, type: platform }).toArray();

                if (configs.length === 0) {
                    return interaction.reply({
                        content: `Aucune notification ${platform} n’a été configurée pour ce serveur.`,
                        ephemeral: true,
                    });
                }

                const embed = new EmbedBuilder()
                    .setTitle(`Notifications ${platform.charAt(0).toUpperCase() + platform.slice(1)}`)
                    .setDescription(`Voici les notifications ${platform} actuellement configurées :`)
                    .setColor('#00FFFF');

                configs.forEach(config => {
                    embed.addFields({
                        name: `ID de la plateforme : ${config.platformId}`,
                        value: `Salon : <#${config.discordChannelId}>\nRôles : ${
                            config.mentionRoles && config.mentionRoles.length > 0
                                ? config.mentionRoles.map(role => `<@&${role}>`).join(', ')
                                : 'Aucun'
                        }`,
                    });
                });

                return interaction.reply({ embeds: [embed], ephemeral: true });
            } catch (error) {
                console.error('Error fetching notifications:', error);
                return interaction.reply({
                    content: 'Une erreur est survenue lors de la récupération des notifications. Veuillez réessayer plus tard.',
                    ephemeral: true,
                });
            }
        }

        if (subcommand === 'delete') {
            const platformId = interaction.options.getString('platform_id');

            try {
                // Check if the configuration exists before attempting to delete
                const existingConfig = await notificationsCollection.findOne({ 
                    guildId, 
                    type: platform, 
                    platformId 
                });

                if (!existingConfig) {
                    return interaction.reply({
                        content: `Aucune configuration de notification ${platform} trouvée pour l'identifiant de la plateforme : ${platformId}`,
                        ephemeral: true,
                    });
                }

                // Delete the notification configuration
                const result = await notificationsCollection.deleteOne({ 
                    guildId, 
                    type: platform, 
                    platformId 
                });

                if (result.deletedCount === 1) {
                    const embed = new EmbedBuilder()
                        .setTitle(`Notification ${platform.charAt(0).toUpperCase() + platform.slice(1)} supprimée`)
                        .setDescription(`La configuration de notification ${platform} pour l'identifiant de la plateforme ${platformId} a été supprimée avec succès.`)
                        .setColor('#FF0000');

                    return interaction.reply({ embeds: [embed], ephemeral: true });
                } else {
                    return interaction.reply({
                        content: `Échec de la suppression de la configuration de notification ${platform}. Veuillez réessayer.`,
                        ephemeral: true,
                    });
                }
            } catch (error) {
                console.error('Error deleting notification setup:', error);
                return interaction.reply({
                    content: 'Une erreur est survenue lors de la suppression de la configuration de notification. Veuillez réessayer plus tard.',
                    ephemeral: true,
                });
            }
        }

        else {
            const embed = new EmbedBuilder()
            .setColor('#3498db')
            .setAuthor({ 
                name: "Alerte !", 
                iconURL: cmdIcons.dotIcon ,
                url: "https://discord.gg/PxK48bcgfH"
            })
            .setDescription('- Cette commande ne peut être utilisée qu’avec des commandes slash !\n- Veuillez utiliser `/setup-notifications`')
            .setTimestamp();
        
            await interaction.reply({ embeds: [embed] });
        
            }  
        }
    },
};