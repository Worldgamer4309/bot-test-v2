const { SlashCommandBuilder, EmbedBuilder } = require('@discordjs/builders');
const lang = require('../../events/loadLanguage');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('friendship')
        .setDescription(lang.friendshipDescription)
        .addUserOption(option => 
            option.setName('user')
                .setDescription(lang.friendshipUserDescription)
                .setRequired(true)),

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
            await interaction.deferReply(); 

            const user = interaction.options.getUser('user');
            const friendshipRating = Math.floor(Math.random() * 101); 

            const embed = new EmbedBuilder()
                .setColor(0x0000FF)
                .setTitle(lang.friendshipTitle)
                .setDescription(`${interaction.user} ${lang.friendshipWith} ${user} ${lang.friendshipRating} **${friendshipRating}%**!`)
                .setFooter({ text: lang.friendshipFooter });

            await interaction.editReply({ embeds: [embed] }); 
        } else {
            const mentions = interaction.mentions.users;
            if (mentions.size < 2) {
                return interaction.reply({ content: lang.friendshipMentionError, ephemeral: true });
            }

            const user1 = mentions.first();
            const user2 = mentions.at(1);
            const friendshipRating = Math.floor(Math.random() * 101);

            const embed = new EmbedBuilder()
                .setColor(0x0000FF)
                .setTitle(lang.friendshipTitle)
                .setDescription(`${user1} ${lang.friendshipWith} ${user2} ${lang.friendshipRating} **${friendshipRating}%**!`)
                .setFooter({ text: lang.friendshipFooter });

            await interaction.reply({ embeds: [embed] });
        } 
    },
};