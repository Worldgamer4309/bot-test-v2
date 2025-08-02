const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { getBirthday, setBirthday, removeBirthday, getAllBirthdays } = require('../../models/birthday');
const moment = require('moment');
const cmdIcons = require('../../UI/icons/commandicons');
module.exports = {
    data: new SlashCommandBuilder()
        .setName('birthday')
        .setDescription('🎂 Gérer les anniversaires avec différentes options.')
        .addSubcommand(subcommand =>
            subcommand
                .setName('set')
                .setDescription('Définir votre date d\'anniversaire.')
                .addStringOption(option =>
                    option.setName('date')
                        .setDescription('Votre anniversaire au format MM-JJ (ex : 12-25 pour le 25 décembre).')
                        .setRequired(true)))
        .addSubcommand(subcommand =>
            subcommand
                .setName('check')
                .setDescription('Vérifier votre anniversaire ou celui de quelqu\'un d\'autre.')
                .addUserOption(option =>
                    option.setName('user')
                        .setDescription('L\'utilisateur dont vous souhaitez vérifier l\'anniversaire.')
                        .setRequired(false)))
        .addSubcommand(subcommand =>
            subcommand
                .setName('remove')
                .setDescription('Supprimer votre anniversaire du système.'))
        .addSubcommand(subcommand =>
            subcommand
                .setName('upcoming')
                .setDescription('Voir les anniversaires à venir dans les 30 prochains jours.')),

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
        const userId = interaction.user.id;

        if (subcommand === 'set') {
            // **Set Birthday**
            const birthday = interaction.options.getString('date');

            if (!/^\d{2}-\d{2}$/.test(birthday)) {
                return interaction.editReply({
                    embeds: [new EmbedBuilder()
                        .setColor('#FF0000')
                        .setTitle('Format invalide')
                        .setDescription('Veuillez fournir votre date d\'anniversaire au format **MM-JJ** (ex : **12-23** pour le 23 décembre).')]
                });
            }

            await setBirthday(userId, birthday);
            return interaction.editReply({
                embeds: [new EmbedBuilder()
                    .setColor('#00FF00')
                    .setTitle('Anniversaire enregistré')
                    .setDescription(`✅ Votre anniversaire a été enregistré comme **${birthday}**.`)]
            });

        } else if (subcommand === 'check') {
            // **Check Birthday**
            const user = interaction.options.getUser('user') || interaction.user;
            const birthdayProfile = await getBirthday(user.id);

            if (!birthdayProfile) {
                return interaction.editReply({
                    embeds: [new EmbedBuilder()
                        .setColor('#FF0000')
                        .setTitle('Anniversaire non défini')
                        .setDescription(`${user.username} n'a pas encore défini sa date d'anniversaire.`)]
                });
            }

            return interaction.editReply({
                embeds: [new EmbedBuilder()
                    .setColor('#FFD700')
                    .setTitle(`Anniversaire de ${user.username}`)
                    .setDescription(`🎂 L'anniversaire de **${user.username}** est le **${birthdayProfile.birthday}**.`)]
            });

        } else if (subcommand === 'remove') {
            // **Remove Birthday**
            await removeBirthday(userId);
            return interaction.editReply({
                embeds: [new EmbedBuilder()
                    .setColor('#FF0000')
                    .setTitle('Anniversaire supprimé')
                    .setDescription('🚫 Votre date d\'anniversaire a été supprimée du système.')]
            });

        } else if (subcommand === 'upcoming') {
            // **Upcoming Birthdays**
            const birthdays = await getAllBirthdays();
            const upcomingBirthdays = [];
            const now = moment();

            birthdays.forEach(({ userId, birthday }) => {
                const [month, day] = birthday.split('-');
                const birthdayDate = moment(`${now.year()}-${month}-${day}`, 'YYYY-MM-DD');

                if (birthdayDate.isBefore(now)) {
                    birthdayDate.add(1, 'year');
                }

                if (birthdayDate.diff(now, 'days') <= 30) {
                    upcomingBirthdays.push({
                        userId,
                        birthday,
                        daysUntil: birthdayDate.diff(now, 'days'),
                    });
                }
            });

            if (upcomingBirthdays.length === 0) {
                return interaction.editReply({
                    embeds: [new EmbedBuilder()
                        .setColor('#FF0000')
                        .setTitle('Aucun anniversaire à venir')
                        .setDescription('🎉 Aucun anniversaire n\'est prévu dans les 30 prochains jours.')]
                });
            }

            const embed = new EmbedBuilder()
                .setColor('#FFD700')
                .setTitle('🎉 Anniversaires à venir')
                .setFooter({ text: `Demandé par ${interaction.user.tag}`, iconURL: interaction.user.displayAvatarURL() })
                .setTimestamp();

            for (const { userId, birthday, daysUntil } of upcomingBirthdays) {
                const user = await interaction.client.users.fetch(userId);
                embed.addFields({ name: user.username, value: `🎂 ${birthday} (**dans ${daysUntil} jour${daysUntil > 1 ? 's' : ''} !**)` });
            }

            return interaction.editReply({ embeds: [embed] });
        }
    } else {
        const embed = new EmbedBuilder()
            .setColor('#3498db')
            .setAuthor({ 
                name: "Alerte !", 
                iconURL: cmdIcons.dotIcon,
                url: "https://discord.gg/PxK48bcgfH"
            })
            .setDescription('- Cette commande ne peut être utilisée que via les commandes slash !\n- Veuillez utiliser `/birthday`')
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });
    }
    }
};