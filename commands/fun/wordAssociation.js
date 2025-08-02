const { SlashCommandBuilder, EmbedBuilder, ChannelType, PermissionsBitField } = require('discord.js');
const cmdIcons = require('../../UI/icons/commandicons');
const lang = require('../../events/loadLanguage');
const wordHints = {
    '!pomme': 'Un fruit courant, rouge ou vert.',
    '!banane': 'Un fruit long et jaune.',
    '!chat': 'Un petit félin domestiqué.',
    '!chien': 'Un fidèle compagnon à quatre pattes.',
    '!poisson': 'Une créature qui vit dans l’eau.',
    '!chapeau': 'Un accessoire porté sur la tête.',
    '!glace': 'De l’eau congelée.',
    '!jus': 'Une boisson faite à partir de fruits.',
    '!cerf-volant': 'Un objet volant avec une queue, souvent utilisé pour le plaisir.',
    '!lampe': 'Un appareil qui émet de la lumière.',
    '!souris': 'Un petit rongeur ou un périphérique d’ordinateur.',
    '!noix': 'Un fruit ou une graine à coque dure.',
    '!orange': 'Un agrume rond de couleur orange.',
    '!stylo': 'Un outil pour écrire.',
    '!reine': 'Une monarque de sexe féminin.',
    '!rose': 'Un type de fleur avec des épines.',
    '!soleil': 'L’étoile au centre de notre système solaire.',
    '!arbre': 'Une plante vivace à tige allongée.',
    '!parapluie': 'Un objet utilisé pour se protéger de la pluie.',
    '!fourgon': 'Un type de véhicule.',
    '!eau': 'Un liquide clair et incolore essentiel à la vie.',
    '!radio': 'Une technique d’imagerie pour voir l’intérieur du corps.',
    '!fil': 'Une longueur continue de fibres entrelacées.',
    '!zoo': 'Un endroit où les animaux sont gardés pour le public.',
    '!fourmi': 'Un petit insecte.',
    '!balle': 'Un objet sphérique utilisé dans les jeux.',
    '!voiture': 'Un véhicule motorisé à quatre roues.',
    '!porte': 'Un panneau pivotant ou coulissant.',
    '!œuf': 'Un objet ovale pondu par les oiseaux ou les reptiles.',
    '!ventilateur': 'Un appareil utilisé pour le rafraîchissement.',
    '!chèvre': 'Un animal ruminant domestiqué.',
    '!colline': 'Une petite élévation du terrain.',
    '!igloo': 'Un abri en forme de dôme fait de blocs de glace.',
    '!gelée': 'Un aliment sucré et gélatineux.',
    '!clé': 'Un objet utilisé pour ouvrir une serrure.',
    '!feuille': 'Une partie plate et verte d’une plante.',
    '!lune': 'Le satellite naturel de la Terre.',
    '!nez': 'La partie du visage pour respirer et sentir.',
    '!hibou': 'Un oiseau de proie nocturne.',
    '!cochon': 'Un animal domestique intelligent.',
    '!pluie': 'Des gouttelettes d’eau tombant du ciel.',
    '!étoile': 'Un corps céleste lumineux.',
    '!tigre': 'Un grand félin sauvage rayé.',
    '!unité': 'Une seule chose ou personne.',
    '!vase': 'Un récipient pour les fleurs.',
    '!vent': 'De l’air en mouvement.',
    '!boîte': 'Un contenant avec des côtés plats et un couvercle.',
    '!nuage': 'Une masse visible de vapeur d’eau.',
    '!canard': 'Un oiseau aquatique au bec plat.',
    '!oreille': 'L’organe utilisé pour entendre.',
    '!cadeau': 'Quelque chose donné sans attendre de retour.',
    '!cheveux': 'Des brins poussant sur la peau.',
    '!encre': 'Un fluide coloré pour écrire ou imprimer.',
    '!veste': 'Un vêtement porté sur le haut du corps.',
    '!koala': 'Un marsupial originaire d’Australie.',
    '!tasse': 'Un récipient à anse pour boire.',
    '!cahier': 'Un livre de pages pour écrire.',
    '!peinture': 'Une substance colorée utilisée en décoration.',
    '!chaussette': 'Un vêtement porté au pied.',
    '!train': 'Une suite de véhicules reliés sur des rails.',
    '!dessous': 'Situé sous quelque chose.',
    '!aspirateur': 'Un appareil pour nettoyer les sols.',
    '!loup': 'Un carnivore sauvage.',
    '!xylophone': 'Un instrument de musique en lames de bois.',
    '!bâiller': 'Ouvrir la bouche involontairement par fatigue.',
    '!zèbre': 'Un animal africain rayé.',
    '!plage': 'Une bande de sable au bord de la mer.',
    '!gâteau': 'Un dessert sucré cuit au four.',
    '!éléphant': 'Un grand mammifère à trompe.',
    '!drapeau': 'Un tissu utilisé comme symbole.',
    '!raisin': 'Un petit fruit rond, souvent violet ou vert.',
    '!maison': 'Un bâtiment pour y vivre.',
    '!confiture': 'Une pâte sucrée faite de fruits.',
    '!citron': 'Un agrume jaune et acide.',
    '!pieuvre': 'Un animal marin à huit bras.',
    '!manchot': 'Un oiseau qui ne vole pas vivant dans le sud.',
    '!couette': 'Une couverture chaude et épaisse.',
    '!arcenciel': 'Un arc de couleurs dans le ciel.',
    '!sable': 'Des grains trouvés sur les plages.',
    '!nounours': 'Un ours en peluche doux.',
    '!licorne': 'Un animal mythique avec une corne.',
    '!violet': 'Une couleur entre le bleu et le mauve.',
    '!baleine': 'Un grand mammifère marin.',
    '!jaune': 'Une couleur vive entre le vert et l’orange.',
    '!avion': 'Un véhicule volant à moteur.',
    '!livre': 'Un ensemble de pages écrites ou imprimées.',
    '!biscuit': 'Un petit gâteau sucré.',
    '!tambour': 'Un instrument de musique à percussion.',
    '!aubergine': 'Un fruit violet brillant.',
    '!miel': 'Une substance sucrée faite par les abeilles.',
    '!kiwi': 'Un petit fruit brun à chair verte.',
    '!sucette': 'Un bonbon sur un bâton.',
    '!mangue': 'Un fruit tropical sucré.',
    '!ninja': 'Un combattant discret de tradition japonaise.',
    '!piano': 'Un grand instrument avec des touches noires et blanches.',
    '!coincoin': 'Le cri du canard.',
    '!fusée': 'Un véhicule conçu pour l’espace.',
    '!balançoire': 'Un siège suspendu qui oscille.',
    '!taco': 'Un plat mexicain dans une tortilla.',
    '!volcan': 'Une ouverture terrestre pour la lave.',
    '!pastèque': 'Un fruit à chair rouge et peau verte.',
    '!yaourt': 'Un produit laitier fermenté.',
    '!bonbon': 'Une sucrerie.',
    '!dinosaure': 'Un ancien reptile préhistorique.',
    '!grenouille': 'Un amphibien aux longues pattes.',
    '!girafe': 'Un animal africain au long cou.',
    '!colibri': 'Un petit oiseau qui vole sur place.',
    '!glacecreme': 'Un dessert glacé et crémeux.',
    '!jungle': 'Une forêt tropicale dense.',
    '!kangourou': 'Un marsupial d’Australie.',
    '!limonade': 'Une boisson à base de citron.',
    '!singe': 'Un primate joueur.',
    '!serviette': 'Un tissu ou papier pour s’essuyer.',
    '!pêche': 'Un fruit juteux à peau duveteuse.',
    '!robot': 'Un appareil mécanique autonome.',
    '!tournesol': 'Une plante haute à grande fleur jaune.',
    '!légume': 'Une plante comestible.',
    '!sifflet': 'Un objet qui produit un son aigu.',
    '!art': 'Une œuvre qui exprime des idées ou émotions.',
    '!pain': 'Un aliment de base fait de farine.',
    '!bougie': 'Un bâton de cire qui éclaire.',
    '!poupée': 'Un jouet représentant un humain.',
    '!enveloppe': 'Un contenant plat pour une lettre.',
    '!plume': 'Une structure légère qui recouvre les oiseaux.',
    '!guitare': 'Un instrument de musique à cordes.',
    '!muffin': 'Un petit gâteau sucré.',
    '!chaussettes': 'Des vêtements pour les pieds.',
    '!fenêtre': 'Une ouverture dans un mur pour la lumière.'
    
};

let chances = 3; 

module.exports = {
    data: new SlashCommandBuilder()
        .setName('wordassociation')
        .setDescription(lang.wordAssociationDescription), // Use localized description

        // ✅ PROPRIÉTÉ AJOUTÉE
        // Mettez ceci à 'true' si la commande ou l'une de ses sous-commandes
        // ne doit fonctionner que sur un serveur.
        // Pour /bot, 'false' est correct car tout peut fonctionner en MP.
        guildOnly: true,

        // ✅ PROPRIÉTÉ AJOUTÉE
        // Votre handler 'interactionCreate' utilise les catégories, il est donc bon de la définir.
        category: 'bot',

    async execute(interaction) {
        const gameState = { currentWord: getRandomWord() };           

        if (!interaction.guild) {
            return interaction.reply({ content: lang.serverOnlyMessage, ephemeral: true });
        }

        const commandUser = interaction.user;

        const botMember = await interaction.guild.members.fetch(interaction.client.user.id);
        if (!botMember) {
            return interaction.reply({ content: lang.fetchBotMemberError, ephemeral: true });
        }

        const requiredPermissions = [
            PermissionsBitField.Flags.ViewChannel,
            PermissionsBitField.Flags.SendMessages,
            PermissionsBitField.Flags.ManageChannels,
        ];

        const botPermissions = botMember.permissionsIn(interaction.channel);
        const missingPermissions = requiredPermissions.filter(permission => !botPermissions.has(permission));

        if (missingPermissions.length > 0) {
            const permissionNames = missingPermissions.map(permission => {
                switch (permission) {
                    case PermissionsBitField.Flags.ViewChannel:
                        return lang.viewChannelsPermission;
                    case PermissionsBitField.Flags.SendMessages:
                        return lang.sendMessagesPermission;
                    case PermissionsBitField.Flags.ManageChannels:
                        return lang.manageChannelsPermission;
                    default:
                        return lang.unknownPermission;
                }
            }).join(', ');

            return interaction.reply({ content: `${lang.missingPermissionsMessage} ${permissionNames}. ${lang.adjustPermissions}`, ephemeral: true });
        }

        const existingChannel = interaction.guild.channels.cache.find(channel => channel.name === `word-association-${commandUser.username.toLowerCase()}`);
        if (existingChannel) {
            return interaction.reply({ content: `${lang.existingGameMessage} ${existingChannel}. ${lang.finishCurrentGame}`, ephemeral: true });
        }

        let tempChannel;
        try {
            tempChannel = await interaction.guild.channels.create({
                name: `word-association-${commandUser.username.toLowerCase()}`,
                type: ChannelType.GuildText,
                permissionOverwrites: [
                    {
                        id: interaction.guild.roles.everyone,
                        allow: [PermissionsBitField.Flags.ViewChannel, PermissionsBitField.Flags.SendMessages],
                    },
                    {
                        id: commandUser.id,
                        allow: [PermissionsBitField.Flags.SendMessages],
                    },
                ],
            });
        } catch (error) {
            if (!interaction.replied) {
                await interaction.reply({ content: lang.channelCreationError, ephemeral: true });
            }
            return;
        }

        await tempChannel.send(`${commandUser} ${lang.gameStartMessage} \n ${lang.hintMessage} **${wordHints[gameState.currentWord]}**`);
        
        try {
            await commandUser.send(`${lang.wordIsMessage} **${gameState.currentWord}** ${lang.keepSecret}`);
        } catch (error) {
            if (!interaction.replied) {
                await interaction.reply({ content: lang.dmSendError, ephemeral: true });
            }
            await tempChannel.delete().catch(console.error);
            return;
        }

        if (!interaction.replied) {
            await interaction.reply({ content: `${lang.gameStartedMessage} ${tempChannel}. ${lang.goodLuck}`, ephemeral: true });
        }

        const filter = message => message.channel.id === tempChannel.id;
        const collector = tempChannel.createMessageCollector({ filter, time: 300000 }); // 5 minutes

        collector.on('collect', async message => {
            const userWord = message.content.trim().toLowerCase().replace(/\s+/g, '');
            const userId = message.author.id;

            // Empêche le créateur du jeu d’utiliser les mots avec "!"
            if (userId === commandUser.id && userWord.startsWith('!')) {
                await message.delete().catch(console.error);
                await message.author.send(lang.noCommandsMessage).catch(console.error);
                return;
            }

            // Si un joueur répond avec un mot commençant par "!"
            if (userWord.startsWith('!')) {
                if (userWord === gameState.currentWord.toLowerCase()) {
                    gameState.currentWord = getRandomWord();
                    await tempChannel.send(`${lang.goodChoiceMessage} ${message.author}! ${lang.wordUpdatedMessage}\n${lang.hintMessage}: ${wordHints[gameState.currentWord]}`);
                    try {
                        await commandUser.send(`${lang.newWordMessage} **${gameState.currentWord}**`);
                    } catch (error) {
                        // Erreur de DM ignorée
                    }
                } else {
                    await tempChannel.send(`${message.author}, "${userWord}" ${lang.notRelatedMessage}`);
                }
            }
        });

        collector.on('end', collected => {
            if (collected.size === 0) {
                commandUser.send(lang.noResponseMessage);
            } else {
                tempChannel.send(lang.gameEndMessage);
            }
            tempChannel.delete().catch(console.error);
        });

    }
};

function getRandomWord() {
    const words = Object.keys(wordHints);
    return words[Math.floor(Math.random() * words.length)];
}

function isRelated(word1, word2) {
    return word1.length === word2.length; 
}