const { getEconomyProfile, updateEconomyProfile } = require('../../models/economy');
const { EmbedBuilder } = require('discord.js');

module.exports = {
    name: 'deposit',
    aliases: ['dep'],
    description: 'Dépose de l\'argent dans ta banque.',
    async execute(message, args) {
        if (!message.guild) {
            return message.reply('❌ Cette commande n’est disponible que sur un serveur.');
        }

        const userId = message.author.id;
        const profile = await getEconomyProfile(userId);

        const amount = parseInt(args[0], 10);

        if (isNaN(amount) || amount <= 0) {
            const embed = new EmbedBuilder()
                .setTitle('💸 Montant invalide')
                .setDescription('Merci d\'indiquer un montant valide à déposer.')
                .setColor('#FF0000')
                .setFooter({ text: `Demandé par ${message.author.tag}`, iconURL: message.author.displayAvatarURL() })
                .setTimestamp();
            
            return message.channel.send({ embeds: [embed] });
        }

        if (amount > profile.wallet) {
            const embed = new EmbedBuilder()
                .setTitle('💰 Fonds insuffisants')
                .setDescription('Tu n\'as pas assez d\'argent dans ton portefeuille.')
                .setColor('#FF0000')
                .setFooter({ text: `Demandé par ${message.author.tag}`, iconURL: message.author.displayAvatarURL() })
                .setTimestamp();

            return message.reply({ embeds: [embed] });
        }

        await updateEconomyProfile(userId, { 
            wallet: profile.wallet - amount,
            bank: profile.bank + amount 
        });

        const embed = new EmbedBuilder()
            .setTitle('🏦 Dépôt effectué')
            .setDescription(`✅ Tu as déposé **$${amount}** dans ta banque.`)
            .setColor('#00FF00')
            .setFooter({ text: `Demandé par ${message.author.tag}`, iconURL: message.author.displayAvatarURL() })
            .setTimestamp();

        message.reply({ embeds: [embed] });
    },
};
