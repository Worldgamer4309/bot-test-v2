const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const cmdIcons = require('../../UI/icons/commandicons');
const createLeaveDMEmbed = require('../../data/leave/leavedmembed');
const { markAsHandled } = require('../../utils/leaveSkip');
const { setReason } = require('../../utils/logReasons');
const { 
    addWarning, 
    getWarnings, 
    resetWarnings, 
    resetAllWarnings, 
    setLostRoles, 
    getLostRoles, 
    clearLostRoles 
} = require('../../models/users');
module.exports = {
    data: new SlashCommandBuilder()
        .setName('member')
        .setDescription('Gérer les membres du serveur.')
        .addSubcommand(subcommand =>
            subcommand
                .setName('ban')
                .setDescription('Bannir un utilisateur du serveur.')
                .addUserOption(option =>
                    option.setName('target')
                        .setDescription('Utilisateur à bannir.')
                        .setRequired(true))
                .addStringOption(option =>
                    option.setName('reason')
                        .setDescription('Raison du bannissement.')
                        .setRequired(true)))
        .addSubcommand(subcommand =>
            subcommand
                .setName('unban')
                .setDescription('Débannir un utilisateur via son ID.')
                .addStringOption(option =>
                    option.setName('userid')
                        .setDescription('ID de l’utilisateur à débannir.')
                        .setRequired(true)))
        .addSubcommand(subcommand =>
            subcommand
                .setName('kick')
                .setDescription('Expulser un utilisateur du serveur.')
                .addUserOption(option =>
                    option.setName('target')
                        .setDescription('Utilisateur à expulser.')
                        .setRequired(true))
                .addStringOption(option =>
                    option.setName('reason')
                        .setDescription('Raison de l’expulsion.')
                        .setRequired(true)))
        .addSubcommand(subcommand =>
            subcommand
                .setName('timeout')
                .setDescription('Mettre un utilisateur en sourdine.')
                .addUserOption(option =>
                    option.setName('target')
                        .setDescription('Utilisateur à mettre en sourdine.')
                        .setRequired(true))
                .addIntegerOption(option =>
                    option.setName('duration')
                        .setDescription('Durée de la sourdine en minutes.')
                        .setRequired(true))
                .addStringOption(option =>
                    option.setName('reason')
                        .setDescription('Raison de la sourdine.')
                        .setRequired(true)))
        .addSubcommand(subcommand =>
            subcommand
                .setName('removetimeout')
                .setDescription('Retirer la sourdine d’un utilisateur.')
                .addUserOption(option =>
                    option.setName('target')
                        .setDescription('Utilisateur dont retirer la sourdine.')
                        .setRequired(true)))
        .addSubcommand(subcommand =>
            subcommand
                .setName('nickname')
                .setDescription('Changer le pseudo d’un utilisateur.')
                .addUserOption(option =>
                    option.setName('target')
                        .setDescription('Utilisateur à renommer.')
                        .setRequired(true))
                .addStringOption(option =>
                    option.setName('name')
                        .setDescription('Nouveau pseudo.')
                        .setRequired(true)))
        .addSubcommand(subcommand =>
            subcommand
                .setName('warn')
                .setDescription('Avertir un utilisateur.')
                .addUserOption(option =>
                    option.setName('target')
                        .setDescription('Utilisateur à avertir.')
                        .setRequired(true))
                .addStringOption(option =>
                    option.setName('reason')
                        .setDescription('Raison de l\'avertissement.')
                        .setRequired(true)))
        .addSubcommand(subcommand =>
            subcommand
                .setName('unwarn')
                .setDescription('Retirer un avertissement à un utilisateur.')
                .addUserOption(option =>
                    option.setName('target')
                        .setDescription('Utilisateur à qui retirer un avertissement.')
                        .setRequired(true)))
        .addSubcommand(subcommand =>
            subcommand
                .setName('resetwarns')
                .setDescription('Réinitialiser les avertissements.')
                .addUserOption(option =>
                    option.setName('target')
                        .setDescription('Utilisateur à réinitialiser (laisser vide pour tout le monde)')
                        .setRequired(false)))
        .addSubcommand(subcommand =>
            subcommand
                .setName('dm')
                .setDescription('Envoyer un message privé à un utilisateur.')
                .addUserOption(option =>
                    option.setName('target')
                        .setDescription('Utilisateur à qui envoyer le message.')
                        .setRequired(true))
                .addStringOption(option =>
                    option.setName('message')
                        .setDescription('Message à envoyer.')
                        .setRequired(true)))
        .addSubcommand(subcommand =>
            subcommand
                .setName('list')
                .setDescription('Lister les membres bannis, en timeout ou warn.')),

        // ✅ PROPRIÉTÉ AJOUTÉE
        // Mettez ceci à 'true' si la commande ou l'une de ses sous-commandes
        // ne doit fonctionner que sur un serveur.
        // Pour /bot, 'false' est correct car tout peut fonctionner en MP.
        guildOnly: true,

        // ✅ PROPRIÉTÉ AJOUTÉE
        // Votre handler 'interactionCreate' utilise les catégories, il est donc bon de la définir.
        category: 'bot',
                  
    async execute(interaction) {
        const client = interaction.client;

        if (!(interaction.isCommand && interaction.isCommand())) return;

        if (!interaction.member.permissions.has(PermissionFlagsBits.ManageMembers)) {
            return interaction.reply({ content: '❌ Vous n’avez pas la permission de gérer les membres.', ephemeral: true });
        }

        const subcommand = interaction.options.getSubcommand();

        // Utilitaire pour éviter la répétition
        const getMember = (user) => interaction.guild.members.cache.get(user.id);

        try {
            if (subcommand === 'ban') {
                await interaction.deferReply({ ephemeral: true }); // Toujours AVANT tout traitement long

                const target = interaction.options.getUser('target');
                const reasonInput = interaction.options.getString('reason');
                const reason = reasonInput && reasonInput.trim() !== '' ? reasonInput : 'Bannissement du serveur';
                const member = getMember(target);
                const dmEmbed = createLeaveDMEmbed(member, reason, interaction.user, 'ban');

                if (!member?.bannable) {
                    return interaction.editReply({ content: `❌ Impossible de bannir **${target.tag}**.`, ephemeral: true });
                }

                try {
                    await member.user.send({ embeds: [dmEmbed] });
                } catch (err) {
                    console.warn(`❌ Impossible d’envoyer le MP de départ à ${target.tag} :`, err.message);
                }

                await member.ban({ reason });
                setReason(interaction.guild.id, member.id, 'ban', reason);
                markAsHandled(member.id); // <-- doit être présent ici

                return interaction.editReply({ content: `✅ **${target.tag}** a été banni(e).` });

            } else if (subcommand === 'unban') {
                await interaction.deferReply({ ephemeral: true }); // Toujours AVANT tout traitement long

                const userId = interaction.options.getString('userid');
                try {
                    await interaction.guild.members.unban(userId);
                    return interaction.editReply({ content: `✅ L'utilisateur avec l'ID **${userId}** a été débanni.` });
                } catch (err) {
                    console.error(err);
                    return interaction.editReply({ content: `❌ Aucun utilisateur trouvé avec l'ID **${userId}**.`, ephemeral: true });
                }

            } else if (subcommand === 'kick') {
                await interaction.deferReply({ ephemeral: true }); // Toujours AVANT tout traitement long

                const target = interaction.options.getUser('target');
                const member = getMember(target);
                const reason = interaction.options.getString('reason') || 'Expulsion du serveur';
                const dmEmbed = createLeaveDMEmbed(member, reason, interaction.user, 'kick');

                if (!member) {
                    return interaction.editReply({ content: `❌ Membre introuvable sur le serveur.`, ephemeral: true });
                }
                if (!member.kickable) {
                    return interaction.editReply({ content: `❌ Je n’ai pas les permissions pour expulser **${target.tag}**.`, ephemeral: true });
                }

                try {
                    await member.user.send({ embeds: [dmEmbed] });
                } catch (err) {
                    console.warn(`❌ Impossible d’envoyer le MP de départ à ${target.tag} :`, err.message);
                }

                try {
                    await member.kick(reason);
                    setReason(interaction.guild.id, member.id, 'kick', reason);
                    markAsHandled(member.id); // <-- doit être présent ici
                    client.emit('guildMemberKick', { guild: interaction.guild, user: target, reason });
                    await interaction.editReply({ content: `✅ ${target.tag} a été expulsé.` });
                } catch (err) {
                    console.error(err);
                    return interaction.editReply({ content: `❌ Une erreur est survenue lors de l’expulsion de **${target.tag}**.`, ephemeral: true });
                }

            } else if (subcommand === 'timeout') {
                await interaction.deferReply({ ephemeral: true }); // Toujours AVANT tout traitement long

                const target = interaction.options.getUser('target');
                const duration = interaction.options.getInteger('duration');
                const reasonInput = interaction.options.getString('reason');
                const reason = reasonInput && reasonInput.trim() !== '' ? reasonInput : 'Timeout appliqué';
                const member = getMember(target);

                if (!member?.moderatable) {
                    return interaction.editReply({ content: `❌ Impossible de mettre **${target.tag}** en sourdine.`, ephemeral: true });
                }
                if (duration < 1 || duration > 40320) {
                    return interaction.editReply({ content: '❌ La durée doit être comprise entre 1 et 40320 minutes (28 jours).' });
                }

                await member.timeout(duration * 60 * 1000, reason);
                setReason(interaction.guild.id, member.id, 'timeout', reason);

                return interaction.editReply({ content: `✅ **${target.tag}** a été mis(e) en sourdine pendant **${duration} minutes**.` });

            } else if (subcommand === 'removetimeout') {
                await interaction.deferReply({ ephemeral: true }); // Toujours AVANT tout traitement long

                const target = interaction.options.getUser('target');
                const member = getMember(target);

                if (!member?.communicationDisabledUntilTimestamp) {
                    return interaction.editReply({ content: `❌ **${target.tag}** n’est pas en sourdine.`, ephemeral: true });
                }

                await member.timeout(null);
                return interaction.editReply({ content: `✅ La sourdine de **${target.tag}** a été levée.` });

            } else if (subcommand === 'nickname') {
                await interaction.deferReply({ ephemeral: true }); // Toujours AVANT tout traitement long

                const target = interaction.options.getUser('target');
                const newName = interaction.options.getString('name');
                const member = getMember(target);

                if (!member?.manageable) {
                    return interaction.editReply({ content: `❌ Impossible de modifier le pseudo de **${target.tag}**.`, ephemeral: true });
                }

                const oldName = member.nickname || member.user.username;
                await member.setNickname(newName);
                setReason(interaction.guild.id, member.id, 'nickname', newName);
                client.emit('guildMemberNickname', { guild: interaction.guild, user: target, oldName, newName });

                return interaction.editReply({ content: `✅ Le pseudo de **${target.tag}** a été changé en **${newName}**.` });

            } else if (subcommand === 'warn') {
                await interaction.deferReply({ ephemeral: true }); // Toujours AVANT tout traitement long

                const target = interaction.options.getUser('target');
                const reason = interaction.options.getString('reason');
                const member = getMember(target);

                // IDs des rôles à attribuer
                const warn1RoleId = '1357731476581384205';
                const warn2RoleId = '1357731476581384204';
                const sanctionRoleId = '1396472174331695166';
                const permanentWarnRoleId = '1390992997407260732';

                const warnEmbed = new EmbedBuilder()
                    .setColor('#ffcc00')
                    .setTitle('⚠️ Vous avez reçu un avertissement')
                    .setDescription(`**Raison :** ${reason}`)
                    .setFooter({ text: `Donné par ${interaction.user.tag}` });

                try {
                    await target.send({ embeds: [warnEmbed] });
                    setReason(interaction.guild.id, target.id, 'warn', reason);
                    client.emit('guildMemberWarn', { guild: interaction.guild, user: target, reason });
                } catch {
                    // MP fermés
                }

                const warnings = await addWarning(target.id);
                let replyMsg = `✅ **${target.tag}** a été averti(e) pour **${reason}**. (Total : ${warnings} avertissement${warnings > 1 ? 's' : ''})`;

                if (member && member.manageable) {
                    try {
                        // 🔁 Toujours ajouter le rôle permanent s’il ne l’a pas
                        if (!member.roles.cache.has(permanentWarnRoleId)) {
                            await member.roles.add(permanentWarnRoleId);
                        }

                        // 🔄 Gestion des anciens rôles de warn
                        if (warnings === 2 && member.roles.cache.has(warn1RoleId)) {
                            await member.roles.remove(warn1RoleId);
                        } else if (warnings === 3) {
                            if (member.roles.cache.has(warn1RoleId)) await member.roles.remove(warn1RoleId);
                            if (member.roles.cache.has(warn2RoleId)) await member.roles.remove(warn2RoleId);
                        }

                        // ➕ Ajouter le rôle de warn approprié
                        if (warnings === 1) {
                            await member.roles.add(warn1RoleId);
                            replyMsg += `\n⚠️ **${target.tag}** a reçu le rôle **❗・Warn 1**.`;
                        } else if (warnings === 2) {
                            await member.roles.add(warn2RoleId);
                            replyMsg += `\n⚠️ **${target.tag}** a reçu le rôle **❗・Warn 2**.`;
                        } else if (warnings >= 3) {
                            await member.roles.add(sanctionRoleId);
                            replyMsg += `\n🚫 **${target.tag}** a atteint 3 avertissements.`;

                            // 🧨 Supprimer des rôles
                            const rolesToRemove = [
                                '1357731476581384207', // Rôle Pirates
                                '1357731476581384210', // Rôle VIP
                            ].filter(roleId => member.roles.cache.has(roleId));

                            const { setLostRoles } = require('../../models/users');
                            await setLostRoles(target.id, rolesToRemove);

                            if (rolesToRemove.length > 0) {
                                await member.roles.remove(rolesToRemove);
                            }
                        }

                    } catch (err) {
                        replyMsg += `\n❌ Une erreur est survenue lors de l’attribution ou suppression des rôles.`;
                        console.error(err);
                    }
                }

                return interaction.editReply({ content: replyMsg });

            } else if (subcommand === 'unwarn') {
                await interaction.deferReply({ ephemeral: true }); // Toujours AVANT tout traitement long

                const target = interaction.options.getUser('target');
                const member = getMember(target);

                const warn1RoleId = '1357731476581384205';
                const warn2RoleId = '1357731476581384204';
                const sanctionRoleId = '1396472174331695166';
                const permanentWarnRoleId = '1390992997407260732';
                const lostRoles = ['1357731476581384207', '1357731476581384208']; // Pirates, VIP

                const currentWarns = await getWarnings(target.id);
                if (currentWarns <= 0) {
                    return interaction.editReply({ content: `❌ **${target.tag}** n’a aucun avertissement.` });
                }

                const newWarns = await addWarning(target.id, -1);
                let msg = `✅ Un avertissement a été retiré à **${target.tag}**. (Total : ${newWarns})`;

                if (member && member.manageable) {
                    try {
                        if (newWarns === 2) {
                            // sort de sanction -> Warn 2
                            await member.roles.remove(sanctionRoleId);
                            await member.roles.add(warn2RoleId);
                            msg += `\n🔁 Rôle de sanction retiré, rôle **Warn 2** attribué.`;

                            // on rend les rôles perdus
                            const lostRoles = await getLostRoles(member.id);
                            if (lostRoles.length > 0) {
                                await member.roles.add(lostRoles);
                                await clearLostRoles(member.id);
                            }

                        } else if (newWarns === 1) {
                            // sort de Warn 2 -> Warn 1
                            await member.roles.remove(warn2RoleId);
                            await member.roles.add(warn1RoleId);
                            msg += `\n🔁 **Warn 2** retiré, **Warn 1** attribué.`;

                        } else if (newWarns === 0) {
                            // plus aucun avertissement
                            await member.roles.remove([warn1RoleId, permanentWarnRoleId]);
                            msg += `\n✅ Tous les rôles de warn ont été retirés (y compris le rôle permanent).`;
                        }
                    } catch (e) {
                        console.error(e);
                        msg += `\n⚠️ Une erreur est survenue lors de la mise à jour des rôles.`;
                    }
                }

                client.emit('guildMemberUnwarn', { guild: interaction.guild, user: target });

                return interaction.editReply({ content: msg });

            } else if (subcommand === 'resetwarns') {
                await interaction.deferReply({ ephemeral: true }); // Toujours AVANT tout traitement long

                const target = interaction.options.getUser('target');

                const warn1RoleId = '1357731476581384205';
                const warn2RoleId = '1357731476581384204';
                const sanctionRoleId = '1396472174331695166';
                const permanentWarnRoleId = '1390992997407260732';
                const lostRoles = ['1357731476581384207', '1357731476581384208']; // Pirates, VIP

                if (target) {
                    await resetWarnings(target.id);

                    const member = interaction.guild.members.cache.get(target.id);
                    let msg = `✅ Tous les avertissements de **${target.tag}** ont été réinitialisés.`;

                    if (member && member.manageable) {
                        try {
                            // retire tous les rôles liés aux warns (y compris permanent)
                            await member.roles.remove([warn1RoleId, warn2RoleId, sanctionRoleId, permanentWarnRoleId]);
                            msg += `\n❌ Tous les rôles d’avertissement ont été retirés.`;

                            // restaure rôles perdus (Pirates/VIP)
                            const lostRolesFromDb = await getLostRoles(member.id);
                            if (lostRolesFromDb.length > 0) {
                                await member.roles.add(lostRolesFromDb);
                                await clearLostRoles(member.id);
                            }
                            msg += `\n✅ Les rôles précédemment retirés (VIP, Pirates...) ont été restaurés.`;
                        } catch (err) {
                            console.error(err);
                            msg += `\n⚠️ Erreur lors de la gestion des rôles.`;
                        }
                    }

                    return interaction.editReply({ content: msg });

                } else {
                    // reset global
                    await resetAllWarnings();

                    const members = await interaction.guild.members.fetch();
                    let updatedCount = 0;

                    for (const member of members.values()) {
                        if (!member.manageable) continue;

                        const hasWarnRole = [warn1RoleId, warn2RoleId, sanctionRoleId, permanentWarnRoleId]
                            .some(id => member.roles.cache.has(id));
                        if (!hasWarnRole) continue;

                        try {
                            await member.roles.remove([warn1RoleId, warn2RoleId, sanctionRoleId, permanentWarnRoleId]);
                            const lostRolesFromDb = await getLostRoles(member.id);
                            if (lostRolesFromDb.length > 0) {
                                await member.roles.add(lostRolesFromDb);
                                await clearLostRoles(member.id);
                            }
                            updatedCount++;
                        } catch (err) {
                            console.warn(`Erreur avec ${member.user.tag}:`, err.message);
                        }
                    }

                    client.emit('guildMemberResetWarns', { guild: interaction.guild, user: target }); // user peut être null pour un reset global

                    return interaction.editReply({
                        content: target
                            ? `✅ Tous les avertissements de **${target.tag}** ont été réinitialisés.`
                            : `✅ Tous les avertissements ont été réinitialisés.\n👥 Rôles mis à jour pour **${updatedCount}** membres.`
                    });
                }

            } else if (subcommand === 'dm') {
                await interaction.deferReply({ ephemeral: true }); // Toujours AVANT tout traitement long

                const target = interaction.options.getUser('target');
                const message = interaction.options.getString('message');

                const dmEmbed = new EmbedBuilder()
                    .setColor('#0099ff')
                    .setTitle('📩 Vous avez reçu un nouveau message')
                    .setDescription(message)
                    .setFooter({ text: `Envoyé par ${interaction.user.tag}` });

                try {
                    await target.send({ embeds: [dmEmbed] });
                    return interaction.editReply({ content: `✅ Message privé envoyé à **${target.tag}**.` });
                } catch {
                    return interaction.editReply({ content: `❌ Impossible d’envoyer un message privé à **${target.tag}**. Il/elle a peut-être désactivé ses MP.` });
                }
            } else if (subcommand === 'list') {
                await interaction.deferReply({ ephemeral: true }); // <-- Place cette ligne en tout début

                // Ensuite, fais tes fetch et calculs
                let bans;
                try {
                    bans = await interaction.guild.bans.fetch();
                } catch {
                    bans = [];
                }
                const bannedList = bans.size > 0
                    ? bans.map(b => `- ${b.user.tag} (\`${b.user.id}\`)`).join('\n')
                    : 'Aucun membre banni.';

                const members = await interaction.guild.members.fetch();
                const timeoutList = members.filter(m => m.communicationDisabledUntilTimestamp && m.communicationDisabledUntilTimestamp > Date.now());
                const timeoutStr = timeoutList.size > 0
                    ? timeoutList.map(m => `- ${m.user.tag} (\`${m.user.id}\`)`).join('\n')
                    : 'Aucun membre en timeout.';

                const warnedMembers = [];
                for (const member of members.values()) {
                    try {
                        const warns = await getWarnings(member.id);
                        if (warns > 0) {
                            warnedMembers.push(`- ${member.user.tag} (\`${member.user.id}\`) : ${warns} warn${warns > 1 ? 's' : ''}`);
                        }
                    } catch {}
                }
                const warnsStr = warnedMembers.length > 0
                    ? warnedMembers.join('\n')
                    : 'Aucun membre averti.';

                // Embeds pour chaque page
                const pages = [
                    new EmbedBuilder()
                        .setTitle('🔨 Membres bannis')
                        .setColor('#e74c3c')
                        .setDescription(bannedList)
                        .setFooter({ text: 'Page 1/3' }),
                    new EmbedBuilder()
                        .setTitle('⏳ Membres en timeout')
                        .setColor('#f1c40f')
                        .setDescription(timeoutStr)
                        .setFooter({ text: 'Page 2/3' }),
                    new EmbedBuilder()
                        .setTitle('⚠️ Membres avertis')
                        .setColor('#e67e22')
                        .setDescription(warnsStr)
                        .setFooter({ text: 'Page 3/3' })
                ];

                const { ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
                let currentPage = 0;

                const getRow = (page) => new ActionRowBuilder().addComponents(
                    new ButtonBuilder()
                        .setCustomId('prev')
                        .setLabel('⬅️ Précédent')
                        .setStyle(ButtonStyle.Secondary)
                        .setDisabled(page === 0),
                    new ButtonBuilder()
                        .setCustomId('next')
                        .setLabel('Suivant ➡️')
                        .setStyle(ButtonStyle.Secondary)
                        .setDisabled(page === pages.length - 1)
                );

                const message = await interaction.editReply({
                    embeds: [pages[currentPage]],
                    components: [getRow(currentPage)]
                });

                const collector = message.createMessageComponentCollector({
                    filter: i => i.user.id === interaction.user.id,
                    time: 60000
                });

                collector.on('collect', async i => {
                    if (i.customId === 'prev' && currentPage > 0) currentPage--;
                    else if (i.customId === 'next' && currentPage < pages.length - 1) currentPage++;
                    await i.update({
                        embeds: [pages[currentPage]],
                        components: [getRow(currentPage)]
                    });
                });

                collector.on('end', async () => {
                    try {
                        await message.edit({ components: [] });
                    } catch (err) {
                        if (err.code === 10008) {
                            // Le message n'existe plus, on ignore
                            console.warn('Message original supprimé ou expiré, impossible de modifier.');
                        } else {
                            throw err;
                        }
                    }
                });

                return;
            } else {
                const embed = new EmbedBuilder()
                    .setColor('#3498db')
                    .setAuthor({
                        name: "Alerte !",
                        iconURL: cmdIcons.dotIcon,
                        url: "https://discord.gg/PxK48bcgfH"
                    })
                    .setDescription('- Cette commande ne peut être utilisée que via les commandes slash !\n- Veuillez utiliser `/member`')
                    .setTimestamp();

                await interaction.reply({ embeds: [embed] });
            }
        } catch (err) {
            console.error(err);
            if (interaction.deferred || interaction.replied) {
                try {
                    await interaction.editReply({ content: '❌ Une erreur est survenue.' });
                } catch (apiError) {
                    if (apiError.code === 10008) {
                        await interaction.followUp({ content: '❌ Impossible de modifier le message original (supprimé ou expiré).', ephemeral: true });
                    } else {
                        throw apiError;
                    }
                }
            } else {
                await interaction.reply({ content: '❌ Une erreur est survenue.', ephemeral: true });
            }
        }
    }
};