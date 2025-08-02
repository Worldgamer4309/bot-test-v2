const { SlashCommandBuilder, EmbedBuilder } = require('@discordjs/builders');
const lang = require('../../events/loadLanguage'); 
const cmdIcons = require('../../UI/icons/commandicons');
module.exports = {
    data: new SlashCommandBuilder()
        .setName('randomnumber')
        .setDescription(lang.randomnumCommandDescription)
        .addIntegerOption(option =>
            option.setName('min')
                .setDescription('Valeur minimale (incluse)')
                .setRequired(true))
        .addIntegerOption(option =>
            option.setName('max')
                .setDescription('Valeur maximale (incluse)')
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
        if (interaction.isCommand && interaction.isCommand()) {
        let min, max;

        if (interaction.isCommand && interaction.isCommand()) {
            min = interaction.options.getInteger('min');
            max = interaction.options.getInteger('max');
        } else {
            const args = interaction.content.trim().split(/ +/);
            min = parseInt(args[1]);
            max = parseInt(args[2]);
        }

        if (isNaN(min) || isNaN(max)) {
            return interaction.reply({ content: lang.randomnumError, ephemeral: true });
        }

        if (min > max) {
            [min, max] = [max, min];
        }

        const randomNumber = Math.floor(Math.random() * (max - min + 1)) + min;

        const embed = new EmbedBuilder()
            .setColor(0x0000FF)
            .setTitle(lang.randomnumTitle)
            .setDescription(lang.randomnumDescription
                .replace('{min}', min)
                .replace('{max}', max)
                .replace('{randomNumber}', randomNumber))
            .setTimestamp();

        if (interaction.isCommand && interaction.isCommand()) {
            await interaction.reply({ embeds: [embed] });
        } else {
            await interaction.reply({ embeds: [embed] });
        }
    } else {
        const embed = new EmbedBuilder()
            .setColor('#3498db')
            .setAuthor({ 
                name: "Alerte !", 
                iconURL: cmdIcons.dotIcon,
                url: "https://discord.gg/PxK48bcgfH"
            })
            .setDescription('- Cette commande ne peut être utilisée que via les commandes slash !\n- Veuillez utiliser `/randomnumber`')
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });
    }
    },
};