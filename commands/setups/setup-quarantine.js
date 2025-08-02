const { SlashCommandBuilder, PermissionsBitField } = require('discord.js');
const QuarantineConfig = require('../../models/quarantine/quarantineConfig');
const checkPermissions = require('../../utils/checkPermissions');
const cmdIcons = require('../../UI/icons/commandicons');
module.exports = {
    data: new SlashCommandBuilder()
        .setName('setup-quarantine')
        .setDescription('Configurer les paramètres de quarantaine du serveur.')
        .setDefaultMemberPermissions(PermissionsBitField.Flags.ManageGuild)
        .addSubcommand(subcommand =>
            subcommand.setName('enable')
                .setDescription('Activer le système de quarantaine.'))
        .addSubcommand(subcommand =>
            subcommand.setName('disable')
                .setDescription('Désactiver le système de quarantaine.')),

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
        await interaction.deferReply({ ephemeral: true });

        const guild = interaction.guild;
        const userId = interaction.user.id;
        const guildId = interaction.guild.id;
        if (!await checkPermissions(interaction)) return;
        let config = await QuarantineConfig.findOne({ guildId: guild.id }) || new QuarantineConfig({ guildId: guild.id });

        if (interaction.options.getSubcommand() === 'enable') {
            if (config.quarantineEnabled) {
                return interaction.editReply({ content: '🚨 Le système de quarantaine est déjà activé.' });
            }

            // Create Quarantine Role
            let quarantineRole = await guild.roles.create({
                name: '⛓️・Quarantaine',
                color: '#ff4c4c',
                permissions: []
            });

            // Restrict Quarantine Role from all channels
            await Promise.all(guild.channels.cache.map(channel => 
                channel.permissionOverwrites.edit(quarantineRole, { ViewChannel: false })
            ));

            // Create Jail Channel
            const quarantineChannel = await guild.channels.create({
                name: '⛓️┇zone-quarantaine',
                type: 0,
                permissionOverwrites: [
                    { id: guild.id, deny: ['ViewChannel'] },
                    { id: quarantineRole.id, allow: ['ViewChannel', 'SendMessages', 'ReadMessageHistory'] }
                ]
            });

            // Save settings
            config.quarantineEnabled = true;
            config.quarantineRoleId = quarantineRole.id;
            config.quarantineChannelId = quarantineChannel.id;
            await config.save();

            interaction.editReply({ content: '✅ Le système de quarantaine a été activé avec succès !' });
        } 
        
        else if (interaction.options.getSubcommand() === 'disable') {
            if (!config.quarantineEnabled) {
                return interaction.editReply({ content: '❌ Le système de quarantaine n’est pas activé.' });
            }

            const quarantineRole = guild.roles.cache.get(config.quarantineRoleId);
            if (quarantineRole) await quarantineRole.delete();

            const quarantineChannel = guild.channels.cache.get(config.quarantineChannelId);
            if (quarantineChannel) await quarantineChannel.delete();

            await QuarantineConfig.deleteOne({ guildId: guild.id });

            interaction.editReply({ content: '✅ Le système de quarantaine a été désactivé et toutes les configurations ont été supprimées.' });
        }
    } else {
        const embed = new EmbedBuilder()
            .setColor('#3498db')
            .setAuthor({ 
                name: "Alerte !", 
                iconURL: cmdIcons.dotIcon,
                url: "https://discord.gg/PxK48bcgfH"
            })
            .setDescription('- Cette commande ne peut être utilisée que via les commandes slash !\n- Veuillez utiliser `/setup-quarantine`')
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });
    }
    }
};
