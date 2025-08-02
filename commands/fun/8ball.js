const { SlashCommandBuilder } = require('@discordjs/builders');
const { EmbedBuilder } = require('discord.js');
const cmdIcons = require('../../UI/icons/commandicons');
module.exports = {
    data: new SlashCommandBuilder()
        .setName('8ball')
        .setDescription('Pose une question à la boule magique 8')
        .addStringOption(option => 
            option.setName('question')
                .setDescription('La question que tu veux poser')
                .setRequired(true)),
    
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
        const responses = [
            "🎱 C'est certain.",
            "🎱 C'est décidément oui.",
            "🎱 Sans aucun doute.",
            "🎱 Oui – définitivement.",
            "🎱 Tu peux compter dessus.",
            "🎱 D'après moi, oui.",
            "🎱 Très probable.",
            "🎱 Les perspectives sont bonnes.",
            "🎱 Oui.",
            "🎱 Les signes indiquent que oui.",
            "🎱 Absolument.",
            "🎱 Certainement.",
            "🎱 Bien sûr.",
            "🎱 Évidemment.",
            "🎱 Définitivement.",
            "🎱 Sans hésiter.",
            "🎱 Oui, en effet.",
            "🎱 Exactement.",
            "🎱 Affirmatif.",
            "🎱 Positivement.",
            "🎱 Incontestablement.",
            "🎱 Indubitablement.",
            "🎱 Sûrement.",
            "🎱 Oui, à coup sûr.",
            "🎱 Ça semble bien.",
            "🎱 Très certainement.",
            "🎱 En effet.",
            "🎱 Yep.",
            "🎱 Naturellement.",
            "🎱 Sans hésitation.",
            "🎱 Définitivement oui.",
            "🎱 Tous les signes disent oui.",
            "🎱 C'est certain.",
            "🎱 Absolument oui.",
            "🎱 Oui, sans aucun doute.",
            "🎱 Très probablement.",
            "🎱 Oui, sans hésiter.",
            "🎱 Au-delà de tout doute.",
            "🎱 Oui, clairement.",
            "🎱 Oui, indubitablement.",
            "🎱 Oui, sans question.",
            "🎱 Oui, sans le moindre doute.",
            "🎱 Oui, très certainement.",
            "🎱 Oui, absolument.",
            "🎱 Oui, assurément.",
            "🎱 Oui, évidemment.",
            "🎱 Oui, naturellement.",
            "🎱 Oui, incontestablement.",
            "🎱 Réponse floue, réessaie.",
            "🎱 Repose la question plus tard.",
            "🎱 Mieux vaut ne pas te le dire maintenant.",
            "🎱 Je ne peux pas prédire maintenant.",
            "🎱 Concentre-toi et demande encore.",
            "🎱 N'y compte pas.",
            "🎱 Ma réponse est non.",
            "🎱 Mes sources disent non.",
            "🎱 Les perspectives ne sont pas bonnes.",
            "🎱 Très douteux.",
            "🎱 Hors de question.",
            "🎱 Je ne pense pas.",
            "🎱 Définitivement pas.",
            "🎱 Aucune chance.",
            "🎱 Non.",
            "🎱 Absolument pas.",
            "🎱 Certainement pas.",
            "🎱 Non, en effet.",
            "🎱 Non, à coup sûr.",
            "🎱 Non, absolument.",
            "🎱 Non, sans aucun doute.",
            "🎱 Non, très certainement.",
            "🎱 Non, vraiment pas.",
            "🎱 Non, certainement pas.",
            "🎱 Non, incontestablement pas.",
            "🎱 Non, sans question.",
            "🎱 Non, indubitablement.",
            "🎱 Non, absolument pas.",
            "🎱 Non, c'est certain.",
            "🎱 Non, définitivement pas.",
            "🎱 Non, au-delà de tout doute.",
            "🎱 Non, clairement pas.",
            "🎱 Non, très sûrement pas.",
            "🎱 Non, sans hésitation.",
            "🎱 Non, sûrement pas.",
            "🎱 Non, positivement pas.",
            "🎱 Non, indubitablement pas.",
            "🎱 Non, incontestablement pas.",
            "🎱 Non, vraiment pas.",
            "🎱 Non, assurément pas.",
            "🎱 Non, très certainement pas.",
            "🎱 Non, sans le moindre doute.",
            "🎱 Non, absolument pas."
        ];

        const question = interaction.options.getString('question');
        const response = responses[Math.floor(Math.random() * responses.length)];

        const embed = new EmbedBuilder()
            .setColor('#0099ff')
            .setTitle('🎱 La Boule Magique 8')
            .setDescription(`**Question:** ${question}\n**Réponse:** ${response}`)
            .setTimestamp()
            .setFooter({ text: 'Boule Magique 8' });

        await interaction.reply({ embeds: [embed] });
    } else {
        const embed = new EmbedBuilder()
            .setColor('#3498db')
            .setAuthor({ 
                name: "Alerte !", 
                iconURL: cmdIcons.dotIcon,
                url: "https://discord.gg/PxK48bcgfH"
            })
            .setDescription('- Cette commande ne peut être utilisée que via les commandes Slash !\n- Veuillez utiliser `/8ball`')
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });
    }
    }
    
};