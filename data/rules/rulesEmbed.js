const { EmbedBuilder } = require("discord.js");
const { rulesBanner } = require("../../UI/banners/SetupBanners");

const introEmbed = new EmbedBuilder()
    .setColor("DarkGreen")
    .setTitle("📜 Règlement du serveur")
    .setDescription("Merci de lire attentivement les règles ci-dessous pour une bonne entente sur le serveur.")
    .setImage(rulesBanner);

const ruleEmbeds = {
    spam: new EmbedBuilder()
        .setColor("Red")
        .setTitle("🚫 Règles anti-spam")
        .setDescription(
            "**1️⃣ Pas de messages excessifs :** Évite d'envoyer trop de messages en peu de temps.\n" +
            "**2️⃣ Pas de spam d'émojis :** Ne flood pas le chat avec des émojis ou des stickers.\n" +
            "**3️⃣ Pas de spam de réactions :** Ajouter ou retirer des réactions de manière répétée est perturbant.\n" +
            "**4️⃣ Pas de copié-collé :** Les blocs de texte longs et répétitifs ne sont pas autorisés.\n" +
            "**5️⃣ Pas de spam d'auto-promotion :** La promotion excessive de ton contenu est interdite."
        ),

    nsfw: new EmbedBuilder()
        .setColor("DarkPurple")
        .setTitle("🔞 Règles NSFW")
        .setDescription(
            "**1️⃣ Contenu NSFW interdit :** Cela inclut les images, textes ou liens.\n" +
            "**2️⃣ Pas de blagues ou discussions inappropriées :** Restez correct.\n" +
            "**3️⃣ Pas de harcèlement sexuel :** Les commentaires explicites ou suggestifs sont interdits.\n" +
            "**4️⃣ Pas de jeux de rôle adultes :** Ce serveur n'est pas un espace 18+."
        ),

    discord_terms: new EmbedBuilder()
        .setColor("Blue")
        .setTitle("📜 Conditions d'utilisation de Discord")
        .setDescription(
            "**1️⃣ Respectez les [Conditions d'Utilisation](https://discord.com/terms) de Discord**.\n" +
            "**2️⃣ Respectez les [Directives Communautaires](https://discord.com/guidelines) de Discord**.\n" +
            "**3️⃣ N'utilisez pas de bots, hacks ou exploits non autorisés.**\n" +
            "**4️⃣ Ne vous engagez pas dans des fraudes, arnaques ou phishing.**"
        ),

    harassment: new EmbedBuilder()
        .setColor("Orange")
        .setTitle("🚷 Règles contre le harcèlement")
        .setDescription(
            "**1️⃣ Pas d'attaques personnelles :** Ne pas insulter ou cibler les autres.\n" +
            "**2️⃣ Pas de discours haineux :** Racisme, sexisme, homophobie ou toute forme de discrimination est strictement interdit.\n" +
            "**3️⃣ Pas de menaces ou doxxing :** Menacer ou partager des informations privées est puni d'exclusion.\n" +
            "**4️⃣ Pas de trolling excessif :** Les blagues légères sont acceptables, mais ne soyez pas perturbateurs."
        ),

    links: new EmbedBuilder()
        .setColor("Yellow")
        .setTitle("🔗 Règles sur les liens")
        .setDescription(
            "**1️⃣ Pas de publication de liens nuisibles :** Les liens vers des malwares, arnaques ou contenus NSFW sont interdits.\n" +
            "**2️⃣ Pas d'auto-promotion hors des salons dédiés :** La publicité ne doit être faite que là où c’est autorisé.\n" +
            "**3️⃣ Pas de collecteurs d’IP, traqueurs ou liens raccourcis :** Partagez uniquement des URL sûres et vérifiables."
        ),

    images: new EmbedBuilder()
        .setColor("#FF00FF")
        .setTitle("🖼️ Règles sur les images")
        .setDescription(
            "**1️⃣ Pas d’images NSFW ou explicites :** Cet espace est sécurisé.\n" +
            "**2️⃣ Pas de violence graphique ou gore :** Veuillez garder le contenu approprié.\n" +
            "**3️⃣ Pas de spam de mèmes :** Limitez les publications de mèmes.\n" +
            "**4️⃣ Pas d’images offensantes ou discriminatoires.**"
        ),

    hacking: new EmbedBuilder()
        .setColor("#FF0000")
        .setTitle("🛑 Règles sur le hacking")
        .setDescription(
            "**1️⃣ Pas de hacking, triche ou exploitation :** N’essayez pas de pirater des bots, serveurs ou utilisateurs.\n" +
            "**2️⃣ Pas de partage d’exploits ou scripts :** Les logiciels non autorisés sont interdits.\n" +
            "**3️⃣ Pas d’ingénierie sociale ou phishing :** Ne trompez pas les utilisateurs pour obtenir des informations sensibles.\n" +
            "**4️⃣ Pas d’utilisation de comptes alternatifs pour contourner les bans ou restrictions.**"
        ),

    mic_spam: new EmbedBuilder()
        .setColor("#FFA500")
        .setTitle("🎤 Règles contre le spam micro")
        .setDescription(
            "**1️⃣ Pas de sons forts, déformés ou agaçants :** Ne perturbez pas intentionnellement les discussions vocales.\n" +
            "**2️⃣ Pas de modificateurs de voix ou de soundboards :** Sauf si autorisés dans certains salons.\n" +
            "**3️⃣ Pas de diffusion de musique via votre micro :** Utilisez les bots musicaux dédiés.\n" +
            "**4️⃣ Pas de cris ou hurlements excessifs.**"
        ),

    bot_usage: new EmbedBuilder()
        .setColor("#008000")
        .setTitle("🤖 Règles d’utilisation des bots")
        .setDescription(
            "**1️⃣ N’abusez pas des commandes des bots :** Utilisez-les de manière responsable.\n" +
            "**2️⃣ Pas de spam de commandes de bots dans les salons principaux :** Gardez-les dans les salons dédiés aux bots.\n" +
            "**3️⃣ Ne tentez pas de pirater ou d’exploiter les bots.**"
        ),

    trading_selling: new EmbedBuilder()
        .setColor("#8B4513")
        .setTitle("💰 Règles de trading & vente")
        .setDescription(
            "**1️⃣ Interdiction de vendre des comptes, objets ou services :** Ceci n’est pas un marché.\n" +
            "**2️⃣ Pas d’activités de trading ou de jeux d’argent :** Utilisez des plateformes fiables à la place.\n" +
            "**3️⃣ Pas de publicité pour des entreprises personnelles sans autorisation.**"
        ),

    language: new EmbedBuilder()
        .setColor("#4682B4")
        .setTitle("🗣️ Règles de langage")
        .setDescription(
            "**1️⃣ Pas de jurons excessifs :** Gardez le chat convivial.\n" +
            "**2️⃣ Pas d'insultes, propos discriminatoires ou langage offensant.**"
        ),

    spoilers: new EmbedBuilder()
        .setColor("#A52A2A")
        .setTitle("🎥 Règles sur les spoilers")
        .setDescription(
            "**1️⃣ Utilisez les balises spoiler pour les spoilers importants :** Exemple : `||spoiler ici||`.\n" +
            "**2️⃣ Ne postez pas de spoilers en dehors des salons dédiés aux spoilers.**"
        ),

    self_promotion: new EmbedBuilder()
        .setColor("#9370DB")
        .setTitle("📢 Règles d'Auto-Promotion")
        .setDescription(
            "**1️⃣ Pas d'auto-promotion en dehors des salons dédiés.**\n" +
            "**2️⃣ Pas de publicité en messages privés :** N'envoyez pas de liens non sollicités aux membres.\n" +
            "**3️⃣ Pas de mendicité pour des abonnés, des followers ou des dons.**"
        ),

    moderation: new EmbedBuilder()
        .setColor("#228B22")
        .setTitle("⚖️ Règles de Modération")
        .setDescription(
            "**1️⃣ Respectez les modérateurs et leurs décisions.**\n" +
            "**2️⃣ Ne faites pas de modération parallèle :** Laissez le staff gérer les problèmes.\n" +
            "**3️⃣ Si vous avez des préoccupations, contactez le staff en privé.**"
        )
};

module.exports = { introEmbed, ruleEmbeds };
