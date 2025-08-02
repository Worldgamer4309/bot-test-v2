const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const fortniteApiKey = process.env.FORTNITE_API_KEY;
const { getEpic, setEpic, removeEpic } = require('../../models/epicData');
const cmdIcons = require('../../UI/icons/commandicons');
module.exports = {
    data: new SlashCommandBuilder()
        .setName('epic')
        .setDescription('Gérer les comptes Epic Games et consulter les statistiques Fortnite.')
        .addSubcommand(subcommand =>
            subcommand
                .setName('account')
                .setDescription('Obtenir votre nom Epic Games ou celui d’un autre utilisateur.')
                .addUserOption(option =>
                    option.setName('user')
                        .setDescription('Mentionnez un utilisateur pour consulter son nom Epic Games.')
                        .setRequired(false)))
        .addSubcommand(subcommand =>
            subcommand
                .setName('setname')
                .setDescription('Définir votre nom de compte Epic Games.')
                .addStringOption(option =>
                    option.setName('epicname')
                        .setDescription('Votre nom Epic Games.')
                        .setRequired(true)))
        .addSubcommand(subcommand =>
            subcommand
                .setName('removename')
                .setDescription('Supprimer votre nom de compte Epic Games.'))
        .addSubcommand(subcommand =>
            subcommand
                .setName('fortnitestats')
                .setDescription('Obtenir les statistiques Fortnite Battle Royale.')
                .addUserOption(option =>
                    option.setName('user')
                        .setDescription('Mentionnez un utilisateur pour consulter ses statistiques.')
                        .setRequired(false))
                .addStringOption(option =>
                    option.setName('epicname')
                        .setDescription('Entrez un nom Epic Games pour consulter les statistiques.')
                        .setRequired(false))),
    // ✅ PROPRIÉTÉ AJOUTÉE
    // Mettez ceci à 'true' si la commande ou l'une de ses sous-commandes
    // ne doit fonctionner que sur un serveur.
    // Pour /bot, 'false' est correct car tout peut fonctionner en MP.
    guildOnly: false,

    // ✅ PROPRIÉTÉ AJOUTÉE
    // Votre handler 'interactionCreate' utilise les catégories, il est donc bon de la définir.
    category: 'bot',

    async execute(interaction) {
        if (interaction.isCommand && interaction.isCommand()) {
        await interaction.deferReply();
        const subcommand = interaction.options.getSubcommand();
        const user = interaction.options.getUser('user') || interaction.user;
        let epicName = interaction.options.getString('epicname');

        if (subcommand === 'account') {
            const epic = await getEpic(user.id);
            const embed = new EmbedBuilder()
                .setColor('#00FF00')
                .setTitle('🎮 Compte Epic Games')
                .setTimestamp()
                .setAuthor({ name: interaction.user.tag, iconURL: interaction.user.displayAvatarURL() });

            if (epic) {
                embed.setDescription(`Le nom Epic Games de **${user.username}** est : **${epic}**.`);
            } else {
                embed.setDescription(`${user.username} n’a pas encore défini de nom Epic Games. Utilisez \`/epic setname\` pour en définir un.`);
            }

            return interaction.editReply({ embeds: [embed] });

        } else if (subcommand === 'setname') {
            await setEpic(interaction.user.id, epicName);

            const embed = new EmbedBuilder()
                .setColor('#00FF00')
                .setTitle('🎮 Nom Epic Games défini')
                .setDescription(`Votre nom Epic Games a été mis à jour : **${epicName}**.`)
                .setTimestamp()
                .setAuthor({ name: interaction.user.tag, iconURL: interaction.user.displayAvatarURL() });

            return interaction.editReply({ embeds: [embed] });

        } else if (subcommand === 'removename') {
            const existingEpic = await getEpic(interaction.user.id);
            if (!existingEpic) {
                return interaction.editReply('❌ Vous n’avez pas défini de nom Epic Games.');
            }

            await removeEpic(interaction.user.id);

            const embed = new EmbedBuilder()
                .setColor('#FF0000')
                .setTitle('❌ Nom Epic Games supprimé')
                .setDescription(`Votre nom Epic Games **${existingEpic}** a été supprimé.`)
                .setTimestamp()
                .setAuthor({ name: interaction.user.tag, iconURL: interaction.user.displayAvatarURL() });

            return interaction.editReply({ embeds: [embed] });

        } else if (subcommand === 'fortnitestats') {
            if (!epicName) {
                epicName = await getEpic(user.id);
                if (!epicName) {
                    return interaction.editReply(`${user.username} n’a pas défini de nom Epic Games. Utilisez \`/epic setname\` pour en définir un.`);
                }
            }

            try {
                const response = await fetch(`https://fortnite-api.com/v2/stats/br/v2?name=${epicName}&accountType=epic`, {
                    headers: { 'Authorization': fortniteApiKey }
                });

                const data = await response.json();
                if (data.status !== 200 || !data.data) {
                    return interaction.editReply('❌ Erreur lors de la récupération des statistiques Fortnite. Vérifie que le nom Epic Games est correct.');
                }

                const stats = data.data.stats.all.overall;
                const embed = new EmbedBuilder()
                    .setColor('#00FF00')
                    .setTitle('🎮 Statistiques Fortnite BR')
                    .setDescription(`Statistiques Fortnite de **${user.username}** pour le pseudo Epic Games \`${epicName}\` :`)
                    .addFields(
                        { name: '🏆 Victoires', value: String(stats.wins ?? 'N/A'), inline: true },
                        { name: '🔫 Éliminations', value: String(stats.kills ?? 'N/A'), inline: true },
                        { name: '🎯 Ratio K/M', value: String(stats.kd ?? 'N/A'), inline: true },
                        { name: '🎮 Parties jouées', value: String(stats.matches ?? 'N/A'), inline: true },
                        { name: '🏅 Taux de victoire', value: stats.winRate ? `${stats.winRate.toFixed(2)}%` : 'N/A', inline: true },
                        { name: '⏳ Minutes jouées', value: String(stats.minutesPlayed ?? 'N/A'), inline: true }
                    )
                    .setTimestamp()
                    .setAuthor({ name: interaction.user.tag, iconURL: interaction.user.displayAvatarURL() });

                return interaction.editReply({ embeds: [embed] });

            } catch (error) {
                console.error('Error fetching Fortnite stats:', error);
                return interaction.editReply('❌ Une erreur est survenue lors de la récupération des statistiques Fortnite. Veuillez réessayer plus tard.');
            }
        }
    } else {
        const embed = new EmbedBuilder()
            .setColor('#3498db')
            .setAuthor({ 
                name: "Alerte !", 
                iconURL: cmdIcons.dotIcon,
                url: "https://discord.gg/PxK48bcgfH"
            })
            .setDescription('- Cette commande ne peut être utilisée que via les commandes slash !\n- Veuillez utiliser `/epic`')
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });
    }
    }
};