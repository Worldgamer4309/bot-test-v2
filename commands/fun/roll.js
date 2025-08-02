const { SlashCommandBuilder, EmbedBuilder } = require('@discordjs/builders');
const lang = require('../../events/loadLanguage'); 
module.exports = {
    data: new SlashCommandBuilder()
        .setName('roll')
        .setDescription(lang.rollCommandDescription),

        // ✅ PROPRIÉTÉ AJOUTÉE
        // Mettez ceci à 'true' si la commande ou l'une de ses sous-commandes
        // ne doit fonctionner que sur un serveur.
        // Pour /bot, 'false' est correct car tout peut fonctionner en MP.
        guildOnly: false,

        // ✅ PROPRIÉTÉ AJOUTÉE
        // Votre handler 'interactionCreate' utilise les catégories, il est donc bon de la définir.
        category: 'bot',

    async execute(interaction) {
        try {
            const rollResult = Math.floor(Math.random() * 6) + 1; 
            const embed = new EmbedBuilder()
                .setTitle(lang.rollEmbedTitle)
                .setColor(0xffcc00)
                .setDescription(lang.rollEmbedDescription.replace('{rollResult}', rollResult));

            await interaction.reply({ embeds: [embed] });
        } catch (error) {
            console.error('An error occurred during command execution:', error);
            await interaction.reply(lang.rollErrorMessage);
        }
    },
};