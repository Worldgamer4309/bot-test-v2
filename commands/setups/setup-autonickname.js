const { SlashCommandBuilder, PermissionsBitField, EmbedBuilder } = require('discord.js');
const { nicknameConfigs } = require('../../mongodb');
const cmdIcons = require('../../UI/icons/commandicons');
const checkPermissions = require('../../utils/checkPermissions');
module.exports = {
    data: new SlashCommandBuilder()
        .setName('setup-autonickname')
        .setDescription('Configurer ou consulter le changeur automatique de surnoms.')
        // "set" subcommand to update the configuration
        .addSubcommand(sub =>
            sub
                .setName('set')
                .setDescription('Définir la configuration du changeur automatique de surnoms.')
                .addStringOption(option =>
                    option.setName('prefix')
                        .setDescription('Le préfixe à ajouter aux surnoms.')
                        .setRequired(true))
                .addBooleanOption(option =>
                    option.setName('status')
                        .setDescription('Activer ou désactiver le changeur automatique de surnoms.')
                        .setRequired(false))
        )
        // "view" subcommand to view the current configuration
        .addSubcommand(sub =>
            sub
                .setName('view')
                .setDescription('Afficher la configuration actuelle du changeur automatique de surnoms.')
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
            const guildId = interaction.guild.id;

            const guild = interaction.guild;
            const serverId = interaction.guild.id;
            if (!await checkPermissions(interaction)) return;
            
            if (subcommand === 'set') {
                // Check for ManageChannels permission before allowing configuration changes.
                if (!interaction.member.permissions.has(PermissionsBitField.Flags.ManageChannels)) {
                    const embed = new EmbedBuilder()
                        .setColor('#ff0000')
                        .setDescription('Vous n\'avez pas la permission d\'utiliser cette commande.');
                    return interaction.reply({ embeds: [embed], ephemeral: true });
                }

                const prefix = interaction.options.getString('prefix');
                const status = interaction.options.getBoolean('status') ?? true;

                await nicknameConfigs.updateOne(
                    { guildId },
                    { $set: { nicknamePrefix: prefix, status } },
                    { upsert: true }
                );

                return interaction.reply({
                    content: `Le changeur automatique de surnoms a été ${status ? '**activé**' : '**désactivé**'} avec le préfixe : **${prefix}**.`,
                    ephemeral: true,
                });
            } else if (subcommand === 'view') {
                if (!interaction.member.permissions.has(PermissionsBitField.Flags.ManageChannels)) {
                    const embed = new EmbedBuilder()
                        .setColor('#ff0000')
                        .setDescription('Vous n\'avez pas la permission d\'utiliser cette commande.');
                    return interaction.reply({ embeds: [embed], ephemeral: true });
                }

                const configData = await nicknameConfigs.findOne({ guildId });
                let description;
                if (configData) {
                    description = `**Statut :** ${configData.status ? 'Activé ✅' : 'Désactivé ❌'}\n**Préfixe :** ${configData.nicknamePrefix}`;
                } else {
                    description = 'Aucune configuration trouvée. Veuillez configurer le changeur automatique de surnoms avec la commande `/setautonickname set`.';
                }

                const embed = new EmbedBuilder()
                    .setColor('#3498db')
                    .setTitle('Configuration du Changeur Automatique de Surnoms')
                    .setDescription(description)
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
                .setDescription('- Cette commande ne peut être utilisée que via des commandes slash !\n- Veuillez utiliser `/setup-autonickname`')
                .setTimestamp();

            await interaction.reply({ embeds: [embed] });
        }
    },
};