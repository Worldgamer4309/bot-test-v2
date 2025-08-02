// commands/economy/myhome.js
const { getEconomyProfile } = require('../../models/economy');
const { EmbedBuilder } = require('discord.js');

module.exports = {
    name: 'myhome',
    description: 'Voir les détails de votre propriété actuelle, vos factures et votre statut.',
    async execute(message) {
        if (!message.guild) {
            return message.reply('❌ Cette commande n’est disponible que sur un serveur.');
        }

        const userId = message.author.id;
        const profile = await getEconomyProfile(userId);

        if (!profile.house) {
            return message.reply("Vous ne possédez actuellement aucune propriété. Utilisez `!voirmaisons` pour voir les propriétés disponibles.");
        }

        const bills = profile.bills;
        const rentDueDate = new Date(bills.rentDueDate).toLocaleDateString();
        const utilitiesDueDate = new Date(bills.utilitiesDueDate).toLocaleDateString();
        const unpaidTotal = bills.unpaidRent + bills.unpaidUtilities;

        const embed = new EmbedBuilder()
            .setTitle(`${profile.house.name} - Votre Maison`)
            .setDescription(`
                **Propriété**: ${profile.house.name}
                **Loyer mensuel**: $${profile.house.monthlyRent}
                **Frais d'utilités**: $${profile.house.utilities}
                **Date limite loyer**: ${rentDueDate}
                **Date limite utilités**: ${utilitiesDueDate}
                **Montant impayé**: $${unpaidTotal}
                **Avis d'expulsion**: ${profile.evictionNotice ? '⚠️ Oui' : 'Non'}
            `)
            .setColor(profile.evictionNotice ? '#FF0000' : '#00FF00')
            .setFooter({ text: `Demandé par ${message.author.tag}`, iconURL: message.author.displayAvatarURL() })
            .setTimestamp();

        message.reply({ embeds: [embed] });
    },
};
