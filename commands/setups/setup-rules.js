const { SlashCommandBuilder, PermissionFlagsBits } = require("discord.js");
const ruleEmbeds = require("../../data/rules/rulesEmbed");
const checkPermissions = require('../../utils/checkPermissions');
const cmdIcons = require('../../UI/icons/commandicons');
module.exports = {
    data: new SlashCommandBuilder()
        .setName("setup-rules")
        .setDescription("Définir un salon de règles et envoyer des règles spécifiques.")
        .addChannelOption(option =>
            option.setName("channel")
                .setDescription("Sélectionnez le salon où envoyer les règles")
                .setRequired(true)
        )
        .addStringOption(option =>
            option.setName("category")
                .setDescription("Choisissez une catégorie de règles ou 'all' pour toutes les règles")
                .setRequired(true)
                .addChoices(
                    { name: "Toutes les règles", value: "all" },
                    { name: "Spam", value: "spam" },
                    { name: "Contenu NSFW", value: "nsfw" },
                    { name: "Conditions Discord", value: "discord_terms" },
                    { name: "Harcèlement", value: "harassment" },
                    { name: "Liens", value: "links" },
                    { name: "Images", value: "images" },
                    { name: "Piratage", value: "hacking" },
                    { name: "Spam vocal", value: "mic_spam" },
                    { name: "Utilisation de bots", value: "bot_usage" },
                    { name: "Commerce & vente", value: "trading_selling" },
                    { name: "Langage", value: "language" },
                    { name: "Spoilers", value: "spoilers" },
                    { name: "Auto-promotion", value: "self_promotion" },
                    { name: "Modération", value: "moderation" }
                )
        )
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

        // ✅ PROPRIÉTÉ AJOUTÉE
        // Mettez ceci à 'true' si la commande ou l'une de ses sous-commandes
        // ne doit fonctionner que sur un serveur.
        // Pour /bot, 'false' est correct car tout peut fonctionner en MP.
        guildOnly: true,

        // ✅ PROPRIÉTÉ AJOUTÉE
        // Votre handler 'interactionCreate' utilise les catégories, il est donc bon de la définir.
        category: 'bot',
   
    async execute(interaction) {
        if (interaction.isCommand && interaction.isCommand()) {
        await interaction.deferReply({  ephemeral: true  });
        if (!await checkPermissions(interaction)) return;
        const channel = interaction.options.getChannel("channel");
        const category = interaction.options.getString("category");

        try {
            if (category === "all") {
                const allEmbeds = [ruleEmbeds.introEmbed, ...Object.values(ruleEmbeds.ruleEmbeds)];

                for (let i = 0; i < allEmbeds.length; i += 10) {
                    await channel.send({ embeds: allEmbeds.slice(i, i + 10) }); 
                }

                await interaction.editReply(`✅ Toutes les règles ont été envoyées dans ${channel}.`);
                return;
            }

            if (ruleEmbeds[category]) {
                await channel.send({ embeds: [ruleEmbeds[category]] });
                await interaction.editReply(`✅ Les règles pour la catégorie ${category} ont été envoyées dans ${channel}.`);
                return;
            }

            await interaction.editReply("❌ Catégorie de règles invalide sélectionnée.");
        } catch (error) {
            console.error("❌ Error sending rules:", error);
            await interaction.editReply("❌ Échec de l'envoi des règles. Veuillez vérifier mes permissions.");
        }
        

       } else {
        const embed = new EmbedBuilder()
            .setColor('#3498db')
            .setAuthor({ 
                name: "Alerte !", 
                iconURL: cmdIcons.dotIcon,
                url: "https://discord.gg/PxK48bcgfH"
            })
            .setDescription('- Cette commande ne peut être utilisée que via les commandes slash !\n- Veuillez utiliser `/setup-rules`')
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });
    }
    }
};
