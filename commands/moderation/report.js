const { SlashCommandBuilder, EmbedBuilder, PermissionsBitField } = require('discord.js');
const { addReport, getReports, clearReports, removeReport } = require('../../models/reports');
const cmdIcons = require('../../UI/icons/commandicons');
module.exports = {
    data: new SlashCommandBuilder()
        .setName('report')
        .setDescription('📋 Gérer les signalements d’utilisateurs.')
        .setDefaultMemberPermissions(PermissionsBitField.Flags.ManageGuild)
        .addSubcommand(subcommand =>
            subcommand
                .setName('add')
                .setDescription('Signaler un utilisateur.')
                .addUserOption(option =>
                    option.setName('user')
                        .setDescription('L’utilisateur à signaler.')
                        .setRequired(true))
                .addStringOption(option =>
                    option.setName('reason')
                        .setDescription('Raison du signalement.')
                        .setRequired(true)))
        .addSubcommand(subcommand =>
            subcommand
                .setName('view')
                .setDescription('Afficher tous les signalements d’un utilisateur.')
                .addUserOption(option =>
                    option.setName('user')
                        .setDescription('L’utilisateur dont vous voulez voir les signalements.')
                        .setRequired(true)))
        .addSubcommand(subcommand =>
            subcommand
                .setName('clear')
                .setDescription('Effacer tous les signalements d’un utilisateur.')
                .addUserOption(option =>
                    option.setName('user')
                        .setDescription('L’utilisateur dont vous voulez effacer les signalements.')
                        .setRequired(true)))
        .addSubcommand(subcommand =>
            subcommand
                .setName('remove')
                .setDescription('Supprimer un signalement spécifique via son index.')
                .addUserOption(option =>
                    option.setName('user')
                        .setDescription('L’utilisateur dont vous voulez supprimer un signalement.')
                        .setRequired(true))
                .addIntegerOption(option =>
                    option.setName('index')
                        .setDescription('Index du signalement à supprimer.')
                        .setRequired(true))),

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

        const subcommand = interaction.options.getSubcommand();
        const user = interaction.options.getUser('user');
        const guildId = interaction.guild.id;

        if (subcommand === 'add') {
            const reason = interaction.options.getString('reason');

            await addReport(user.id, interaction.user.id, reason);

            const embed = new EmbedBuilder()
                .setColor('#FF0000')
                .setTitle('📢 Signalement envoyé')
                .setDescription(`L’utilisateur **${user.tag}** a été signalé pour :\n\n📌 **Raison :** ${reason}`)
                .setFooter({ text: `Signalé par ${interaction.user.tag}`, iconURL: interaction.user.displayAvatarURL() })
                .setTimestamp();

            await interaction.editReply({ embeds: [embed] });

        } else if (subcommand === 'view') {
            const reports = await getReports(user.id);

            if (!reports || reports.reports.length === 0) {
                return interaction.editReply({ content: `✅ **${user.tag}** n’a aucun signalement.` });
            }

            const reportDetails = await Promise.all(
                reports.reports.map(async (r, index) => {
                    const reporter = await interaction.client.users.fetch(r.reporterId);
                    return `\`#${index + 1}\` **Signalé par ${reporter.tag}** le ${new Date(r.timestamp).toLocaleString()}\n📌 **Raison :** ${r.reason}`;
                })
            );

            const embed = new EmbedBuilder()
                .setColor('#FFD700')
                .setTitle(`📋 Signalements pour ${user.tag}`)
                .setDescription(reportDetails.join('\n\n'))
                .setFooter({ text: `Demandé par ${interaction.user.tag}`, iconURL: interaction.user.displayAvatarURL() })
                .setTimestamp();

            await interaction.editReply({ embeds: [embed] });

        } else if (subcommand === 'clear') {
            await clearReports(user.id);

            const embed = new EmbedBuilder()
                .setColor('#00FF00')
                .setTitle('🗑️ Signalements effacés')
                .setDescription(`Tous les signalements pour **${user.tag}** ont été effacés.`)
                .setFooter({ text: `Action effectuée par ${interaction.user.tag}`, iconURL: interaction.user.displayAvatarURL() })
                .setTimestamp();

            await interaction.editReply({ embeds: [embed] });

        } else if (subcommand === 'remove') {
            const index = interaction.options.getInteger('index') - 1; 

            const reports = await getReports(user.id);
            if (!reports || reports.reports.length === 0) {
                return interaction.editReply({ content: `✅ **${user.tag}** n’a aucun signalement à supprimer.` });
            }

            if (index < 0 || index >= reports.reports.length) {
                return interaction.editReply({ content: `❌ Index invalide. Utilisez **/report view** pour voir les index valides.` });
            }

            await removeReport(user.id, index);

            const embed = new EmbedBuilder()
                .setColor('#FFA500')
                .setTitle('🗑️ Signalement supprimé')
                .setDescription(`Le **signalement #${index + 1}** pour **${user.tag}** a été supprimé.`)
                .setFooter({ text: `Action effectuée par ${interaction.user.tag}`, iconURL: interaction.user.displayAvatarURL() })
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
            .setDescription('- Cette commande ne peut être utilisée que via les commandes slash !\n- Veuillez utiliser `/report`')
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });
    }
    }
};