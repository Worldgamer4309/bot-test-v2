const { EmbedBuilder } = require('discord.js');

module.exports = {
    name: 'dussehra',
    description: '🏹 Compte à rebours jusqu’à Dussehra !',
    execute(message) {
        let today = new Date();
        let dussehra = new Date(today.getFullYear(), 9, 2); // **Dussehra 2025: October 2**
        
        if (today > dussehra) {
            dussehra.setFullYear(dussehra.getFullYear() + 1);
        }

        let daysLeft = Math.ceil((dussehra - today) / (1000 * 60 * 60 * 24));

        const embed = new EmbedBuilder()
            .setTitle('🏹 Compte à rebours jusqu’à Dussehra 🔥')
            .setDescription(`🎆 **Il reste ${daysLeft} jours avant Dussehra !**\n📅 **Prochain Dussehra :** 2 octobre ${dussehra.getFullYear()}`)
            .setColor('#ff4500')
            .setTimestamp();

        message.reply({ embeds: [embed] });
    },
};
