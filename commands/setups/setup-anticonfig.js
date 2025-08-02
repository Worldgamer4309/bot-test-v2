const { SlashCommandBuilder, PermissionsBitField } = require('discord.js');
const { anticonfigcollection } = require('../../mongodb');
const cmdIcons = require('../../UI/icons/commandicons');
const checkPermissions = require('../../utils/checkPermissions');
module.exports = {
    data: new SlashCommandBuilder()
        .setName('setup-anticonfig')
        .setDescription('Configurer les paramètres anti-config')
        .setDefaultMemberPermissions(PermissionsBitField.Flags.ManageChannels)
        .addSubcommand(subcommand =>
            subcommand
                .setName('add')
                .setDescription('Ajouter des paramètres')
                .addStringOption(option =>
                    option.setName('type')
                        .setDescription('Type de paramètre à ajouter')
                        .setRequired(true)
                        .addChoices(
                            { name: 'Salons autorisés - Anti-liens', value: 'whitelisted_antilink_channels' },
                            { name: 'Types de liens autorisés - Anti-liens', value: 'whitelisted_antilink_types' },
                            { name: 'Salons autorisés - Anti-spam', value: 'whitelisted_antispam_channels' },
                            { name: 'Mots bloqués - Anti-spam', value: 'blocked_words' }
                        ))
                .addStringOption(option =>
                    option.setName('values')
                        .setDescription('Liste de valeurs à ajouter (séparées par des virgules)')
                        .setRequired(true)))
        .addSubcommand(subcommand =>
            subcommand
                .setName('view')
                .setDescription('Afficher les paramètres')
                .addStringOption(option =>
                    option.setName('type')
                        .setDescription('Type de paramètre à afficher')
                        .setRequired(true)
                        .addChoices(
                            { name: 'Salons autorisés - Anti-liens', value: 'whitelisted_antilink_channels' },
                            { name: 'Types de liens autorisés - Anti-liens', value: 'whitelisted_antilink_types' },
                            { name: 'Salons autorisés - Anti-spam', value: 'whitelisted_antispam_channels' },
                            { name: 'Mots bloqués - Anti-spam', value: 'blocked_words' }
                        ))),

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
        const type = interaction.options.getString('type');
        const values = interaction.options.getString('values')?.split(',').map(v => v.trim()) || [];
        
        const guildId = interaction.guild.id;

        if (subcommand === 'add') {
            if (!['whitelisted_antilink_channels', 'whitelisted_antilink_types', 'whitelisted_antispam_channels', 'blocked_words'].includes(type)) {
                return interaction.reply({ content: 'Type invalide.', ephemeral: true });
            }

            const existingData = await anticonfigcollection.findOne({ serverId: guildId });
            const updatedValues = existingData && existingData[type] ? [...new Set([...existingData[type], ...values])] : values;

            await anticonfigcollection.updateOne(
                { serverId: guildId },
                { $set: { [type]: updatedValues } },
                { upsert: true }
            );

            return interaction.reply({ content: `Paramètres mis à jour pour ${type}.`, ephemeral: true });
        }

        if (subcommand === 'view') {
            const data = await anticonfigcollection.findOne({ serverId: guildId });

            if (!data || !data[type]) {
                return interaction.reply({ content: `Aucun paramètre trouvé pour ${type}.`, ephemeral: true });
            }

            return interaction.reply({ content: `**${type.replace(/_/g, ' ')}:**\n${data[type].join(', ')}`, ephemeral: true });
        }

    } else {
        const embed = new EmbedBuilder()
        .setColor('#3498db')
        .setAuthor({ 
            name: "Alerte !", 
            iconURL: cmdIcons.dotIcon ,
            url: "https://discord.gg/PxK48bcgfH"
        })
        .setDescription('- Cette commande ne peut être utilisée qu\'avec des commandes slash !\n- Veuillez utiliser `/setup-anticonfig`')
        .setTimestamp();
    
        await interaction.reply({ embeds: [embed] });
    
        }  
    },
};