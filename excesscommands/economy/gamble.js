const { getEconomyProfile, updateWallet } = require('../../models/economy');
const { EmbedBuilder } = require('discord.js');

module.exports = {
    name: 'gamble',
    description: 'Parie ton argent pour tenter d’en gagner plus !',
    async execute(message, args) {
        if (!message.guild) {
            return message.reply('❌ Cette commande n’est disponible que sur un serveur.');
        }

        const userId = message.author.id;
        const profile = await getEconomyProfile(userId);

        const amount = parseInt(args[0]);

        if (isNaN(amount) || amount <= 0) {
            const embed = new EmbedBuilder()
                .setTitle('💸 Montant invalide')
                .setDescription('Merci d\'indiquer un montant valide à parier.')
                .setColor('#FF0000');
            return message.channel.send({ embeds: [embed] });
        }

        if (profile.wallet < amount) {
            const embed = new EmbedBuilder()
                .setTitle('💰 Fonds insuffisants')
                .setDescription('Tu n\'as pas assez d\'argent dans ton portefeuille.')
                .setColor('#FF0000');
            return message.channel.send({ embeds: [embed] });
        }

        const winChance = Math.random();
        let resultMessage;
        let embedColor;

        if (winChance < 0.5) {
            await updateWallet(userId, -amount);
            resultMessage = `🎰 Tu as parié **$${amount}** et tu as tout perdu ! Bonne chance pour la prochaine fois.`;
            embedColor = '#FF0000';
        } else {
            const winnings = amount * 2;
            await updateWallet(userId, winnings);
            resultMessage = `🎉 Tu as parié **$${amount}** et tu as gagné **$${winnings}** ! Félicitations !`;
            embedColor = '#00FF00';
        }

        const embed = new EmbedBuilder()
            .setTitle('🎲 Résultat du pari')
            .setDescription(resultMessage)
            .setColor(embedColor);

        message.channel.send({ embeds: [embed] });
    },
};
