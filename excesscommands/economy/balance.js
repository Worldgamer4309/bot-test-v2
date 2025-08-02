// commands/economy/balance.js
const { getEconomyProfile } = require('../../models/economy');
const { EmbedBuilder } = require('discord.js');

module.exports = {
    name: 'balance',
    aliases: ['bal'],
    description: 'Consulte ton solde bancaire.',
    async execute(message) {
        if (!message.guild) {
            return message.reply('❌ Cette commande n’est disponible que sur un serveur.');
        }

        const userId = message.author.id;
        const profile = await getEconomyProfile(userId);


        const wallet = Number(profile.wallet ?? 1);  
        const bank = Number(profile.bank ?? 0);      

        const embed = new EmbedBuilder()
            .setTitle('💰 Solde')
            .setDescription(`**Portefeuille :** $${wallet}\n**Banque :** $${bank}`)
            .setColor('#FF00FF')
            .setFooter({ text: `Demandé par ${message.author.tag}`, iconURL: message.author.displayAvatarURL() })
            .setTimestamp();

        message.reply({ embeds: [embed] });
    },
};