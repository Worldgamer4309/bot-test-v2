const { SlashCommandBuilder, EmbedBuilder } = require('@discordjs/builders');
const giveMeAJoke = require('give-me-a-joke');
const lang = require('../../events/loadLanguage');

// Wrapper personnalisé pour rendre la fonction async
function getRandomDadJokeAsync() {
    return new Promise((resolve, reject) => {
        giveMeAJoke.getRandomDadJoke((joke) => {
            if (joke) {
                resolve(joke);
            } else {
                reject(new Error("Aucune blague reçue"));
            }
        });
    });
}

module.exports = {
    data: new SlashCommandBuilder()
        .setName('joke')
        .setDescription(lang.jokeCommandDescription),

        // ✅ PROPRIÉTÉ AJOUTÉE
        // Mettez ceci à 'true' si la commande ou l'une de ses sous-commandes
        // ne doit fonctionner que sur un serveur.
        // Pour /bot, 'false' est correct car tout peut fonctionner en MP.
        guildOnly: false,

        // ✅ PROPRIÉTÉ AJOUTÉE
        // Votre handler 'interactionCreate' utilise les catégories, il est donc bon de la définir.
        category: 'bot',

    async execute(interaction) {
        const { jokeEmbedTitle, jokeError } = lang;

        try {
            await interaction.deferReply();

            let joke = await getRandomDadJokeAsync();

            // Filtrage optionnel
            if (joke.toLowerCase().includes("dead") || joke.toLowerCase().includes("kill")) {
                joke = "Oups ! Cette blague n'était pas très drôle. Essayons une autre fois.";
            }

            const embed = new EmbedBuilder()
                .setColor(0xffcc00)
                .setTitle(jokeEmbedTitle)
                .setDescription(joke);

            await interaction.editReply({ embeds: [embed] });

        } catch (error) {
            console.error('Erreur réelle lors de /joke :', error);

            const replyPayload = { content: jokeError, ephemeral: true };
            if (interaction.deferred || interaction.replied) {
                await interaction.editReply(replyPayload);
            } else {
                await interaction.reply(replyPayload);
            }
        }
    },
};
