const { SlashCommandBuilder, EmbedBuilder, PermissionsBitField } = require('discord.js');
const WelcomeSettings = require('../../models/welcome/WelcomeSettings');
const checkPermissions = require('../../utils/checkPermissions');
const cmdIcons = require('../../UI/icons/commandicons');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('setup-welcome')
        .setDescription('Configurer ou afficher les messages de bienvenue et les MP de bienvenue pour ce serveur')
        .setDefaultMemberPermissions(PermissionsBitField.Flags.ManageChannels)

        .addSubcommand(sub =>
            sub.setName('setchannel')
                .setDescription('Activer/Désactiver les messages de bienvenue dans un salon')
                .addChannelOption(option =>
                    option.setName('channel')
                        .setDescription('Sélectionnez le salon de bienvenue')
                        .setRequired(true))
                .addBooleanOption(option =>
                    option.setName('status')
                        .setDescription('Activer ou désactiver les messages de bienvenue dans le salon')
                        .setRequired(true))
        )

        .addSubcommand(sub =>
            sub.setName('setdm')
                .setDescription('Activer/Désactiver les messages de bienvenue en MP')
                .addBooleanOption(option =>
                    option.setName('status')
                        .setDescription('Activer ou désactiver les messages privés de bienvenue')
                        .setRequired(true))
        )

        .addSubcommand(sub =>
            sub.setName('view')
                .setDescription('Afficher la configuration actuelle des messages de bienvenue')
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
        const serverID = guild.id;
        if (!await checkPermissions(interaction)) return;

        const subcommand = interaction.options.getSubcommand();

        if (subcommand === 'setchannel') {
            const channel = interaction.options.getChannel('channel');
            const status = interaction.options.getBoolean('status');

            await WelcomeSettings.updateOne(
                { serverId: serverID },
                {
                    $set: {
                        serverId: serverID,
                        welcomeChannelId: channel.id,
                        channelStatus: status,
                        ownerId: guild.ownerId
                    }
                },
                { upsert: true }
            );

            return interaction.reply({
                content: `📢 Les messages de bienvenue dans le salon ont été **${status ? 'activés' : 'désactivés'}** pour <#${channel.id}>.`,
                ephemeral: true
            });

        } else if (subcommand === 'setdm') {
            const status = interaction.options.getBoolean('status');

            await WelcomeSettings.updateOne(
                { serverId: serverID },
                {
                    $set: {
                        serverId: serverID,
                        dmStatus: status,
                        ownerId: guild.ownerId
                    }
                },
                { upsert: true }
            );

            return interaction.reply({
                content: `📩 Le message de bienvenue en DM a été **${status ? 'activé' : 'désactivé'}**.`,
                ephemeral: true
            });

        } else if (subcommand === 'view') {
            const config = await WelcomeSettings.findOne({ serverId: serverID });

            if (!config) {
                return interaction.reply({
                    content: '⚠ Aucune configuration de bienvenue trouvée pour ce serveur.',
                    ephemeral: true
                });
            }

            const embed = new EmbedBuilder()
                .setColor('#3498db')
                .setTitle('📋 Paramètres de bienvenue')
                .addFields(
                    { name: 'ID du serveur', value: config.serverId, inline: true },
                    { name: 'Salon', value: config.welcomeChannelId ? `<#${config.welcomeChannelId}>` : 'Non défini', inline: true },
                    { name: 'Statut du salon', value: config.channelStatus ? '✅ Activé' : '❌ Désactivé', inline: true },
                    { name: 'Message privé de bienvenue', value: config.dmStatus ? '✅ Activé' : '❌ Désactivé', inline: true }
                )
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
            .setDescription('- Cette commande ne peut être utilisée que via les commandes slash !\n- Veuillez utiliser `/setup-welcome`')
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });
    }
    }
};
