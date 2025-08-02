const { EmbedBuilder } = require('discord.js');

module.exports = {
    name: 'halloween',
    description: '🎃 Compte à rebours jusqu’à Halloween !',
    execute(message) {
        let today = new Date();
        let halloween = new Date(today.getFullYear(), 9, 31); 

        if (today > halloween) {
            halloween.setFullYear(halloween.getFullYear() + 1);
        }

        let daysLeft = Math.ceil((halloween - today) / (1000 * 60 * 60 * 24));

        const embed = new EmbedBuilder()
            .setTitle('🎃 Compte à rebours jusqu’à Halloween 👻')
            .setDescription(`🕸️ **Il reste ${daysLeft} jours avant Halloween !**`)
            .setColor('#ff6600')
            .setTimestamp();

        message.reply({ embeds: [embed] });
    },
};
