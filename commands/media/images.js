const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { images } = require('mediacord');

const imageTypes = {
    neko: images.sfw.neko,
    waifu: images.sfw.waifu,
    shinobu: images.sfw.shinobu,
    megumin: images.sfw.megumin,
    cat: images.sfw.cat,
    dog: images.sfw.dog,
    food: images.sfw.food,
    senko: images.sfw.senko,
    kanna: images.sfw.kanna,
    kitsune: images.sfw.kitsune,
    background: images.sfw.background,
    holo: images.sfw.holo,
    awoo: images.sfw.awoo,
    coffee: images.sfw.coffee,
    icon: images.sfw.icon,
    okami: images.sfw.okami,
    eevee: images.sfw.eevee,
    anime: images.sfw.anime,
    kemonomimi: images.sfw.kemonomimi,
    random: images.sfw.random
};

module.exports = {
    data: new SlashCommandBuilder()
        .setName('images')
        .setDescription('📷 Envoie différentes images animées/stylisées')
        .addSubcommand(sub =>
            sub.setName('neko').setDescription('Obtenir une image de waifu')
        )
        .addSubcommand(sub =>
            sub.setName('waifu').setDescription('Obtenir une image de waifu')
        )
        .addSubcommand(sub =>
            sub.setName('shinobu').setDescription('Obtenir une image de Shinobu')
        )
        .addSubcommand(sub =>
            sub.setName('megumin').setDescription('Obtenir une image de Megumin')
        )
        .addSubcommand(sub =>
            sub.setName('cat').setDescription('Obtenir une image de chat')
        )
        .addSubcommand(sub =>
            sub.setName('dog').setDescription('Obtenir une image de chien')
        )
        .addSubcommand(sub =>
            sub.setName('food').setDescription('Obtenir une image de nourriture')
        )
        .addSubcommand(sub =>
            sub.setName('senko').setDescription('Obtenir une image de Senko')
        )
        .addSubcommand(sub =>
            sub.setName('kanna').setDescription('Obtenir une image de Kanna')
        )
        .addSubcommand(sub =>
            sub.setName('kitsune').setDescription('Obtenir une image de Kitsune')
        )
        .addSubcommand(sub =>
            sub.setName('background').setDescription('Obtenir une image de fond')
        )
        .addSubcommand(sub =>
            sub.setName('holo').setDescription('Obtenir une image de Holo')
        )
        .addSubcommand(sub =>
            sub.setName('awoo').setDescription('Obtenir une image de Awoo')
        )
        .addSubcommand(sub =>
            sub.setName('coffee').setDescription('Obtenir une image de café')
        )
        .addSubcommand(sub =>
            sub.setName('icon').setDescription('Obtenir une image d\'icône')
        )
        .addSubcommand(sub =>
            sub.setName('okami').setDescription('Obtenir une image d\'Okami')
        )
        .addSubcommand(sub =>
            sub.setName('eevee').setDescription('Obtenir une image d\'Evoli')
        )
        .addSubcommand(sub =>
            sub.setName('anime').setDescription('Obtenir une image d\'anime aléatoire')
        )
        .addSubcommand(sub =>
            sub.setName('kemonomimi').setDescription('Obtenir une image de kemonomimi')
        )
        .addSubcommand(sub =>
            sub.setName('random').setDescription('Obtenir une image complètement aléatoire')
        ),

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
        await interaction.deferReply();
        const subcommand = interaction.options.getSubcommand();
        const fetchImage = imageTypes[subcommand];

        try {
            const imageUrl = await fetchImage();

            const embed = new EmbedBuilder()
                .setColor('#ff99cc')
                .setTitle(`📸 Image : ${subcommand}`)
                .setImage(imageUrl)
                .setTimestamp();

            await interaction.editReply({ embeds: [embed] });
        } catch (error) {
            console.error(error);

            await interaction.editReply({
                content: '❌ Impossible de récupérer l’image. Réessayez plus tard.',
                ephemeral: true
            });
        }
    } else {
        const embed = new EmbedBuilder()
            .setColor('#3498db')
            .setAuthor({ 
                name: "Alerte !", 
                iconURL: cmdIcons.dotIcon,
                url: "https://discord.gg/PxK48bcgfH"
            })
            .setDescription('- Cette commande ne peut être utilisée que via une commande slash !\n- Veuillez utiliser `/images`')
            .setTimestamp();
      
        await interaction.reply({ embeds: [embed] });
    } 
    }
};
