const { SlashCommandBuilder, EmbedBuilder, PermissionsBitField } = require('discord.js');
const { nqnCollection, serverConfigCollection } = require('../../mongodb');
const cmdIcons = require('../../UI/icons/commandicons');
const checkPermissions = require('../../utils/checkPermissions');
module.exports = {
    data: new SlashCommandBuilder()
        .setName('setup-nqn')
        .setDescription('Configurer ou afficher le statut de NQN pour un serveur')
        .setDefaultMemberPermissions(PermissionsBitField.Flags.ManageChannels)
        // Subcommand for setting the NQN status
        .addSubcommand(sub =>
            sub
                .setName('set')
                .setDescription('Activer ou désactiver NQN')
                .addStringOption(option =>
                    option.setName('serverid')
                        .setDescription('L\'identifiant du serveur')
                        .setRequired(true))
                .addBooleanOption(option =>
                    option.setName('status')
                        .setDescription('Activer ou désactiver NQN')
                        .setRequired(true))
        )
        // Subcommand for viewing the current NQN status
        .addSubcommand(sub =>
            sub
                .setName('view')
                .setDescription('Afficher le statut actuel de NQN')
                .addStringOption(option =>
                    option.setName('serverid')
                        .setDescription('L\'identifiant du serveur')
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
            const guild = interaction.guild;
            const serverId = interaction.guild.id;
            if (!await checkPermissions(interaction)) return;
            const subcommand = interaction.options.getSubcommand();
            const serverIdInput = interaction.options.getString('serverid');

          
            if (serverIdInput !== guild.id) {
                return interaction.reply({
                    content: "L'identifiant du serveur fourni ne correspond pas à celui de ce serveur.",
                    ephemeral: true
                });
            }

            if (subcommand === 'set') {
              
                if (!interaction.member.permissions.has(PermissionsBitField.Flags.ManageChannels)) {
                    const embed = new EmbedBuilder()
                        .setColor('#ff0000')
                        .setDescription("Vous n'avez pas la permission d'utiliser cette commande.");
                    return interaction.reply({ embeds: [embed], ephemeral: true });
                }

                const status = interaction.options.getBoolean('status');
                if (status === null) {
                    return interaction.reply({
                        content: 'Entrée invalide. Veuillez fournir un statut valide.',
                        ephemeral: true
                    });
                }

                const serverOwnerId = guild.ownerId;



                await nqnCollection.updateOne(
                    { serverId: serverIdInput },
                    { $set: { serverId: serverIdInput, status, ownerId: serverOwnerId } },
                    { upsert: true }
                );

                return interaction.reply({
                    content: `Statut NQN mis à jour avec succès pour l'ID de serveur ${serverIdInput}.`,
                    ephemeral: true
                });
            } else if (subcommand === 'view') {
                const guild = interaction.guild;
                const serverId = interaction.guild.id;
                const configMangerData = await serverConfigCollection.findOne({ serverId });
                const botManagers = configMangerData ? configMangerData.botManagers || [] : [];
          
                if (!botManagers.includes(interaction.user.id) && interaction.user.id !== guild.ownerId) {
                    return interaction.reply({ 
                        content: '❌ Seul le **propriétaire du serveur** ou les **gestionnaires du bot** peuvent utiliser cette commande.', 
                        ephemeral: true
                    });
                }
                const configData = await nqnCollection.findOne({ serverId: serverIdInput });
                let description;
                if (configData) {
                    description = `**Statut :** ${configData.status ? 'Activé' : 'Désactivé'}\n**ID Propriétaire :** ${configData.ownerId}`;
                } else {
                    description = 'Aucune configuration trouvée pour NQN. Veuillez la configurer à l’aide de la commande `/setnqnstatus set`.';
                }

                const embed = new EmbedBuilder()
                    .setColor('#3498db')
                    .setTitle('Configuration du statut NQN')
                    .setDescription(description)
                    .setTimestamp();

                return interaction.reply({ embeds: [embed], ephemeral: true });
            }
        } else {
            // If not used as a slash command, send an alert embed.
            const embed = new EmbedBuilder()
                .setColor('#3498db')
                .setAuthor({
                    name: "Alerte !",
                    iconURL: cmdIcons.dotIcon,
                    url: "https://discord.gg/PxK48bcgfH"
                })
                .setDescription('- Cette commande ne peut être utilisée qu’en tant que commande slash !\n- Veuillez utiliser `/setnqnstatus`')
                .setTimestamp();

            await interaction.reply({ embeds: [embed] });
        }
    }
};

