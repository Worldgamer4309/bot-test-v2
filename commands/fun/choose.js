const { SlashCommandBuilder } = require('@discordjs/builders');
const { EmbedBuilder } = require('discord.js');
const lang = require('../../events/loadLanguage');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('choose')
        .setDescription(lang.chooseDescription)
        .addStringOption(option =>
            option.setName('options')
                .setDescription(lang.chooseOptionsDescription)
                .setRequired(true)),

    // ✅ PROPRIÉTÉ AJOUTÉE
    // Mettez ceci à 'true' si la commande ou l'une de ses sous-commandes
    // ne doit fonctionner que sur un serveur.
    // Pour /bot, 'false' est correct car tout peut fonctionner en MP.
    guildOnly: false,

    // ✅ PROPRIÉTÉ AJOUTÉE
    // Votre handler 'interactionCreate' utilise les catégories, il est donc bon de la définir.
    category: 'bot',

    async execute(interaction) {
        let sender = interaction.user;
        let options;

        if (interaction.isCommand && interaction.isCommand()) {
            options = interaction.options.getString('options').split(',');
        } else {
            const message = interaction;
            sender = message.author;
            const args = message.content.split(' ');
            args.shift(); 
            options = args.join(' ').split(',');
        }

        options = options.map(option => option.trim());

        let chosenOption;
        if (options.length === 1 && options[0].includes(' ')) {
            options = options[0].split(' ');
            chosenOption = options[Math.floor(Math.random() * options.length)];
        } else {
            chosenOption = options[Math.floor(Math.random() * options.length)];
        }

        const embed = new EmbedBuilder()
            .setColor('#3498db')
            .setTitle(lang.chooseTitle)
            .setDescription(`${lang.chooseOptionsText} ${options.join(', ')}\n${lang.chooseChosenText} ${chosenOption}`)
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });
    },
};