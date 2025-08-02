const { getEconomyProfile, updateEconomyProfile } = require('../../models/economy');
const { EmbedBuilder } = require('discord.js');

const jobs = [
    { name: 'Bûcheron', min: 50, max: 100 },
    { name: 'Développeur', min: 150, max: 300 },
    { name: 'Chef cuisinier', min: 100, max: 200 },
    { name: 'Livreur', min: 70, max: 150 },
    { name: 'Ingénieur', min: 200, max: 400 },
];

module.exports = {
    name: 'work',
    description: 'Travaillez pour gagner un peu d\'argent.',
    async execute(message) {
        if (!message.guild) {
            return message.reply('❌ Cette commande n’est disponible que sur un serveur.');
        }

        const userId = message.author.id;
        const profile = await getEconomyProfile(userId);

        const now = Date.now();
        const cooldown = 1 * 60 * 60 * 1000;

        if (profile.lastWork && now - profile.lastWork < cooldown) {
            const remaining = cooldown - (now - profile.lastWork);
            const remainingMinutes = Math.ceil(remaining / (60 * 1000));
            const embed = new EmbedBuilder()
                .setTitle('⏳ Temps de repos')
                .setDescription(`Vous avez déjà travaillé récemment. Réessayez dans **${remainingMinutes} minute(s)**.`)
                .setColor('#FF0000');
            return message.reply({ embeds: [embed] });
        }

        const job = jobs[Math.floor(Math.random() * jobs.length)];
        const earnings = Math.floor(Math.random() * (job.max - job.min + 1)) + job.min;

        await updateEconomyProfile(userId, { 
            wallet: profile.wallet + earnings, 
            lastWork: now
        });

        const embed = new EmbedBuilder()
            .setTitle('💼 Travail')
            .setDescription(`Vous avez travaillé comme **${job.name}** et gagné **$${earnings}** !`)
            .setColor('#00FF00');

        message.reply({ embeds: [embed] });
    },
};
