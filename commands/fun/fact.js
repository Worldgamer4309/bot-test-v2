const { SlashCommandBuilder } = require('@discordjs/builders');
const { EmbedBuilder } = require('discord.js');
const fetch = (...args) => import('node-fetch').then(({default: fetch}) => fetch(...args));
const lang = require('../../events/loadLanguage');

// Fonction de traduction via MyMemory
async function translateToFrench(text) {
    const response = await fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=en|fr`);
    const data = await response.json();
    return data.responseData.translatedText || text;
}

module.exports = {
    data: new SlashCommandBuilder()
        .setName('fact')
        .setDescription(lang.factDescription),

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
            const res = await fetch('https://api.api-ninjas.com/v1/facts', {
                headers: { 'X-Api-Key': process.env.API_NINJAS_KEY }
            });

            const data = await res.json();
            const fact = data[0]?.fact || 'Aucun fait trouvé.';

            const translatedFact = await translateToFrench(fact);

            const embed = new EmbedBuilder()
                .setColor(0x0000FF)
                .setTitle(lang.factTitle)
                .setDescription(translatedFact)
                .setTimestamp();

            await interaction.reply({ embeds: [embed] });
        } catch (error) {
            console.error('Erreur lors de la récupération ou la traduction du fait :', error);
            await interaction.reply(lang.factError);
        }
    },

    async executePrefix(message) {
        try {
            const res = await fetch('https://api.api-ninjas.com/v1/facts', {
                headers: { 'X-Api-Key': process.env.API_NINJAS_KEY }
            });

            const data = await res.json();
            const fact = data[0]?.fact || 'Aucun fait trouvé.';

            const translatedFact = await translateToFrench(fact);

            const embed = new EmbedBuilder()
                .setColor(0x0000FF)
                .setTitle(lang.factTitle)
                .setDescription(translatedFact)
                .setTimestamp();

            await message.channel.send({ embeds: [embed] });
        } catch (error) {
            console.error('Erreur lors de la récupération ou la traduction du fait :', error);
            await message.channel.send(lang.factError);
        }
    },
};
