const { SlashCommandBuilder } = require('@discordjs/builders');
const { EmbedBuilder } = require('discord.js');

const scrambleWord = word => {
    const letters = word.split('');
    for (let i = letters.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [letters[i], letters[j]] = [letters[j], letters[i]];
    }
    return letters.join('');
};

const words = [
    'pomme', 'banane', 'cerise', 'datte', 'sureau', 'figue', 'raisin', 'miellat', 'kiwi', 'citron',
    'mangue', 'nectarine', 'orange', 'papaye', 'coing', 'framboise', 'fraise', 'mandarine', 'ugli', 'vigne',
    'pastèque', 'xigua', 'igname', 'courgette', 'avocat', 'myrtille', 'cantaloup', 'fruit du dragon', 'pamplemousse', 'airelle',
    'jacquier', 'kiwano', 'citron vert', 'melon', 'nectar', 'olive', 'poire', 'prune', 'grenade', 'rhubarbe',
    'carambole', 'tomate', 'abricot', 'mûre', 'noix de coco', 'concombre', 'groseille', 'poire', 'kaki', 'ananas',
    'grenade', 'coing', 'framboise', 'fraise', 'tamarin', 'banane', 'kiwi', 'figue', 'dattes', 'pamplemousse',
    'raisins', 'citron', 'citron vert', 'melon', 'mangue', 'nectarine', 'pêche', 'prune', 'papaye', 'fruit de la passion',
    'pêche', 'poire', 'ananas', 'prune', 'grenade', 'mandarine', 'pastèque', 'courgette', 'aubergine', 'oignon',
    'tomate', 'concombre', 'poivron', 'brocoli', 'carotte', 'chou-fleur', 'céleri', 'maïs', 'épinard', 'ail',
    'gingembre', 'chou kale', 'laitue', 'champignon', 'citrouille', 'radis', 'courge', 'patate douce', 'navet', 'betterave',
    'artichaut', 'asperge', 'haricot', 'chou de Bruxelles', 'chou', 'bette', 'piment', 'pissenlit', 'edamame', 'jalapeño',
    'poireau', 'olives', 'persil', 'petit pois', 'pomme de terre', 'rhubarbe', 'échalote', 'pois mange-tout', 'germe', 'bette à carde',
    'taro', 'tomatille', 'cresson', 'achillée', 'courgette', 'igname', 'jicama', 'daïkon', 'chayotte', 'yaourt',
    'cheddar', 'mozzarella', 'parmesan', 'brie', 'camembert', 'feta', 'gouda', 'ricotta', 'bleu', 'chèvre',
    'cottage', 'crème', 'gruyère', 'provolone', 'suisse', 'havarti', 'américain', 'colby', 'jack', 'queso'
];

module.exports = {
    data: new SlashCommandBuilder()
        .setName('wordscramble')
        .setDescription('Lance un jeu d’anagramme avec un mot mélangé.'),
        
        // ✅ PROPRIÉTÉ AJOUTÉE
        // Mettez ceci à 'true' si la commande ou l'une de ses sous-commandes
        // ne doit fonctionner que sur un serveur.
        // Pour /bot, 'false' est correct car tout peut fonctionner en MP.
        guildOnly: false,

        // ✅ PROPRIÉTÉ AJOUTÉE
        // Votre handler 'interactionCreate' utilise les catégories, il est donc bon de la définir.
        category: 'bot',
        
    async execute(interaction) {
        const word = words[Math.floor(Math.random() * words.length)];
        const scrambledWord = scrambleWord(word);
        const scrambleEmbed = new EmbedBuilder()
            .setColor('#0099ff')
            .setTitle('Scramble de Mot !')
            .setDescription(`Reconstitue le mot : **${scrambledWord}**`)
            .setFooter({ text: 'Tape ta réponse ci-dessous.' });

        await interaction.reply({ embeds: [scrambleEmbed] });

        const filter = response => {
            return response.author.id === interaction.user.id;
        };
        try {
            const collected = await interaction.channel.awaitMessages({ filter, max: 1, time: 30000, errors: ['time'] });
            const userAnswer = collected.first().content;

            if (userAnswer.toLowerCase() === word.toLowerCase()) {
                await interaction.followUp('✅ Correct ! 🎉');;
            } else {
                await interaction.followUp(`❌ Faux ! Le mot correct était : ${word}`);
            }
        } catch (error) {
            await interaction.followUp('⏰ Trop tard ! Tu as mis trop de temps à répondre.');
        }
    },
};