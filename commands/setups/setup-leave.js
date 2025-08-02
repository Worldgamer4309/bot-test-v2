const { SlashCommandBuilder, EmbedBuilder, PermissionsBitField } = require('discord.js');
const LeaveSettings = require('../../models/leave/LeaveSettings');
const checkPermissions = require('../../utils/checkPermissions');
const cmdIcons = require('../../UI/icons/commandicons');
module.exports = {
    data: new SlashCommandBuilder()
        .setName('setup-leave')
        .setDescription('Configurer le salon de départ et les messages privés')
        .setDefaultMemberPermissions(PermissionsBitField.Flags.ManageChannels)

        .addSubcommand(sub =>
            sub.setName('setchannel')
                .setDescription('Activer/désactiver les messages de départ dans un salon')
                .addChannelOption(option =>
                    option.setName('channel')
                        .setDescription('Sélectionnez le salon de départ')
                        .setRequired(true))
                .addBooleanOption(option =>
                    option.setName('status')
                        .setDescription('Activer ou désactiver les messages de départ dans le salon')
                        .setRequired(true))
        )

        .addSubcommand(sub =>
            sub.setName('setdm')
                .setDescription('Activer/désactiver les messages privés de départ')
                .addBooleanOption(option =>
                    option.setName('status')
                        .setDescription('Activer ou désactiver les messages privés de départ')
                        .setRequired(true))
        )

        .addSubcommand(sub =>
            sub.setName('view')
                .setDescription('Afficher la configuration actuelle des messages de départ')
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

            await LeaveSettings.updateOne(
                { serverId: serverID },
                {
                    $set: {
                        serverId: serverID,
                        leaveChannelId: channel.id,
                        channelStatus: status,
                        ownerId: guild.ownerId
                    }
                },
                { upsert: true }
            );

            return interaction.reply({
                content: `📤 Les messages de départ dans le salon ont été **${status ? 'activés' : 'désactivés'}** pour <#${channel.id}>.`,
                ephemeral: true
            });

        } else if (subcommand === 'setdm') {
            const status = interaction.options.getBoolean('status');

            await LeaveSettings.updateOne(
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
                content: `📩 Les messages de départ en DM ont été **${status ? 'activés' : 'désactivés'}**.`,
                ephemeral: true
            });

        } else if (subcommand === 'view') {
            const config = await LeaveSettings.findOne({ serverId: serverID });

            if (!config) {
                return interaction.reply({
                    content: '⚠ Aucune configuration de message de départ trouvée.',
                    ephemeral: true
                });
            }

            const embed = new EmbedBuilder()
                .setColor('#FF9900')
                .setTitle('📋 Paramètres de départ')
                .addFields(
                    { name: 'ID du serveur', value: config.serverId, inline: true },
                    { name: 'Salon', value: config.leaveChannelId ? `<#${config.leaveChannelId}>` : 'Not set', inline: true },
                    { name: 'Statut du salon', value: config.channelStatus ? '✅ Activé' : '❌ Désactivé', inline: true },
                    { name: 'Message privé', value: config.dmStatus ? '✅ Activé' : '❌ Désactivé', inline: true }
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
            .setDescription('- Cette commande ne peut être utilisée que via les commandes slash !\n- Veuillez utiliser `/setup-leave`')
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });
    }
    }
};
