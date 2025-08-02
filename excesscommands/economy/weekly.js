const { getEconomyProfile, updateEconomyProfile } = require('../../models/economy');
const { EmbedBuilder } = require('discord.js');

module.exports = {
    name: 'weekly',
    description: 'Réclame ta récompense hebdomadaire.',
    async execute(message) {
        if (!message.guild) {
            return message.reply('❌ Cette commande n’est disponible que sur un serveur.');
        }

        const userId = message.author.id;
        const profile = await getEconomyProfile(userId);

        const now = Date.now();
        const cooldown = 7 * 24 * 60 * 60 * 1000;

        if (profile.lastWeekly && now - profile.lastWeekly < cooldown) {
            const remaining = cooldown - (now - profile.lastWeekly);
            const remainingDays = Math.ceil(remaining / (24 * 60 * 60 * 1000));
            const embed = new EmbedBuilder()
                .setTitle('⏳ Récompense hebdomadaire en attente')
                .setDescription(`Vous avez déjà réclamé votre récompense hebdomadaire. Réessayez dans **${remainingDays} jour(s)**.`)
                .setColor('#FF0000');
            return message.reply({ embeds: [embed] });
        }

        let baseReward = 1000;
        let reward = baseReward + (profile.dailyStreak * 100);
        const maxStreakBonus = 1000;
        if (reward > baseReward + maxStreakBonus) {
            reward = baseReward + maxStreakBonus;
        }

        await updateEconomyProfile(userId, { 
            wallet: profile.wallet + reward, 
            lastWeekly: now 
        });

        const embed = new EmbedBuilder()
            .setTitle('🎉 Récompense hebdomadaire')
            .setDescription(`Vous avez reçu **$${reward}** ! Continuez votre série quotidienne pour gagner encore plus !`)
            .setColor('#00FF00');

        message.reply({ embeds: [embed] });
    },
};
