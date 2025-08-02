const { EmbedBuilder } = require('discord.js');

module.exports = {
    name: 'holi',
    description: '🎨 Compte à rebours jusqu’à Holi !',
    execute(message) {
        let today = new Date();
        let holi = new Date(today.getFullYear(), 2, 14); // **Holi 2025: March 14**
        
        if (today > holi) {
            holi.setFullYear(holi.getFullYear() + 1);
        }

        let daysLeft = Math.ceil((holi - today) / (1000 * 60 * 60 * 24));

        const embed = new EmbedBuilder()
            .setTitle('🎨 Compte à rebours jusqu’à Holi 🌈')
            .setDescription(`🌸 **Il reste ${daysLeft} jours avant Holi !**\n📅 **Prochain Holi :** 14 mars ${holi.getFullYear()}`)
            .setColor('#ff33cc')
            .setTimestamp();

        message.reply({ embeds: [embed] });
    },
};
