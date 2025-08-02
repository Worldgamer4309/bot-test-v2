const { EmbedBuilder } = require('discord.js');

module.exports = {
    name: 'ramadan',
    description: '🕌 Compte à rebours jusqu’au Ramadan !',
    execute(message) {
        let today = new Date();
        let ramadan = new Date(today.getFullYear(), 2, 1); // **Ramadan 2025 starts on February 28**
        
        if (today > ramadan) {
            ramadan.setFullYear(ramadan.getFullYear() + 1);
        }

        let daysLeft = Math.ceil((ramadan - today) / (1000 * 60 * 60 * 24));

        const embed = new EmbedBuilder()
            .setTitle('🌙 Compte à rebours jusqu’au Ramadan 🕌')
            .setDescription(`🕋 **Il reste ${daysLeft} jours avant le début du Ramadan !**\n📅 **Le prochain Ramadan commence le :** 28 février ${ramadan.getFullYear()}`)
            .setColor('#0099ff')
            .setTimestamp();

        message.reply({ embeds: [embed] });
    },
};
