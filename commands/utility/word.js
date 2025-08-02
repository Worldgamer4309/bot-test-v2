const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const axios = require('axios');
const cmdIcons = require('../../UI/icons/commandicons');
const apiKey = 'AIzaSyBuif-wNw_Eov5TESRW15qEsn3buSdrxqc';

async function translateText(text, targetLanguage) {
    const url = `https://translation.googleapis.com/language/translate/v2?key=${apiKey}`;

    const requestBody = {
        q: text,
        target: targetLanguage,
    };

    try {
        const response = await axios.post(url, requestBody, {
            headers: { 'Content-Type': 'application/json' }
        });

        if (response.status !== 200) throw new Error('Échec de la récupération de la traduction');

        return response.data.data.translations[0].translatedText;
    } catch (error) {
        console.error('Error translating text:', error);
        return 'Une erreur est survenue pendant la traduction.';
    }
}

module.exports = {
    data: new SlashCommandBuilder()
        .setName('word')
        .setDescription('Obtenir la définition, la signification ou une traduction d’un mot.')
        .addSubcommand(subcommand =>
            subcommand
                .setName('define')
                .setDescription('Obtenir la définition d’un mot.')
                .addStringOption(option =>
                    option.setName('word')
                        .setDescription('Le mot à définir.')
                        .setRequired(true)))
        .addSubcommand(subcommand =>
            subcommand
                .setName('dictionary')
                .setDescription('Consulter un mot dans le dictionnaire.')
                .addStringOption(option =>
                    option.setName('word')
                        .setDescription('Le mot à rechercher.')
                        .setRequired(true)))
        .addSubcommand(subcommand =>
            subcommand
                .setName('translate')
                .setDescription('Traduire du texte dans une autre langue.')
                .addStringOption(option =>
                    option.setName('text')
                        .setDescription('Texte à traduire.')
                        .setRequired(true))
                .addStringOption(option =>
                    option.setName('language')
                        .setDescription('Langue cible (ex: fr, en, de).')
                        .setRequired(true))),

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
            const subcommand = interaction.options.getSubcommand();

            if (subcommand === 'define') {
                const word = interaction.options.getString('word');
                console.log('[define] Mot à définir:', word);

                try {
                    await interaction.deferReply();

                    const response = await axios.get(`https://api.dictionaryapi.dev/api/v2/entries/en/${word}`);
                    const data = response.data[0];

                    if (!data) {
                        return interaction.editReply(`❌ Aucune définition trouvée pour **${word}**.`);
                    }

                    const phonetic = data.phonetic || 'N/A';
                    const meanings = data.meanings.map(meaning => ({
                        partOfSpeech: meaning.partOfSpeech,
                        definitions: meaning.definitions.slice(0, 2).map(def => ({
                            definition: def.definition,
                            example: def.example || 'Aucun exemple disponible.',
                        })),
                    }));

                    const embed = new EmbedBuilder()
                        .setColor('#0099ff')
                        .setTitle(`Définition de ${word}`)
                        .setDescription(`**Phonétique :** ${phonetic}`)
                        .setTimestamp();

                    meanings.forEach(meaning => {
                        embed.addFields({
                            name: `Partie du discours : ${meaning.partOfSpeech}`,
                            value: meaning.definitions.map(def => `**Définition :** ${def.definition}\n**Exemple :** ${def.example}`).join('\n\n'),
                        });
                    });

                    await interaction.editReply({ embeds: [embed] });
                } catch (error) {
                    console.error('[define] Erreur:', error);
                    await interaction.editReply(`❌ Erreur lors de la récupération de la définition pour **${word}**.`);
                }

            } else if (subcommand === 'dictionary') {
                const word = interaction.options.getString('word');
                console.log('[dictionary] Mot recherché:', word);

                try {
                    await interaction.deferReply();

                    const response = await axios.get(`https://api.dictionaryapi.dev/api/v2/entries/en/${word}`);
                    const data = response.data[0];

                    if (!data) {
                        return interaction.editReply(`❌ Aucune entrée trouvée dans le dictionnaire pour **${word}**.`);
                    }

                    const embed = new EmbedBuilder()
                        .setColor('#4caf50')
                        .setTitle(`Définition du dictionnaire : ${word}`)
                        .setDescription(`**Définition :** ${data.meanings[0].definitions[0].definition}\n\n**Exemple :** ${data.meanings[0].definitions[0].example || 'Aucun exemple disponible'}\n\n**Synonymes :** ${data.meanings[0].definitions[0].synonyms ? data.meanings[0].definitions[0].synonyms.join(', ') : 'Aucun synonyme disponible'}`)
                        .setTimestamp();

                    await interaction.editReply({ embeds: [embed] });
                } catch (error) {
                    console.error('[dictionary] Erreur:', error);
                    await interaction.editReply(`❌ Erreur lors de la récupération de l’entrée du dictionnaire pour **${word}**.`);
                }

            } else if (subcommand === 'translate') {
                const textToTranslate = interaction.options.getString('text');
                const targetLanguage = interaction.options.getString('language');
                console.log('[translate] Texte:', textToTranslate, 'Langue cible:', targetLanguage);

                try {
                    await interaction.deferReply(); // <-- toujours au début du try

                    const translatedText = await translateText(textToTranslate, targetLanguage);

                    const embed = new EmbedBuilder()
                        .setColor('#0099ff')
                        .setTitle('Résultat de la traduction')
                        .setDescription(`**Original :** ${textToTranslate}\n**Traduit (${targetLanguage}) :** ${translatedText}`)
                        .setTimestamp();

                    await interaction.editReply({ embeds: [embed] });

                } catch (error) {
                    console.error('[translate] Erreur:', error);

                    // Ici, il faut vérifier si on a déjà fait deferReply()
                    // Puisqu'on est dans catch, probablement oui, donc on fait editReply
                    try {
                        await interaction.editReply(`❌ Erreur lors de la traduction du texte.`);
                    } catch {
                        // Si editReply échoue (ex: interaction expirée), on essaie followUp
                        await interaction.followUp(`❌ Erreur lors de la traduction du texte.`);
                    }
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
                .setDescription('- Cette commande ne peut être utilisée que via une commande slash !\n- Veuillez utiliser `/word`')
                .setTimestamp();

            await interaction.reply({ embeds: [embed] });
        }
    },
};
