// commands/economy/viewhouses.js
const { buyHouse, getEconomyProfile, updateWallet } = require('../../models/economy');
const { EmbedBuilder } = require('discord.js');

const houses = [
    { name: 'Petit appartement', price: 1000, monthlyRent: 100, utilities: 50 },
    { name: 'Maison familiale', price: 5000, monthlyRent: 300, utilities: 150 },
    { name: 'Villa de luxe', price: 20000, monthlyRent: 1000, utilities: 500 },
];

module.exports = {
    name: 'viewhouses',
    description: 'Affiche les maisons disponibles à acheter.',
    async execute(message) {
        if (!message.guild) {
            return message.reply('❌ Cette commande n’est disponible que sur un serveur.');
        }

        const userId = message.author.id;
        const profile = await getEconomyProfile(userId);

        if (profile.house) {
            return message.reply('🏠 Vous possédez déjà une propriété. Utilisez `!vendremaison` avant d\'en acheter une nouvelle.');
        }

        const embed = new EmbedBuilder()
            .setTitle('🏠 Maisons disponibles')
            .setDescription(houses.map((house, index) => `${index + 1}. **${house.name}** - $${house.price}`).join('\n'))
            .setColor('#00FF00');
        
        message.channel.send({ embeds: [embed] });

        const filter = response => response.author.id === userId && /^[1-3]$/.test(response.content);
        const collected = await message.channel.awaitMessages({ filter, max: 1, time: 15000 });
        
        if (!collected.size) return message.reply('⏰ Temps écoulé. Veuillez réessayer.');

        const choice = parseInt(collected.first().content) - 1;
        const selectedHouse = houses[choice];

        if (profile.wallet < selectedHouse.price) {
            return message.reply(`💸 Vous n'avez pas assez d'argent pour acheter cette maison.`);
        }

        await buyHouse(userId, selectedHouse);
        await updateWallet(userId, -selectedHouse.price);

        message.reply(`✅ Vous avez acheté avec succès une **${selectedHouse.name}**. Félicitations ! 🎉`);
    },
};
