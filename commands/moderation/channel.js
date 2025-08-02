const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits, ChannelType } = require('discord.js');
const cmdIcons = require('../../UI/icons/commandicons');
module.exports = {
    data: new SlashCommandBuilder()
        .setName('channel')
        .setDescription('Gérer les salons du serveur.')
        .addSubcommand(subcommand =>
            subcommand
                .setName('info')
                .setDescription('Obtenir des informations détaillées sur un salon.')
                .addChannelOption(option =>
                    option.setName('channel')
                        .setDescription('Sélectionnez le salon.')
                        .setRequired(true)))
        .addSubcommand(subcommand =>
            subcommand
                .setName('slowmode')
                .setDescription('Définir la durée du mode lent pour un salon.')
                .addIntegerOption(option =>
                    option.setName('duration')
                        .setDescription('Durée en secondes (0 à 21600).')
                        .setRequired(true)))
        .addSubcommand(subcommand =>
            subcommand
                .setName('removeslowmode')
                .setDescription('Supprimer le mode lent du salon.'))
        .addSubcommand(subcommand =>
            subcommand
                .setName('lock')
                .setDescription('Verrouiller le salon pour empêcher l’envoi de messages.'))
        .addSubcommand(subcommand =>
            subcommand
                .setName('unlock')
                .setDescription('Déverrouiller le salon pour autoriser à nouveau les messages.')),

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
        if (!interaction.member.permissions.has(PermissionFlagsBits.ManageChannels)) {
            return interaction.reply({ content: '❌ Vous n\'avez pas la permission de gérer les salons.',  ephemeral: true });
        }

        const subcommand = interaction.options.getSubcommand();

        if (subcommand === 'info') {
            // Get channel info
            const channel = interaction.options.getChannel('channel');

            const embed = new EmbedBuilder()
                .setColor('#3498db')
                .setTitle(`Informations sur le salon : ${channel.name}`)
                .setDescription(`
                    **Nom du salon :** ${channel.name}
                    **ID du salon :** ${channel.id}
                    **Type de salon :** ${ChannelType[channel.type]}
                    **Créé le :** <t:${Math.floor(channel.createdTimestamp / 1000)}:F>
                    **Sujet :** ${channel.topic || 'Aucun'}
                    **NSFW :** ${channel.nsfw ? 'Oui' : 'Non'}
                    **Position :** ${channel.position}
                    **Catégorie :** ${channel.parent ? channel.parent.name : 'Aucune'}
                `)
                .setTimestamp();

            await interaction.reply({ embeds: [embed] });

        } else if (subcommand === 'slowmode') {
            // Set slowmode
            const duration = interaction.options.getInteger('duration');

            if (duration < 0 || duration > 21600) {
                return interaction.reply({ content: '❌ La durée du slowmode doit être comprise entre 0 et 21600 secondes.',  ephemeral: true });
            }

            await interaction.channel.setRateLimitPerUser(duration);
            return interaction.reply({ content: `✅ Le slowmode a été défini sur **${duration} secondes**.` });

        } else if (subcommand === 'removeslowmode') {
            // Remove slowmode
            await interaction.channel.setRateLimitPerUser(0);
            return interaction.reply({ content: '✅ Le slowmode a été **désactivé** pour ce salon.' });

        } else if (subcommand === 'lock') {
            // Lock channel
            await interaction.channel.permissionOverwrites.edit(interaction.guild.roles.everyone, {
                SendMessages: false
            });

            return interaction.reply({ content: '🔒 Ce salon a été **verrouillé**.' });

        } else if (subcommand === 'unlock') {
            // Unlock channel
            await interaction.channel.permissionOverwrites.edit(interaction.guild.roles.everyone, {
                SendMessages: true
            });

            return interaction.reply({ content: '🔓 Ce salon a été **déverrouillé**.'  });
        }
    } else {
        const embed = new EmbedBuilder()
            .setColor('#3498db')
            .setAuthor({ 
                name: "Alerte !", 
                iconURL: cmdIcons.dotIcon,
                url: "https://discord.gg/PxK48bcgfH"
            })
            .setDescription('- Cette commande ne peut être utilisée qu’avec les commandes slash !\n- Veuillez utiliser `/channel`')
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });
    }
    }
};