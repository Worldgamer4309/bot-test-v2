const { EmbedBuilder } = require('discord.js');

module.exports = {
    name: 'easter',
    description: '🐣 Compte à rebours jusqu’à Pâques 2025 !',
    execute(message) {
        let today = new Date();
        let easter = new Date(2025, 3, 20); 

        let daysLeft = Math.ceil((easter - today) / (1000 * 60 * 60 * 24));

        const embed = new EmbedBuilder()
            .setTitle('🐣 Compte à rebours jusqu’à Pâques 🐰')
            .setDescription(`🌸 **Il reste ${daysLeft} jours avant le dimanche de Pâques 2025 !** 🥚`)
            .setColor('#ffcc00')
            .setFooter({ text: 'Préparez-vous pour les œufs de Pâques et les célébrations ! 🎊' })
            .setTimestamp();

        message.reply({ embeds: [embed] });
    },
};
