const { 
    SlashCommandBuilder, 
    SlashCommandSubcommandGroupBuilder, 
    SlashCommandSubcommandBuilder, 
    PermissionsBitField, 
    ChannelType, 
    EmbedBuilder 
} = require('discord.js');
const ModMailConfig = require('../../models/modmail/ModMailConfig');
const checkPermissions = require('../../utils/checkPermissions');
const cmdIcons = require('../../UI/icons/commandicons');
module.exports = {
    data: new SlashCommandBuilder()
        .setName('setup-modmail')
        .setDescription('Gérer la configuration du système de mod mail')
        .setDefaultMemberPermissions(PermissionsBitField.Flags.ManageGuild)
        .addSubcommand(sub =>
            sub.setName('configure')
                .setDescription('Configurer ou mettre à jour la configuration du mod mail')
                .addChannelOption(opt =>
                    opt.setName('log_channel')
                        .setDescription('Salon où seront transférés les mod mails')
                        .addChannelTypes(ChannelType.GuildText)
                        .setRequired(true))
                .addRoleOption(opt =>
                    opt.setName('admin_role')
                        .setDescription('Rôle admin pour gérer les mod mails')
                        .setRequired(true))
                .addBooleanOption(opt =>
                    opt.setName('status')
                        .setDescription('Activer ou désactiver le mod mail')
                        .setRequired(true))
        )
        .addSubcommand(sub =>
            sub.setName('view')
                .setDescription('Voir la configuration actuelle du mod mail')
        )
        .addSubcommand(sub =>
            sub.setName('edit')
                .setDescription('Modifier les paramètres du mod mail')
                .addChannelOption(opt =>
                    opt.setName('log_channel')
                        .setDescription('Nouveau salon de logs (optionnel)')
                        .addChannelTypes(ChannelType.GuildText)
                        .setRequired(false))
                .addRoleOption(opt =>
                    opt.setName('admin_role')
                        .setDescription('Nouveau rôle admin (optionnel)')
                        .setRequired(false))
                .addBooleanOption(opt =>
                    opt.setName('status')
                        .setDescription('Activer ou désactiver le mod mail (optionnel)')
                        .setRequired(false))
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
        if (!await checkPermissions(interaction)) return;
        if (subcommand === 'configure') {
            const logChannel = interaction.options.getChannel('log_channel');
            const adminRole = interaction.options.getRole('admin_role');
            const status = interaction.options.getBoolean('status');

            await ModMailConfig.findOneAndUpdate(
                { guildId },
                {
                    guildId,
                    logChannelId: logChannel.id,
                    adminRoleId: adminRole.id,
                    status,
                    ownerId: interaction.guild.ownerId
                },
                { upsert: true }
            );

            return interaction.reply({
                content: `📬 Mod mail configuré : **${status ? 'activé' : 'désactivé'}**.\n📨 Salon de logs : ${logChannel}\n👮 Rôle admin : ${adminRole}`,
                ephemeral: true
            });

        } else if (subcommand === 'view') {
            const config = await ModMailConfig.findOne({ guildId });
            if (!config) {
                return interaction.reply({ content: '❌ Aucune configuration de mod mail trouvée pour ce serveur.', ephemeral: true });
            }

            const embed = new EmbedBuilder()
                .setTitle('📬 Configuration du Mod Mail')
                .setColor('#2f3136')
                .addFields(
                    { name: 'Statut', value: config.status ? 'Activé' : 'Désactivé', inline: true },
                    { name: 'Salon de logs', value: `<#${config.logChannelId}>`, inline: true },
                    { name: 'Rôle admin', value: `<@&${config.adminRoleId}>`, inline: true }
                );

            return interaction.reply({ embeds: [embed], ephemeral: true });

        } else if (subcommand === 'edit') {
            const updates = {};
            const logChannel = interaction.options.getChannel('log_channel');
            const adminRole = interaction.options.getRole('admin_role');
            const status = interaction.options.getBoolean('status');

            if (logChannel) updates.logChannelId = logChannel.id;
            if (adminRole) updates.adminRoleId = adminRole.id;
            if (status !== null) updates.status = status;

            const result = await ModMailConfig.findOneAndUpdate({ guildId }, updates, { new: true });
            if (!result) {
                return interaction.reply({ content: '❌ Aucune configuration de mod mail à modifier. Veuillez exécuter `/setup-modmail configure` en premier.', ephemeral: true });
            }

            return interaction.reply({
                content: `✅ Configuration du mod mail mise à jour.`,
                ephemeral: true
            });
        }
    } else {
        const embed = new EmbedBuilder()
            .setColor('#3498db')
            .setAuthor({ 
                name: "Alerte !", 
                iconURL: cmdIcons.dotIcon,
                url: "https://discord.gg/PxK48bcgfH"
            })
            .setDescription('- Cette commande ne peut être utilisée qu’avec les commandes slash !\n- Veuillez utiliser `/setup-modmail`')
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });
    }
    }
};
