const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const SuggestionConfig = require('../../models/suggestions/SuggestionConfig');
const checkPermissions = require('../../utils/checkPermissions');
const cmdIcons = require('../../UI/icons/commandicons');
module.exports = {
    data: new SlashCommandBuilder()
        .setName('setup-suggestions')
        .setDescription('Configurer le système de suggestions pour votre serveur.')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
        .addChannelOption(option =>
            option.setName('channel')
                .setDescription('Le salon où les suggestions seront envoyées.')
                .setRequired(true)
        )
        .addRoleOption(option =>
            option.setName('role')
                .setDescription('Seuls les membres possédant ce rôle peuvent utiliser la commande /suggestion (optionnel).')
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
        const guildId = interaction.guild.id;
        if (!await checkPermissions(interaction)) return;
        const channel = interaction.options.getChannel('channel');
        const role = interaction.options.getRole('role');

        await SuggestionConfig.findOneAndUpdate(
            { guildId },
            {
                guildId,
                suggestionChannelId: channel.id,
                allowedRoleId: role?.id || null
            },
            { upsert: true }
        );

        return interaction.reply({
            content: `✅ Suggestions configurées avec succès.\nSalon : <#${channel.id}>\nRôle autorisé : ${role ? `<@&${role.id}>` : 'Tout le monde'}`,
            ephemeral: true
        });
    } else {
        const embed = new EmbedBuilder()
            .setColor('#3498db')
            .setAuthor({ 
                name: "Alerte !", 
                iconURL: cmdIcons.dotIcon,
                url: "https://discord.gg/PxK48bcgfH"
            })
            .setDescription('- Cette commande peut uniquement être utilisée via les commandes slash !\n- Veuillez utiliser `/setup-suggestions`')
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });
    }
    }
};
