const { EmbedBuilder } = require('discord.js');

module.exports = {
    name: 'roast',
    description: 'Insulte un utilisateur avec une remarque cinglante aléatoire.',
    execute(message, args) {
        if (!message.guild) {
            return message.reply('❌ Cette commande n’est disponible que sur un serveur.');
        }

        const user = message.mentions.users.first();

        if (!user) {
            return message.reply('Merci de mentionner un utilisateur à insulter !');
        }

        const roasts = [
            "*Te met dans le four.*",
            "T'es vraiment trop bête.",
            "Désolé, j'entends pas à cause de ton niveau de chiantise.",
            "J’ai mieux à faire que de te parler.",
            "T'es aussi stupide que Cleverbot.",
            "Ton QI est plus bas que la fosse des Mariannes.",
            "Même les mouches évitent ton odeur.",
            "Dégage, s’il te plaît.",
            "Je te lancerais bien un sale regard, mais t’en as déjà un.",
            "On dirait que ton visage a pris feu et que quelqu’un a essayé de l’éteindre avec un marteau.",
            "Ton arbre généalogique doit être un cactus, tout le monde dessus est un piquant.",
            "Un jour tu iras loin, et j’espère que t’y resteras.",
            "Le zoo appelle, ils veulent savoir comment t’as quitté ta cage.",
            "Je voulais un duel d'esprit, mais t'es désarmé.",
            "T'es la preuve que l'évolution peut aller à l'envers.",
            "Le cerveau c’est pas tout, t’as rien du tout en fait.",
            "J’ai pas compris, je parle pas le débile.",
            "Pourquoi c’est ok que tu sois débile, mais pas que je le dise ?",
            "On descend tous du singe, mais t’as clairement raté une branche.",
            "Même les singes vont dans l’espace, t’as raté ta chance.",
            "Normalement c’est le cerveau avant les muscles, toi t’as aucun des deux.",
            "T’as l’air d’un singe et l’odeur qui va avec.",
            "Même chez les idiots, t’es en bas du classement.",
            "T’échoues même en ne faisant rien.",
            "Si on votait pour le moins susceptible de réussir, t’aurais la médaille d’or.",
            "Je suis entouré d’idiots… Ah non, c’est juste toi.",
            "Je veux rentrer chez moi. Non, juste m’éloigner de ton odeur.",
            "À chaque fois que tu me touches, je dois laver mes fringues 9 fois pour retrouver une odeur normale.",
            "Si j’avais un euro pour chaque neurone que t’as pas, j’en aurais un seul.",
            "Même si je voulais t’aider à réussir, t’es juste incapable.",
            "Ta ligne de cheveux ressemble à un graphique, sauf que les forces se repoussent.",
            "Tu veux une bonne blague ? Toi !",
            "T'as deux hémisphères cérébraux : à gauche y’a rien de droit, à droite y’a rien du tout.",
            "Ton cul est jaloux de la merde qui sort de ta bouche ?",
            "Je fais pas de duel intellectuel avec les désarmés.",
            "Deux erreurs ne font pas un bon choix. Regarde tes parents.",
            "Ton certificat de naissance est une lettre d’excuse de l’usine de capotes.",
            "T’as l’air sensé. C’est que j’ai encore oublié mes médocs.",
            "T’as dû naître sur l’autoroute, là où les accidents arrivent.",
            "T’es tellement moche que ta mère a pris une amende pour dépôt sauvage en te déposant à l’école.",
            "Si le rire est le meilleur des remèdes, ton visage guérit le monde.",
            "J’aimerais voir les choses de ton point de vue, mais j’arrive pas à me mettre la tête aussi loin dans le cul.",
            "La seule manière pour toi d’avoir du sexe, c’est de grimper dans une poule et d’attendre.",
            "Je suis jaloux de tous ceux qui ne te connaissent pas.",
            "Si j'avais ta tête, je poursuivrais mes parents.",
            "Le problème avec ton visage ? C’est que je peux le voir.",
            "T’aimes la nature ? Malgré ce qu’elle t’a fait ?",
            "Tu parles quelle langue ? On dirait du foutage de gueule.",
            "T’as de la chance que la stupidité soit pas un crime.",
            "Une pensée t’a traversé l’esprit ? Sacré voyage en solitaire.",
            "Ton QI est à température ambiante… en Antarctique.",
            "Tu veux connaître les erreurs ? Demande à tes parents.",
            "Je te demanderais ton âge, mais je sais que tu peux pas compter aussi haut.",
            "Tu veux savoir d’où viennent mes insultes ? J’utilise l’intelligence, un truc que t’as pas.",
            "Je voulais te faire une sale tête, mais t’en as déjà une.",
            "Je sais pas c’est quoi ton problème, mais ça a l’air difficile à prononcer.",
            "Les cerveaux c’est pas tout. Dans ton cas, c’est rien.",
            "En tant qu’observateur, que penses-tu de l’espèce humaine ?",
            "On dirait une photo 'avant' d’un relooking.",
            "Ah, pardon, j’essayais d’imaginer que t’avais une personnalité.",
            "Tu es la raison pour laquelle le patrimoine génétique a besoin d’un maître nageur.",
            "On sait toujours quand tu mens : tes lèvres bougent.",
            "J’adore faire du shopping, mais j’achète pas tes conneries.",
            "L’enfer est tapissé de tes selfies supprimés.",
            "Tu prouves que le fumier peut marcher.",
            "Tu sais que le maquillage corrigera pas ta stupidité ?",
            "T'appeler idiot, ce serait insulter les idiots.",
            "T'as une tête parfaite… pour la radio.",
            "C’est mignon quand tu parles de trucs que tu comprends pas.",
            "Si je voulais entendre un trou du cul, je péterais.",
            "Quelle différence entre toi et un œuf ? L’œuf, au moins, il se fait couver.",
            "On dirait qu’un caillou a explosé en sable, roulé dans un joint, fumé avec un inhalateur pour asthmatiques.",
            "Tes conseils valent autant qu’un bunker en papier mâché.",
            "Triste que ton thème musical ait probablement une signature 0/0.",
            "T’es tellement gros que même la galaxie paraît minuscule à côté."
        ];

        const roast = roasts[Math.floor(Math.random() * roasts.length)];

        const embed = new EmbedBuilder()
            .setTitle('😓 Roast')
            .setDescription(`${user}, ${roast}`)
            .setColor('#0099ff')
            .setTimestamp();

        message.reply({ embeds: [embed] });
    },
};
