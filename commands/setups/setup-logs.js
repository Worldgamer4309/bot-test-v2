const { SlashCommandBuilder, PermissionsBitField, EmbedBuilder } = require('discord.js');
const { logsCollection } = require('../../mongodb');
const cmdIcons = require('../../UI/icons/commandicons');
const checkPermissions = require('../../utils/checkPermissions');
module.exports = {
    data: new SlashCommandBuilder()
        .setName('setup-logs')
        .setDescription('Configurer les salons des logs du serveur pour des événements spécifiques ou tous les événements.')
        .setDefaultMemberPermissions(PermissionsBitField.Flags.ManageGuild)
        .addSubcommand(subcommand =>
            subcommand
                .setName('event')
                .setDescription('Définir un salon de logs pour un événement spécifique.')
                .addStringOption(option =>
                    option.setName('event')
                        .setDescription('L’événement à enregistrer.')
                        .setRequired(true)
                        .addChoices(
                            { name: 'Message Supprimé', value: 'messageDelete' },
                            { name: 'Message Modifié', value: 'messageUpdate' },
                            { name: 'Membre Rejoint', value: 'memberJoin' },
                            { name: 'Membre Parti', value: 'memberLeave' },
                            { name: 'Rôle Créé', value: 'roleCreate' },
                            { name: 'Rôle Supprimé', value: 'roleDelete' },
                            { name: 'Membre Banni', value: 'memberBan' },
                            { name: 'Membre Débanni', value: 'memberUnban' },
                            { name: 'Membre expulsé', value: 'memberKick' },
                            { name: 'Salon Vocal Rejoint', value: 'voiceJoin' },
                            { name: 'Salon Vocal Quitté', value: 'voiceLeave' },
                            { name: 'Salon Créé', value: 'channelCreate' },
                            { name: 'Salon Supprimé', value: 'channelDelete' },
                            { name: 'Rôle Assigné à un Utilisateur', value: 'roleAssigned' },
                            { name: 'Rôle Retiré d’un Utilisateur', value: 'roleRemoved' },
                            { name: 'Avertissement', value: 'memberWarn' },
                            { name: 'Avertissement retiré', value: 'memberUnwarn' },
                            { name: 'Avertissements réinitialisés', value: 'memberResetWarns' },
                            { name: 'Changement de pseudo', value: 'memberNickname' },
                            { name: 'Logs de Modération', value: 'moderationLogs' },
                        ))
                .addChannelOption(option =>
                    option.setName('channel')
                        .setDescription('Le salon dans lequel enregistrer l’événement.')
                        .setRequired(true)))
        .addSubcommand(subcommand =>
            subcommand
                .setName('all')
                .setDescription('Définir un salon de logs pour tous les événements.')
                .addChannelOption(option =>
                    option.setName('channel')
                        .setDescription('Le salon dans lequel enregistrer tous les événements.')
                        .setRequired(true)))
        .addSubcommand(subcommand =>
            subcommand
                .setName('view')
                .setDescription('Afficher tous les salons des logs configurés.')),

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
            if (!interaction.member.permissions.has(PermissionsBitField.Flags.ManageChannels)) {
                const embed = new EmbedBuilder()
                    .setColor('#ff0000')
                    .setDescription('❌ Vous n’avez pas la permission d’utiliser cette commande.');
                return interaction.reply({ embeds: [embed], ephemeral: true });
            }
            const guild = interaction.guild;
            const serverId = interaction.guild.id;
            if (!await checkPermissions(interaction)) return;
        const subcommand = interaction.options.getSubcommand();
        const guildId = interaction.guild.id;

        if (subcommand === 'event') {
            const eventType = interaction.options.getString('event');
            const channel = interaction.options.getChannel('channel');

            if (!channel.isTextBased()) {
                return interaction.reply({ content: 'Veuillez sélectionner un salon textuel.', ephemeral: true });
            }

            await logsCollection.updateOne(
                { guildId, eventType },
                { $set: { channelId: channel.id } },
                { upsert: true }
            );

            return interaction.reply({
                content: `Les logs pour **${eventType}** seront désormais envoyés dans <#${channel.id}>.`,
                ephemeral: true,
            });
        }

        if (subcommand === 'all') {
            const channel = interaction.options.getChannel('channel');

            if (!channel.isTextBased()) {
                return interaction.reply({ content: 'Veuillez sélectionner un salon textuel.', ephemeral: true });
            }

            const eventTypes = [
                'messageDelete', 'messageUpdate', 'memberJoin', 'memberLeave',
                'roleCreate', 'roleDelete', 'memberBan', 'memberUnban',
                'memberKick', 'voiceJoin', 'voiceLeave', 'channelCreate', 'channelDelete',
                'roleAssigned', 'roleRemoved', 'memberWarn', 'memberUnwarn',
                'memberResetWarns', 'memberNickname', 'moderationLogs',
            ];

            await Promise.all(
                eventTypes.map(eventType =>
                    logsCollection.updateOne(
                        { guildId, eventType },
                        { $set: { channelId: channel.id } },
                        { upsert: true }
                    )
                )
            );

            return interaction.reply({
                content: `Les logs pour tous les événements seront désormais envoyés dans <#${channel.id}>.`,
                ephemeral: true,
            });
        }

        if (subcommand === 'view') {
            const configs = await logsCollection.find({ guildId }).toArray();

            if (configs.length === 0) {
                return interaction.reply({ content: 'Aucun salon des logs n’a encore été configuré.', ephemeral: true });
            }

            const embed = new EmbedBuilder()
                .setTitle('Salons des logs configurés')
                .setColor('#00FFFF');

            configs.forEach(config => {
                embed.addFields({
                    name: config.eventType,
                    value: `<#${config.channelId}>`,
                    inline: true,
                });
            });

            return interaction.reply({ embeds: [embed], ephemeral: true });
        }

    } else {
        const embed = new EmbedBuilder()
        .setColor('#3498db')
        .setAuthor({ 
            name: "Alerte !", 
            iconURL: cmdIcons.dotIcon ,
            url: "https://discord.gg/PxK48bcgfH"
        })
        .setDescription('- Cette commande ne peut être utilisée que via une commande slash !\n- Veuillez utiliser `/setup-logs`')
        .setTimestamp();
    
        await interaction.reply({ embeds: [embed] });
    
        }  
    },
};