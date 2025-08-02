const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
const AiChat = require('../../models/aichat/aiModel');
const cmdIcons = require('../../UI/icons/commandicons');
const checkPermissions = require('../../utils/checkPermissions');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('setup-aichat')
        .setDescription('Configurer les fonctionnalités de chat IA pour votre serveur')
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
        .addSubcommand(subcommand =>
            subcommand
                .setName('set')
                .setDescription('Définir un salon pour le chat IA et l’activer/désactiver')
                .addChannelOption(option => 
                    option.setName('channel')
                        .setDescription('Le salon à utiliser pour le chat IA')
                        .setRequired(true))
                .addStringOption(option =>
                    option.setName('status')
                        .setDescription('Activer ou désactiver le chat IA')
                        .setRequired(true)
                        .addChoices(
                            { name: 'Activé', value: 'on' },
                            { name: 'Désactivé', value: 'off' }
                        ))
        )
        .addSubcommand(subcommand =>
            subcommand
                .setName('view')
                .setDescription('Afficher les paramètres actuels du chat IA')
        )
        .addSubcommand(subcommand =>
            subcommand
                .setName('disable')
                .setDescription('Désactiver le chat IA pour votre serveur')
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
        
            
            const subcommand = interaction.options.getSubcommand();
            const guildId = interaction.guild.id;
            if (!await checkPermissions(interaction)) return;
            if (subcommand === 'set') {
                await interaction.deferReply({ ephemeral: true });
                const channel = interaction.options.getChannel('channel');
                const status = interaction.options.getString('status');
                const isEnabled = status === 'on';

                try {
                 
                    const existingConfig = await AiChat.getConfig(guildId);
                    
                 
                    await AiChat.setConfig(guildId, channel.id, isEnabled, interaction.user.id);
                    
                    let updateMessage;
                    if (existingConfig) {
                        updateMessage = existingConfig.channelId !== channel.id ? 
                            `✅ Le chat IA a été ${isEnabled ? 'activé' : 'désactivé'} et déplacé vers ${channel}.` :
                            `✅ Le chat IA a été ${isEnabled ? 'activé' : 'désactivé'} dans ${channel}.`;
                    } else {
                        updateMessage = `✅ Le chat IA a été ${isEnabled ? 'activé' : 'désactivé'} dans ${channel}.`;
                    }
                    
                    await interaction.editReply({ content: updateMessage });
                } catch (error) {
                    console.error(`Error setting up AI chat for guild ${guildId}:`, error);
                    await interaction.editReply({
                        content: '❌ Une erreur est survenue lors de l’enregistrement des paramètres. Veuillez réessayer plus tard.'
                    });
                }
            } else if (subcommand === 'view') {
                await interaction.deferReply({ ephemeral: true });
                try {
                    // Use model method to get config
                    const config = await AiChat.getConfig(guildId);
                    
                    if (!config) {
                        await interaction.editReply({
                            content: '❓ Le chat IA n’a pas encore été configuré pour ce serveur.'
                        });
                        return;
                    }

                    const channel = interaction.guild.channels.cache.get(config.channelId) || 'Unknown channel';
                    
                    await interaction.editReply({
                        content: `**Configuration du Chat IA**\n` +
                            `**Salon :** ${channel}\n` +
                            `**Statut :** ${config.isEnabled ? '✅ Activé' : '❌ Désactivé'}\n` +
                            `**Dernière mise à jour :** ${config.updatedAt?.toLocaleString() || 'Inconnue'}\n`,
                    });
                } catch (error) {
                    console.error(`Error fetching AI chat config for guild ${guildId}:`, error);
                    await interaction.editReply({
                        content: '❌ Une erreur est survenue lors de la récupération des paramètres. Veuillez réessayer plus tard.'
                    });
                }
            } else if (subcommand === 'disable') {
                await interaction.deferReply({ ephemeral: true });
                try {
              
                    const config = await AiChat.getConfig(guildId);
                    
                    if (!config) {
                        await interaction.editReply({
                            content: '❓ Le chat IA n’a pas encore été configuré pour ce serveur.',
                        });
                        return;
                    }
                    
                    await AiChat.disableChat(guildId, interaction.user.id);
                    
                    await interaction.editReply({
                        content: `✅ Le chat IA a été désactivé pour ce serveur.`,
                    });
                } catch (error) {
                    console.error(`Error disabling AI chat for guild ${guildId}:`, error);
                    await interaction.editReply({
                        content: '❌ Une erreur est survenue lors de la désactivation du chat IA. Veuillez réessayer plus tard.'
                    });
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
                .setDescription('- Cette commande ne peut être utilisée que via les commandes slash !\n- Veuillez utiliser `/setup-aichat`')
                .setTimestamp();

            await interaction.reply({ embeds: [embed] });
        }
    }
};