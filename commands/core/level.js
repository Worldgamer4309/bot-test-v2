const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const { updateXp, getUserData, getLeaderboard } = require('../../models/users');
const cmdIcons = require('../../UI/icons/commandicons');
module.exports = {
    data: new SlashCommandBuilder()
        .setName('level')
        .setDescription('Gérer et consulter l\'XP et les niveaux.')
        .addSubcommand(subcommand =>
            subcommand
                .setName('givexp')
                .setDescription('Donner de l\'XP à un utilisateur.')
                .addUserOption(option =>
                    option.setName('user')
                        .setDescription('L\'utilisateur à qui donner de l\'XP.')
                        .setRequired(true))
                .addIntegerOption(option =>
                    option.setName('amount')
                        .setDescription('Montant d\'XP à attribuer.')
                        .setRequired(true)))
        .addSubcommand(subcommand =>
            subcommand
                .setName('removexp')
                .setDescription('Retirer de l\'XP à un utilisateur.')
                .addUserOption(option =>
                    option.setName('user')
                        .setDescription('L\'utilisateur à qui retirer de l\'XP.')
                        .setRequired(true))
                .addIntegerOption(option =>
                    option.setName('amount')
                        .setDescription('Montant d\'XP à retirer.')
                        .setRequired(true)))
        .addSubcommand(subcommand =>
            subcommand
                .setName('leaderboard')
                .setDescription('Affiche le classement XP.'))
        .addSubcommand(subcommand =>
            subcommand
                .setName('rank')
                .setDescription('Afficher votre rang ou celui d\'un autre utilisateur.')
                .addUserOption(option =>
                    option.setName('user')
                        .setDescription('L\'utilisateur dont vous souhaitez voir le rang.')
                        .setRequired(false)))
        .addSubcommand(subcommand =>
            subcommand
                .setName('weeklyxp')
                .setDescription('Afficher l\'XP que vous avez gagné cette semaine.'))
        .addSubcommand(subcommand =>
            subcommand
                .setName('xpforlevel')
                .setDescription('Afficher l\'XP nécessaire pour atteindre le prochain niveau.')),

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

        await interaction.deferReply();
        const subcommand = interaction.options.getSubcommand();
        const user = interaction.options.getUser('user') || interaction.user;
        const amount = interaction.options.getInteger('amount');

        if (subcommand === 'givexp') {
            if (!interaction.member.permissions.has(PermissionFlagsBits.Administrator)) {
                return interaction.editReply({ content: '❌ Vous n\'avez pas la permission d\'utiliser cette commande.', ephemeral: true });
            }
            if (amount <= 0) return interaction.editReply({ content: '❌ Le montant d\'XP doit être supérieur à 0.', ephemeral: true });

            await updateXp(user.id, amount);
            return interaction.editReply(`✅ **${amount} XP** ont été donnés à **${user.username}**.`);

        } else if (subcommand === 'removexp') {
            if (!interaction.member.permissions.has(PermissionFlagsBits.Administrator)) {
                return interaction.editReply({ content: '❌ Vous n\'avez pas la permission d\'utiliser cette commande.', ephemeral: true });
            }
            if (amount <= 0) return interaction.editReply({ content: '❌ Le montant d\'XP doit être supérieur à 0.', ephemeral: true });

            const userData = await getUserData(user.id);
            if (!userData) return interaction.editReply({ content: '❌ Utilisateur introuvable dans la base de données.', ephemeral: true });

            await updateXp(user.id, -amount);
            return interaction.editReply(`✅ **${amount} XP** ont été retirés à **${user.username}**.`);

        }else if (subcommand === 'leaderboard') {
            // Fetch the top 10 leaderboard data
            let leaderboardData = await getLeaderboard(1, 10);
        
            // Filter out the bot's own ID and users not in the current guild
            leaderboardData = leaderboardData.filter(user => {
                const member = interaction.guild.members.cache.get(user.userId);
                return user.userId !== interaction.client.user.id && member;
            });
        
            // If no data remains after filtering, inform the user
            if (!leaderboardData.length) {
                const noDataEmbed = new EmbedBuilder()
                    .setColor('#FF0000')
                    .setTitle('❌ Aucune donnée de classement')
                    .setDescription('Aucune donnée de classement n\'est disponible pour ce serveur.')
                    .setTimestamp();
        
                const reply = await interaction.editReply({ embeds: [noDataEmbed] });
                setTimeout(() => reply.delete().catch(() => {}), 3000);
                return;
            }
        
            // Map the leaderboard entries for display
            const leaderboardEntries = leaderboardData.map((user, index) => {
                const member = interaction.guild.members.cache.get(user.userId);
                return `**${index + 1}.** ${member} - Niveau **${user.level}**, XP : **${user.xp}**`;
            });
        
            // Create and send the leaderboard embed
            const embed = new EmbedBuilder()
                .setColor('#FFD700')
                .setTitle('🏆 Classement XP')
                .setDescription(leaderboardEntries.join('\n'))
                .setTimestamp();
        
            await interaction.editReply({ embeds: [embed] });
        } else if (subcommand === 'rank') {
            const userData = await getUserData(user.id);
            if (!userData) return interaction.editReply(`❌ **${user.username}** n’a pas de données de classement.`);

            const requiredXp = Math.ceil((userData.level + 1) ** 2 * 100);
            const embed = new EmbedBuilder()
                .setColor('#1E90FF')
                .setAuthor({ name: `Classement de ${user.username}`, iconURL: user.displayAvatarURL() })
                .setDescription('🏆 **Détails du classement & XP**')
                .addFields(
                    { name: '📊 Niveau', value: `**${userData.level}**`, inline: true },
                    { name: '💫 XP', value: `**${userData.xp} / ${requiredXp}**`, inline: true },
                    { name: '✨ XP requis', value: `**${requiredXp - userData.xp} XP**`, inline: false }
                )
                .setTimestamp();

            return interaction.editReply({ embeds: [embed] });

        } else if (subcommand === 'weeklyxp') {
            const userData = await getUserData(interaction.user.id);
            if (!userData) return interaction.editReply('❌ Impossible de récupérer les données XP.');

            return interaction.editReply(`📅 **${interaction.user.username}** a gagné **${userData.weeklyXp} XP** cette semaine.`);

        } else if (subcommand === 'xpforlevel') {
            const userData = await getUserData(interaction.user.id);
            if (!userData) return interaction.editReply('❌ Impossible de récupérer les données XP.');


            const xpForNextLevel = (userData.level + 1) ** 2 * 100;
            const xpNeeded = xpForNextLevel - userData.xp;

            return interaction.editReply(`✨ **${interaction.user.username}** a besoin de **${xpNeeded} XP** pour atteindre le prochain niveau.`);
        }
        
    } else {
        const embed = new EmbedBuilder()
            .setColor('#3498db')
            .setAuthor({ 
                name: "Alerte !", 
                iconURL: cmdIcons.dotIcon,
                url: "https://discord.gg/PxK48bcgfH"
            })
            .setDescription('- Cette commande ne peut être utilisée que via les commandes slash !\n- Veuillez utiliser `/level`')
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });
    }
    }
};