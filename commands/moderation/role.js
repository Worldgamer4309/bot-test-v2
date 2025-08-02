const { SlashCommandBuilder, EmbedBuilder, PermissionsBitField, PermissionFlagsBits } = require('discord.js');
const cmdIcons = require('../../UI/icons/commandicons');
module.exports = {
    data: new SlashCommandBuilder()
    .setName('role')
    .setDescription('Gérer les rôles sur le serveur.')
    .setDefaultMemberPermissions(PermissionsBitField.Flags.ManageGuild)

    // Sous-commande /role add
    .addSubcommand(subcommand =>
        subcommand
        .setName('add')
        .setDescription('Ajouter un ou plusieurs rôles à un ou plusieurs utilisateurs.')
        .addStringOption(option =>
            option.setName('role')
            .setDescription('Rôles à ajouter (mentions ou IDs séparés par des virgules)')
            .setRequired(true))
        .addStringOption(option =>
            option.setName('target')
            .setDescription('Utilisateurs à qui ajouter les rôles (laisser vide pour tout le monde)')
            .setRequired(false))
    )
    .addSubcommand(subcommand =>
        subcommand
        .setName('remove')
        .setDescription('Retirer un ou plusieurs rôles à un ou plusieurs utilisateurs.')
        .addStringOption(option =>
            option.setName('role')
            .setDescription('Rôles à retirer (mentions ou IDs séparés par des virgules)')
            .setRequired(true))
        .addStringOption(option =>
            option.setName('target')
            .setDescription('Utilisateurs à qui retirer les rôles (laisser vide pour tout le monde)')
            .setRequired(false))
    )
    .addSubcommand(subcommand =>
        subcommand
            .setName('create')
            .setDescription('Créer un nouveau rôle avec des paramètres prédéfinis.')
            .addStringOption(option =>
                option.setName('type')
                    .setDescription('Type de rôle (modération, niveau, communauté).')
                    .setRequired(true)
                    .addChoices(
                        { name: 'Modération', value: 'moderation' },
                        { name: 'Spécial', value: 'special' },
                        { name: 'Communauté', value: 'community' }
                    ))
            .addStringOption(option =>
                option.setName('name')
                    .setDescription('Nom du nouveau rôle.')
                    .setRequired(true))
            .addStringOption(option =>
                option.setName('color')
                    .setDescription('(format hexadécimal ou noms : rouge, bleu, vert, rose, violet, cyan, etc.).')
                    .setRequired(true)))
    .addSubcommand(subcommand =>
        subcommand
            .setName('info')
            .setDescription('Obtenir des informations sur un rôle.')
            .addRoleOption(option =>
                option.setName('role')
                    .setDescription('Le rôle à consulter.')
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
        const subcommand = interaction.options.getSubcommand();

        if (!interaction.member.permissions.has(PermissionFlagsBits.ManageRoles)) {
            const embed = new EmbedBuilder()
                .setColor('#ff0000')
                .setDescription('❌ Vous n\'avez pas la permission de gérer les rôles.');
            return interaction.reply({ embeds: [embed],  ephemeral: true });
        }

        if (subcommand === 'add') {
            await interaction.deferReply();
            // Add Role
            let userIds = [];
            const usersString = interaction.options.getString('target');

            const rolesString = interaction.options.getString('role');
            const roleIds = [...new Set(rolesString?.match(/\d{17,19}/g) || [])];

            // Si vide, appliquer à tout le monde
            const results = [];

            if (!usersString || usersString.trim().length === 0) {
                userIds = interaction.guild.members.cache
                    .filter(member => !member.user.bot)
                    .map(member => member.id);
                results.push('🌍 Action appliquée à **tous les membres** du serveur.\n');
            } else {
                userIds = [...new Set(usersString.match(/\d{17,19}/g) || [])];
                if (userIds.length === 0) {
                    return interaction.editReply({ content: '⚠️ Aucun utilisateur valide trouvé.', ephemeral: true });
                }
            }

            if (!roleIds || roleIds.length === 0) {
                return interaction.editReply({ content: '⚠️ Aucun rôle valide trouvé.', ephemeral: true });
            }

            for (const uid of userIds) {
                const member = await interaction.guild.members.fetch(uid).catch(() => null);
                if (!member) {
                    results.push(`❌ Utilisateur <@${uid}> introuvable.`);
                    continue;
                }

                for (const rid of roleIds) {
                    const role = await interaction.guild.roles.fetch(rid).catch(() => null);
                    if (!role) {
                        results.push(`⚠️ Rôle <@&${rid}> introuvable.`);
                        continue;
                    }

                    if (member.roles.cache.has(role.id)) {
                        results.push(`ℹ️ ${member.user.tag} a déjà le rôle ${role.name}.`);
                        continue;
                    }

                    await member.roles.add(role).catch(() => {
                        results.push(`❌ Impossible d’ajouter ${role.name} à ${member.user.tag}.`);
                    });

                    results.push(`✅ ${role.name} ajouté à ${member.user.tag}.`);
                }
            }

            const embed = new EmbedBuilder()
                .setColor('#2ecc71')
                .setTitle('✅ Rôles attribués')
                .setDescription(results.join('\n').slice(0, 4000))
                .setTimestamp();

            await interaction.editReply({ embeds: [embed] });


        } else if (subcommand === 'remove') {
            await interaction.deferReply();
            // Remove Role
            let userIds = [];
            const usersString = interaction.options.getString('target');

            const rolesString = interaction.options.getString('role');
            const roleIds = [...new Set(rolesString?.match(/\d{17,19}/g) || [])];

            // Si vide, appliquer à tout le monde
            const results = [];

            if (!usersString || usersString.trim().length === 0) {
                userIds = interaction.guild.members.cache
                    .filter(member => !member.user.bot)
                    .map(member => member.id);
                results.push('🌍 Action appliquée à **tous les membres** du serveur.\n');
            } else {
                userIds = [...new Set(usersString.match(/\d{17,19}/g) || [])];
                if (userIds.length === 0) {
                    return interaction.editReply({ content: '⚠️ Aucun utilisateur valide trouvé.', ephemeral: true });
                }
            }

            if (!roleIds || roleIds.length === 0) {
                return interaction.editReply({ content: '⚠️ Aucun rôle valide trouvé.', ephemeral: true });
            }

            for (const uid of userIds) {
                const member = await interaction.guild.members.fetch(uid).catch(() => null);
                if (!member) {
                    results.push(`❌ Utilisateur <@${uid}> introuvable.`);
                    continue;
                }

                for (const rid of roleIds) {
                    const role = await interaction.guild.roles.fetch(rid).catch(() => null);
                    if (!role) {
                        results.push(`⚠️ Rôle <@&${rid}> introuvable.`);
                        continue;
                    }

                    if (!member.roles.cache.has(role.id)) {
                        results.push(`ℹ️ ${member.user.tag} n’a pas le rôle ${role.name}.`);
                        continue;
                    }

                    await member.roles.remove(role).catch(() => {
                        results.push(`❌ Impossible de retirer ${role.name} à ${member.user.tag}.`);
                    });

                    results.push(`✅ ${role.name} retiré de ${member.user.tag}.`);
                }
            }

            const embed = new EmbedBuilder()
                .setColor('#2ecc71')
                .setTitle(subcommand === 'add' ? '✅ Rôles attribués' : '✅ Rôles retirés')
                .setDescription(results.join('\n').slice(0, 4000)) // Limite plus large pour embed
                .setTimestamp();

            await interaction.editReply({ embeds: [embed] });


        } else if (subcommand === 'create') {
            // Create Role
            const roleType = interaction.options.getString('type');
            const roleName = interaction.options.getString('name');
            let roleColor = interaction.options.getString('color');

            const colorOptions = {
                rouge: '#FF0000',
                bleu: '#0000FF',
                vert: '#008000',
                jaune: '#FFFF00',
                violet: '#800080',
                orange: '#FFA500',
                cyan: '#00FFFF',
                rose: '#FFC0CB',
                blanc: '#FFFFFF',
                noir: '#000000'
            };

            if (colorOptions[roleColor.toLowerCase()]) {
                roleColor = colorOptions[roleColor.toLowerCase()];
            } else if (!/^#([0-9A-F]{3}){1,2}$/i.test(roleColor)) {
                return interaction.reply({ content: '⚠️ Couleur invalide. Utilisez un code hexadécimal ou un nom de couleur valide.', ephemeral: true });
            }

            let rolePermissions = [];
            if (roleType === 'moderation') {
                rolePermissions = [
                    PermissionFlagsBits.KickMembers,
                    PermissionFlagsBits.BanMembers,
                    PermissionFlagsBits.ModerateMembers
                ];
            } else if (roleType === 'special') {
                rolePermissions = [
                    PermissionFlagsBits.UseExternalEmojis,
                    PermissionFlagsBits.Connect,   
                    PermissionFlagsBits.Stream
                ];
            }

            const role = await interaction.guild.roles.create({
                name: roleName,
                color: roleColor,
                permissions: rolePermissions,
                reason: `Créé par ${interaction.user.tag} via la commande /role create`
            });

            await interaction.reply({ content: `✅ Le rôle **${role.name}** a été créé avec le type **${roleType}**.` });

        } else if (subcommand === 'info') {
            // Role Info
            const role = interaction.options.getRole('role');

            const embed = new EmbedBuilder()
                .setColor(role.color || '#3498db')
                .setTitle(`Informations sur le rôle : ${role.name}`)
                .addFields(
                    { name: '🆔 ID du rôle', value: role.id, inline: true },
                    { name: '🎨 Couleur', value: role.hexColor, inline: true },
                    { name: '👥 Membres', value: `${role.members.size}`, inline: true },
                    { name: '🔒 Permissions', value: role.permissions.toArray().join(', ') || 'Aucune' },
                    { name: '📅 Créé le', value: `<t:${Math.floor(role.createdTimestamp / 1000)}:F>`, inline: false }
                )
                .setTimestamp();

            await interaction.editReply({ embeds: [embed] });
        }
    } else {
        const embed = new EmbedBuilder()
            .setColor('#3498db')
            .setAuthor({ 
                name: "Alerte !", 
                iconURL: cmdIcons.dotIcon,
                url: "https://discord.gg/PxK48bcgfH"
            })
            .setDescription('- Cette commande ne peut être utilisée que via les commandes slash !\n- Veuillez utiliser `/role`')
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });
    }
    }
};