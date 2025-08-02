const { SlashCommandBuilder, EmbedBuilder } = require('@discordjs/builders');
const axios = require('axios');
const lang = require('../../events/loadLanguage');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('meme')
        .setDescription(lang.memeCommandDescription),

        // ✅ PROPRIÉTÉ AJOUTÉE
        // Mettez ceci à 'true' si la commande ou l'une de ses sous-commandes
        // ne doit fonctionner que sur un serveur.
        // Pour /bot, 'false' est correct car tout peut fonctionner en MP.
        guildOnly: false,

        // ✅ PROPRIÉTÉ AJOUTÉE
        // Votre handler 'interactionCreate' utilise les catégories, il est donc bon de la définir.
        category: 'bot',

    async execute(interaction) {
        const memeError = lang.memeError || 'Échec de la récupération d\'un mème. Veuillez réessayer plus tard !';
        const apiUrl = 'https://api.imgflip.com/get_memes';

        try {
            await interaction.deferReply(); // ⬅️ Diffère la réponse dès le début

            const response = await axios.get(apiUrl);

            if (response.data.success) {
                const memes = response.data.data.memes;
                const randomMeme = memes[Math.floor(Math.random() * memes.length)];

                const embed = new EmbedBuilder()
                    .setColor(0x0000FF)
                    .setTitle(randomMeme.name)
                    .setImage(randomMeme.url)
                    .setFooter({ text: 'Propulsé par imgflip' });

                await interaction.editReply({ embeds: [embed] }); // ⬅️ Utilise editReply ici
            } else {
                throw new Error('Échec de la récupération des memes depuis imgflip');
            }
        } catch (error) {
            console.error('Error fetching meme:', error);

            // ⚠️ Assure-toi de ne pas répondre deux fois
            if (interaction.deferred || interaction.replied) {
                await interaction.editReply({ content: memeError });
            } else {
                await interaction.reply({ content: memeError, ephemeral: true });
            }
        }
    },
    async executePrefix(message) {
        const memeError = lang.memeError || 'Échec de la récupération d’un mème. Veuillez réessayer plus tard !';
        const apiUrl = 'https://api.imgflip.com/get_memes';

        try {
            const response = await axios.get(apiUrl);
            
            if (response.data.success) {
                const memes = response.data.data.memes;
                const randomMeme = memes[Math.floor(Math.random() * memes.length)];

                const embed = new EmbedBuilder()
                    .setColor(0x0000FF)
                    .setTitle(randomMeme.name)
                    .setImage(randomMeme.url)
                    .setFooter({ text: 'Propulsé par imgflip' });

                await message.channel.send({ embeds: [embed] });
            } else {
                throw new Error('Échec de la récupération des memes depuis imgflip');
            }
        } catch (error) {
            console.error('Error fetching meme:', error);
            await message.channel.send({ content: memeError });
        }
    },
};