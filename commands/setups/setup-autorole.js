const { SlashCommandBuilder, PermissionsBitField, EmbedBuilder } = require('discord.js');
const { autoroleCollection } = require('../../mongodb');
const cmdIcons = require('../../UI/icons/commandicons');
const checkPermissions = require('../../utils/checkPermissions');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('setup-autorole')
        .setDescription('Configurer ou afficher le rôle automatique pour un serveur')
        .setDefaultMemberPermissions(PermissionsBitField.Flags.ManageChannels)
        // Subcommand for setting the auto-role configuration
        .addSubcommand(sub =>
            sub
                .setName('set')
                .setDescription('Configurer le rôle automatique du serveur')
                .addStringOption(option =>
                    option.setName('serverid')
                        .setDescription('L’ID du serveur')
                        .setRequired(true))
                .addStringOption(option =>
                    option.setName('roleid')
                        .setDescription('L’ID du rôle à attribuer automatiquement')
                        .setRequired(true))
                .addBooleanOption(option =>
                    option.setName('status')
                        .setDescription('Activer ou désactiver le rôle automatique')
                        .setRequired(true))
        )
        // Subcommand for viewing the auto-role configuration
        .addSubcommand(sub =>
            sub
                .setName('view')
                .setDescription('Afficher la configuration du rôle automatique pour le serveur')
                .addStringOption(option =>
                    option.setName('serverid')
                        .setDescription('L’ID du serveur')
                        .setRequired(true))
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
            const subcommand = interaction.options.getSubcommand();
      
            const serverIdInput = interaction.options.getString('serverid');

            const guild = interaction.guild;
            const serverId = interaction.guild.id;
            if (!await checkPermissions(interaction)) return;
            if (serverIdInput !== guild.id) {
                return interaction.reply({
                    content: 'L’ID du serveur fourni ne correspond pas à l’ID de ce serveur.',
                    ephemeral: true
                });
            }

            if (subcommand === 'set') {
                // Check if the user has permission to manage channels.
                if (!interaction.member.permissions.has(PermissionsBitField.Flags.ManageChannels)) {
                    const embed = new EmbedBuilder()
                        .setColor('#ff0000')
                        .setDescription('Vous n’avez pas la permission d’utiliser cette commande.');
                    return interaction.reply({ embeds: [embed], ephemeral: true });
                }

                const roleId = interaction.options.getString('roleid');
                const status = interaction.options.getBoolean('status');

                // Optional: Additional input validation.
                if (!serverIdInput || !roleId || status === null) {
                    return interaction.reply({
                        content: 'Entrée invalide. Veuillez fournir un ID de serveur, un ID de rôle et un statut valides.',
                        ephemeral: true
                    });
                }

                // Retrieve the server owner ID.
                const serverOwnerId = guild.ownerId;
                const memberId = interaction.user.id;
                const storedConfig = await autoroleCollection.findOne({ serverId: serverIdInput });
                const designatedOwnerId = storedConfig?.ownerId;

                await autoroleCollection.updateOne(
                    { serverId: serverIdInput },
                    {
                        $set: {
                            serverId: serverIdInput,
                            roleId,
                            status,
                            ownerId: serverOwnerId
                        }
                    },
                    { upsert: true }
                );

                return interaction.reply({
                    content: `Auto-rôle mis à jour avec succès pour l’ID du serveur ${serverIdInput}.`,
                    ephemeral: true
                });
            } else if (subcommand === 'view') {
                // View the current auto-role configuration.
                const configData = await autoroleCollection.findOne({ serverId: serverIdInput });
                let description;
                if (configData) {
                    description = `**Statut :** ${configData.status ? 'Activé ✅' : 'Désactivé ❌'}\n**ID du rôle :** ${configData.roleId}\n**ID du propriétaire :** ${configData.ownerId}`
                } else {
                    description = 'Aucune configuration d’auto-rôle trouvée pour ce serveur. Veuillez la configurer avec `/setup-autorole set`.';
                }

                const embed = new EmbedBuilder()
                    .setColor('#3498db')
                    .setTitle('Configuration de l’Auto-Rôle')
                    .setDescription(description)
                    .setTimestamp();

                return interaction.reply({ embeds: [embed], ephemeral: true });
            }
        } else {
            // If not used as a slash command, alert the user.
            const embed = new EmbedBuilder()
                .setColor('#3498db')
                .setAuthor({ 
                    name: "Alerte !", 
                    iconURL: cmdIcons.dotIcon,
                    url: "https://discord.gg/PxK48bcgfH"
                })
                .setDescription('- Cette commande ne peut être utilisée qu’avec les commandes slash !\n- Veuillez utiliser `/setup-autorole`')
                .setTimestamp();
    
            await interaction.reply({ embeds: [embed] });
        }
    }
};