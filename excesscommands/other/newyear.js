const { EmbedBuilder } = require('discord.js');

module.exports = {
    name: 'newyear',
    description: '🎆 Compte à rebours jusqu’à la nouvelle année !',
    execute(message) {
        let today = new Date();
        let newYear = new Date(today.getFullYear() + 1, 0, 1); // Jan 1

        let daysLeft = Math.ceil((newYear - today) / (1000 * 60 * 60 * 24));

        const embed = new EmbedBuilder()
            .setTitle('🎆 Compte à rebours jusqu’à la nouvelle année 🎉')
            .setDescription(`🎇 **Il reste ${daysLeft} jours avant la nouvelle année !**`)
            .setColor('#ffcc00')
            .setTimestamp();

        message.reply({ embeds: [embed] });
    },
};
