const { getEconomyProfile, updateEconomyProfile } = require('../../models/economy');
const { EmbedBuilder } = require('discord.js');

module.exports = {
    name: 'beg',
    description: 'Mendier un peu d\'argent.',
    async execute(message) {
        if (!message.guild) {
            return message.reply('❌ Cette commande n’est disponible que sur un serveur.');
        }

        const userId = message.author.id;
        const profile = await getEconomyProfile(userId);

        const now = Date.now();
        const cooldown = 10 * 60 * 1000; 

        if (profile.lastBeg && now - profile.lastBeg < cooldown) {
            const remaining = cooldown - (now - profile.lastBeg);
            const remainingMinutes = Math.ceil(remaining / (60 * 1000));
            const embed = new EmbedBuilder()
                .setTitle('⏳ Patience...')
                .setDescription(`Tu as déjà mendié récemment.\nRéessaye dans ${remainingMinutes} minute(s).`)
                .setColor('#FF0000')
                .setFooter({ text: `Demandé par ${message.author.tag}`, iconURL: message.author.displayAvatarURL() })
                .setTimestamp();
                
            return message.reply({ embeds: [embed] });
        }

        const earnings = Math.floor(Math.random() * (50 - 10 + 1)) + 10; 

        await updateEconomyProfile(userId, { 
            wallet: profile.wallet + earnings, 
            lastBeg: now 
        });

        const embed = new EmbedBuilder()
            .setTitle('🤲 Tu as mendié...')
            .setDescription(`...et quelqu'un a eu pitié de toi.\n💸 Tu reçois $${earnings}!`)
            .setColor('#00FF00')
            .setFooter({ text: `Demandé par ${message.author.tag}`, iconURL: message.author.displayAvatarURL() })
            .setTimestamp();

        message.reply({ embeds: [embed] });
    },
};
