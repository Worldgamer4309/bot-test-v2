const { SlashCommandBuilder, EmbedBuilder, PermissionsBitField } = require('discord.js');
const { serverLevelingLogsCollection } = require('../../mongodb');
const checkPermissions = require('../../utils/checkPermissions');
const cmdIcons = require('../../UI/icons/commandicons');
module.exports = {
    data: new SlashCommandBuilder()
        .setName('setup-leveling')
        .setDescription('Gérer les paramètres du système de niveaux pour le serveur')
        .setDefaultMemberPermissions(PermissionsBitField.Flags.ManageGuild)
        .addSubcommand(sub =>
            sub.setName('set')
                .setDescription('Activer ou désactiver le système de niveaux et définir un salon de logs')
                .addStringOption(option =>
                    option.setName('channelid')
                        .setDescription('ID du salon pour les logs de niveaux')
                        .setRequired(true))
                .addBooleanOption(option =>
                    option.setName('enabled')
                        .setDescription('Activer ou désactiver le système de niveaux')
                        .setRequired(true))
        )
        .addSubcommand(sub =>
            sub.setName('view')
                .setDescription('Afficher la configuration actuelle du système de niveaux')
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
      const guild = interaction.guild;
      const serverId = interaction.guild.id;
      if (!await checkPermissions(interaction)) return;
        const subcommand = interaction.options.getSubcommand();
 

        if (subcommand === 'set') {
            if (!interaction.member.permissions.has(PermissionsBitField.Flags.ManageGuild)) {
                return interaction.reply({ embeds: [new EmbedBuilder().setColor('#ff0000').setDescription('Vous n\'avez pas la permission d\'utiliser cette commande.')], ephemeral: true });
            }

            const channelId = interaction.options.getString('channelid');
            const enabled = interaction.options.getBoolean('enabled');

            const channel = interaction.guild.channels.cache.get(channelId);
            if (!channel) {
                return interaction.reply({ content: 'ID de salon invalide. Veuillez fournir un ID de salon valide appartenant à ce serveur.', ephemeral: true });
            }

            try {
                await serverLevelingLogsCollection.updateOne(
                    { serverId },
                    { $set: { levelLogsChannelId: channelId, levelingEnabled: enabled } },
                    { upsert: true }
                );

                const embed = new EmbedBuilder()
                    .setColor(enabled ? '#00ff00' : '#ff0000')
                    .setDescription(`Le système de niveaux a été **${enabled ? 'activé' : 'désactivé'}**.\nLes logs seront envoyés dans <#${channelId}>.`);
                return interaction.reply({ embeds: [embed] });
            } catch (error) {
                console.error('Error setting leveling:', error);
                return interaction.reply({ embeds: [new EmbedBuilder().setColor('#ff0000').setDescription('Une erreur est survenue lors de la configuration du système de niveau.')], ephemeral: true });
            }
        } else if (subcommand === 'view') {
            try {
                const configData = await serverLevelingLogsCollection.findOne({ serverId });

                if (!configData) {
                    return interaction.reply({ embeds: [new EmbedBuilder().setColor('#ff0000').setDescription('⚠️ Aucune configuration de niveau trouvée pour ce serveur.')], ephemeral: true });
                }

                const embed = new EmbedBuilder()
                    .setColor('#3498db')
                    .setTitle('Configuration du système de niveaux')
                    .setDescription(`**Statut :** ${configData.levelingEnabled ? '✅ Activé' : '❌ Désactivé'}\n**Salon de logs :** ${configData.levelLogsChannelId ? `<#${configData.levelLogsChannelId}>` : 'Non défini'}`)
                    .setTimestamp();
                return interaction.reply({ embeds: [embed] });
            } catch (error) {
                console.error('Error fetching leveling settings:', error);
                return interaction.reply({ embeds: [new EmbedBuilder().setColor('#ff0000').setDescription('❌ Une erreur est survenue lors de la récupération des paramètres du système de niveaux.')], ephemeral: true });
            }
        }
    } else {
        const embed = new EmbedBuilder()
            .setColor('#3498db')
            .setAuthor({ 
                name: "Alerte !", 
                iconURL: cmdIcons.dotIcon,
                url: "https://discord.gg/PxK48bcgfH"
            })
            .setDescription('- Cette commande peut uniquement être utilisée via les commandes slash !\n- Veuillez utiliser `/setup-leveling`')
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });
    }
    }
};