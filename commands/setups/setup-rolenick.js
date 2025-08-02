const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const RoleNickConfig = require('../../models/rolenick/RoleNickConfig');
const checkPermissions = require('../../utils/checkPermissions');
const cmdIcons = require('../../UI/icons/commandicons');
module.exports = {
    data: new SlashCommandBuilder()
        .setName('setup-rolenick')
        .setDescription('Configurer les formats de pseudo en fonction des rôles.')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
        .addSubcommand(sub =>
            sub.setName('add')
                .setDescription('Ajouter un rôle avec un format de pseudo')
                .addRoleOption(opt => opt.setName('role').setDescription('Rôle ciblé').setRequired(true))
                .addStringOption(opt => opt.setName('format').setDescription('Format du pseudo').setRequired(true))
        )
        .addSubcommand(sub =>
            sub.setName('view')
                .setDescription('Afficher toutes les configurations de rôles/pseudos')
        )
        .addSubcommand(sub =>
            sub.setName('remove')
                .setDescription('Supprimer un rôle de la configuration des pseudos')
                .addRoleOption(opt => opt.setName('role').setDescription('Rôle à supprimer').setRequired(true))
        )
        .addSubcommand(sub =>
            sub.setName('clear')
                .setDescription('Supprimer toutes les configurations de pseudos')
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
        const role = interaction.options.getRole('role');
        const format = interaction.options.getString('format') || '[{ROLE}] {USERNAME}';

        const config = await RoleNickConfig.findOne({ guildId });

        if (subcommand === 'add') {
            if (config) {
                const existing = config.roles.find(r => r.roleId === role.id);
                if (existing) {
                    existing.nicknameFormat = format;
                } else {
                    config.roles.push({ roleId: role.id, nicknameFormat: format });
                }
                await config.save();
            } else {
                await RoleNickConfig.create({
                    guildId,
                    roles: [{ roleId: role.id, nicknameFormat: format }]
                });
            }

            return interaction.reply({
                content: `✅ Le format de pseudo pour **${role.name}** a été défini sur \`${format}\``,
                ephemeral: true
            });
        }

        if (subcommand === 'view') {
            if (!config || config.roles.length === 0) {
                return interaction.reply({ content: '⚠️ Aucune configuration rôle-pseudo n’a été définie.', ephemeral: true });
            }

            const display = config.roles.map(r => {
                const guildRole = interaction.guild.roles.cache.get(r.roleId);
                return `• ${guildRole?.name || 'Rôle inconnu'} : \`${r.nicknameFormat}\``;
            }).join('\n');

            return interaction.reply({
                content: `📋 Configurations rôle-pseudo :\n${display}`,
                ephemeral: true
            });
        }

        if (subcommand === 'remove') {
            if (!config) {
                return interaction.reply({ content: '⚠️ Aucune configuration existante.', ephemeral: true });
            }

            config.roles = config.roles.filter(r => r.roleId !== role.id);
            await config.save();

            return interaction.reply({ content: `🗑️ Configuration supprimée pour **${role.name}**.`, ephemeral: true });
        }

        if (subcommand === 'clear') {
            if (!config) return interaction.reply({ content: '⚠️ Aucune configuration à supprimer.', ephemeral: true });

            config.roles = [];
            await config.save();

            return interaction.reply({ content: '🧹 Toutes les configurations de pseudos ont été supprimées.', ephemeral: true });
        }
        

       } else {
        const embed = new EmbedBuilder()
            .setColor('#3498db')
            .setAuthor({ 
                name: "Alerte !", 
                iconURL: cmdIcons.dotIcon,
                url: "https://discord.gg/PxK48bcgfH"
            })
            .setDescription('- Cette commande ne peut être utilisée qu’avec des commandes slash !\n- Veuillez utiliser `/setup-rolenick`')
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });
    }
    }
};
