// commands/economy/withdraw.js
const { getEconomyProfile, updateEconomyProfile } = require('../../models/economy');
const { EmbedBuilder } = require('discord.js');

module.exports = {
    name: 'withdraw',
    description: 'Retirer de l\'argent de votre banque vers votre portefeuille.',
    usage: '<amount>',
    async execute(message, args) {
        if (!message.guild) {
            return message.reply('❌ Cette commande n’est disponible que sur un serveur.');
        }

        const userId = message.author.id;
        const profile = await getEconomyProfile(userId);
        
        // Check if amount is provided
        if (!args[0]) {
            return message.reply('Veuillez spécifier un montant à retirer.');
        }

        // Parse amount and check if it’s a valid positive number
        const amount = parseInt(args[0]);
        if (isNaN(amount) || amount <= 0) {
            return message.reply('Veuillez entrer un nombre positif valide pour le montant à retirer.');
        }

        // Check if the user has enough funds in the bank
        if (profile.bank < amount) {
            return message.reply(`Vous n'avez pas assez d'argent dans votre banque pour retirer **$${amount}**.`);
        }

        // Update the profile: subtract from bank, add to wallet
        await updateEconomyProfile(userId, {
            bank: profile.bank - amount,
            wallet: profile.wallet + amount,
        });

        const embed = new EmbedBuilder()
            .setTitle('💸 Retrait effectué')
            .setDescription(`Vous avez retiré **$${amount}** de votre banque vers votre portefeuille.`)
            .setColor('#00FF00')
            .setFooter({ text: `Demandé par ${message.author.tag}`, iconURL: message.author.displayAvatarURL() })
            .setTimestamp();

        message.reply({ embeds: [embed] });
    },
};
