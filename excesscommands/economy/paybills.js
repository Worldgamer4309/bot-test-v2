// commands/economy/paybills.js
const { getEconomyProfile, updateBills, updateWallet, handleEviction } = require('../../models/economy');
const { EmbedBuilder } = require('discord.js');

module.exports = {
    name: 'paybills',
    description: 'Voir et payer vos factures en attente.',
    async execute(message) {
        if (!message.guild) {
            return message.reply('❌ Cette commande n’est disponible que sur un serveur.');
        }

        const userId = message.author.id;
        const profile = await getEconomyProfile(userId);

        if (!profile.house) {
            return message.reply("Vous n'avez pas de factures à payer puisque vous ne possédez aucune propriété.");
        }

        const bills = profile.bills;
        const totalDue = bills.unpaidRent + bills.unpaidUtilities;
        if (totalDue === 0) {
            return message.reply("Vous n'avez aucune facture impayée.");
        }

        if (profile.wallet < totalDue) {
            return message.reply(`Vous n'avez pas assez d'argent pour payer toutes vos factures. Il vous faut $${totalDue}, mais vous n'avez que $${profile.wallet}.`);
        }

        await updateWallet(userId, -totalDue);
        await updateBills(userId, {
            rentDueDate: Date.now() + 30 * 24 * 60 * 60 * 1000,
            utilitiesDueDate: Date.now() + 30 * 24 * 60 * 60 * 1000,
            unpaidRent: 0,
            unpaidUtilities: 0
        });

        const embed = new EmbedBuilder()
            .setTitle('💰 Factures Payées')
            .setDescription(`Vous avez payé un total de **$${totalDue}** en factures. Bravo, tout est à jour !`)
            .setColor('#00FF00');

        message.reply({ embeds: [embed] });
    },
};
