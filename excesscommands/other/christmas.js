const { EmbedBuilder } = require('discord.js');

module.exports = {
    name: 'christmas',
    description: '🎄 Compte à rebours jusqu’à Noël !',
    execute(message) {
        let today = new Date();
        let christmas = new Date(today.getFullYear(), 11, 25); // Dec 25

        if (today > christmas) {
            christmas.setFullYear(christmas.getFullYear() + 1);
        }

        let daysLeft = Math.ceil((christmas - today) / (1000 * 60 * 60 * 24));

        const embed = new EmbedBuilder()
            .setTitle('🎄 Compte à rebours jusqu’à Noël 🎅')
            .setDescription(`🎁 **Il reste ${daysLeft} jours avant Noël !**`)
            .setColor('#ff0000')
            .setTimestamp();

        message.reply({ embeds: [embed] });
    },
};
