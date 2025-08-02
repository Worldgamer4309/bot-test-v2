const { EmbedBuilder } = require('discord.js');

module.exports = {
    name: 'diwali',
    description: '🪔 Compte à rebours jusqu’à Diwali !',
    execute(message) {
        let today = new Date();
        let diwali = new Date(today.getFullYear(), 10, 1); // **Diwali 2025: October 21**
        
        if (today > diwali) {
            diwali.setFullYear(diwali.getFullYear() + 1);
        }

        let daysLeft = Math.ceil((diwali - today) / (1000 * 60 * 60 * 24));

        const embed = new EmbedBuilder()
            .setTitle('🪔 Compte à rebours jusqu’à Diwali 🎇')
            .setDescription(`✨ **Il reste ${daysLeft} jours avant Diwali !**\n📅 **Prochain Diwali :** 21 octobre ${diwali.getFullYear()}`)
            .setColor('#ffcc00')
            .setTimestamp();

        message.reply({ embeds: [embed] });
    },
};
