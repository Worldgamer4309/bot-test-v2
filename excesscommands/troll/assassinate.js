const { EmbedBuilder } = require('discord.js');
const lang = require('../../events/loadLanguage');

module.exports = {
    name: 'assassinate',
    description: lang.assassinateDescription,
    usage: lang.assassinateUsage,
    execute(message, args) {
        if (!message.guild) {
            return message.reply('❌ Cette commande n’est disponible que sur un serveur.');
        }

        const user = message.mentions.users.first();

        if (!user) {
            return message.reply(lang.assassinateNoUserError);
        }

        const kills = [
            ` après une longue journée, s'affale sur le canapé avec ${user} et met The Big Bang Theory. Après une blague de Sheldon Cooper, ${user} rit à en mourir.`,
            `${message.author} a fait Alt+F4 sur ${user}.exe !`,
            `${message.author} a tenté de jouer de la flûte, ce qui a fait exploser la tête de ${user}.`,
            `${message.author} s'est explosé les tympans en écoutant de la musique trop fort, emportant accidentellement ${user} avec lui.`,            `${message.author} challenges ${user} to a fist fight to the death. ${user} wins.`,
            `${message.author} tranche la tête de ${user} avec un clavier.`,
            `${message.author} écrase ${user} avec un frigo.`,
            `${message.author} décapite ${user} avec une épée.`,
            `${message.author} tire trop fort sur les oreilles de ${user} et les arrache.`,
            `${message.author} noie ${user} dans un tonneau de bière.`,
            `${message.author} noie ${user} dans une baignoire de chocolat chaud. *C'était bon ?*`,
            `${message.author} éventre ${user} avec un couteau à beurre rouillé. Aïe !`,
            `${message.author} donne à ${user} des Oreo remplis de dentifrice, et apparemment ${user} était allergique au fluor. GGWP.`,
            `${message.author} tombe amoureux de ${user}, puis lui brise littéralement le cœur.`,
            `${message.author} lance une dinde congelée supersonique sur ${user}, le tuant instantanément.`,
            `${message.author} oublie de laisser la fenêtre ouverte et ${user} meurt de chaleur.`,
            `${message.author} a oublié de sécuriser le jardin de ${user} contre les zombies… On dirait qu'ils ont eu un festin cette nuit.`,
            `${message.author} fait regarder des animes à ${user}. ${user} n’a pas tenu.`,
            `${message.author} met ${user} dans une machine à congélation automatique avec du jus et règle la température à 100 Kelvin. Glace humaine obtenue.`,
            `${message.author} m'a engagé pour te tuer, mais je ne veux pas ! ${user}`,
            `${message.author} serre ${user} trop fort dans ses bras…`,
            `${message.author} écrase ${user} façon Hulk.`,
            `${message.author} tue ${user} en leur arrachant la peau du visage pour en faire un masque.`,
            `${message.author} tue ${user} après des heures de torture.`,
            `${message.author} tue ${user} avec un chandelier dans le salon.`,
            `${message.author} tue ${user} avec gentillesse.`,
            `${message.author} tue ${user} avec son propre pied.`,
            `${message.author} assassine ${user} à la hache.`,
            `${message.author} a appuyé sur supprimer. ${user} a été supprimé.`,
            `${message.author} pousse ${user} dans le vide spatial.`,
            `${message.author} écrase ${user} avec une PT Cruiser.`,
            `${message.author} tire une balle dans la tête de ${user}.`,
            `${message.author} tire un laser arc-en-ciel dans la bouche de ${user}, faisant exploser sa tête en arc-en-ciel. ${user} renaît en licorne. :unicorn:`,
            `${message.author} tire sur ${user} avec la Base Starkiller !`,
            `${message.author} met de l'eau de javel dans la limonade de ${user}.`,
            `${message.author} étrangle ${user}.`,
            `${message.author} attache ${user} à un missile nucléaire et l’envoie en Corée du Nord.`,
            `${message.author} lance le sort de mort sur ${user}... *Avada Kedavra !*`,
            `${message.author} arrache les lèvres de ${user} après un baiser.`,
            `${message.author} est si massif qu’il écrase la cage thoracique de ${user}.`,
            `${message.author} vise une grange, rate, et touche ${user} à la place.`,
            `${message.author} met Chair de Poule (le film de 2015) à la TV. ${user}, trouillard, meurt d'une crise cardiaque.`,
            `${message.author} était tellement swag que ${user} en est mort. #Swag`,
            `${message.author} was so swag that ${user} died due to it. #Swag`,
            `${message.author}, tu es sûr de vouloir tuer ${user} ? Ils m'ont l'air sympa.`,
            `${user} a cliqué sur une pub disant \`Les médecins détestent cette astuce pour mourir aujourd’hui !\``,
            `${user} trébuche et meurt en se levant pour écrire sa lettre de suicide.`,
            `${user} mange du beurre exotique. C'était si bon que ça l’a tué.`,
            `${user} mange une pomme en cire. Mort par intoxication à la cire.`,
            `${user} a pris trop de laxatifs et s’est noyé dans sa merde.`,
            `${user} se vide de son sang après avoir voulu passer à la TV sur \`Les moments les plus débiles de rednecks\`.`,
            `${user} meurt en se noyant dans une canette de Red Bull.`,
            `${user} meurt parce qu'il a mangé un chewing-gum collé sous une table.`,
            `${user} meurt en essayant de faire un TikTok dangereux.`,
            `${user} meurt après avoir confondu du savon avec du fromage.`,
            `${user} meurt parce qu’il a tenté de parler à un NPC... dans la vraie vie.`,
            `${user} meurt après avoir regardé une vidéo de 10 heures de Rick Astley.`,
            `${user} meurt en essayant de reproduire une cascade de Fast & Furious avec une trottinette.`,
            `${user} meurt en essayant d’attraper une pizza tombée.`,
            `${user} meurt car il a oublié de respirer.`,
            `${user} meurt après avoir insulté Shrek.`,
            `${user} meurt suite à une overdose de chocolat.`,
            `${user} meurt d’un excès de mèmes.`,
            `${user} meurt en criant "YOLO" depuis une falaise.`,
            `${user} meurt en essayant de battre le record du monde de sommeil.`,
            `${user} meurt écrasé par une montagne de linge sale.`,
            `${user} meurt d’ennui pendant un cours de philo.`,
            `${user} meurt après avoir ouvert 100 onglets Chrome sur un PC portable.`,
            `${user} meurt en essayant de cuire des pâtes sans eau.`,
            `${user} meurt après avoir dit "quoi" à quelqu’un qui a dit "feur".`,
            `${user} meurt après avoir ouvert une boîte de Pandore contenant... des impôts.`,
            `${user} meurt en essayant de manger une pizza hawaïenne entière.`,
            `${user} meurt d'un facepalm tellement fort qu’il s’est auto-assommé.`,
            `${user} meurt en regardant trop de vidéos de chatons. Le cœur n’a pas tenu.`,
            `${user} meurt en tentant de comprendre la TVA.`,
            `${user} meurt d’un fou rire... qui a mal tourné.`,
            `${user} meurt après avoir appuyé sur un bouton rouge marqué "NE PAS TOUCHER".`,
            `${user} meurt en tombant dans une imprimante 3D... en impression.`,
            `${user} meurt en tentant d’installer Windows XP sur son grille-pain.`,
            `${user} meurt parce que ${message.author} a éternué trop fort.`,
            `${user} meurt de honte après avoir envoyé un message à la mauvaise personne.`,
            `${user} meurt en essayant de cloner son chat.`,
            `${user} meurt après avoir chanté "Libérée, délivrée" trop fort.`,
            `${user} meurt en se battant contre une armée de pigeons.`,
        ];

        const randomKill = kills[Math.floor(Math.random() * kills.length)];

        const embed = new EmbedBuilder()
            .setTitle(lang.assassinateTitle)
            .setDescription(randomKill)
            .setColor('#FF0000')
            .setTimestamp();

        message.reply({ embeds: [embed] });
    },
};
