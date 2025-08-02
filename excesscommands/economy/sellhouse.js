// commands/economy/sellhouse.js
const { sellHouse, getEconomyProfile } = require('../../models/economy');
const { EmbedBuilder } = require('discord.js');

module.exports = {
    name: 'sellhouse',
    description: 'Vends ta propriété actuelle.',
    async execute(message) {
        if (!message.guild) {
            return message.reply('❌ Cette commande n’est disponible que sur un serveur.');
        }

        const userId = message.author.id;
        const profile = await getEconomyProfile(userId);

        if (!profile.house) {
            return message.reply("🏠 Vous n'avez pas de propriété à vendre.");
        }

        await sellHouse(userId);

        const embed = new EmbedBuilder()
            .setTitle('🏠 Maison vendue')
            .setDescription(`Vous avez vendu votre **${profile.house.name}** et effacé toutes les factures associées.`)
            .setColor('#00FF00');

        message.reply({ embeds: [embed] });
    },
};
