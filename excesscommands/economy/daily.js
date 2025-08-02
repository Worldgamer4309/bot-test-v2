const { getEconomyProfile, updateEconomyProfile } = require('../../models/economy');
const { EmbedBuilder } = require('discord.js');

module.exports = {
    name: 'daily',
    description: 'Réclame ta récompense quotidienne.',
    async execute(message) {
        if (!message.guild) {
            return message.reply('❌ Cette commande n’est disponible que sur un serveur.');
        }

        const userId = message.author.id;
        const profile = await getEconomyProfile(userId);

        const now = Date.now();
        const cooldown = 24 * 60 * 60 * 1000; 

        if (profile.lastDaily && now - profile.lastDaily < cooldown) {
            const remaining = cooldown - (now - profile.lastDaily);
            const remainingHours = Math.ceil(remaining / (60 * 60 * 1000));
            const embed = new EmbedBuilder()
                .setTitle('⏳ Temps d\'attente')
                .setDescription(`Tu as déjà récupéré ta récompense quotidienne.\n⏰ Réessaie dans ${remainingHours} heure(s).`)
                .setColor('#FF0000')
                .setFooter({ text: `Demandé par ${message.author.tag}`, iconURL: message.author.displayAvatarURL() })
                .setTimestamp();

            return message.reply({ embeds: [embed] });
        }

      
        let baseReward = 100;
        let reward = baseReward + (profile.dailyStreak * 10); 
        const maxStreakBonus = 500; 
        if (reward > baseReward + maxStreakBonus) {
            reward = baseReward + maxStreakBonus;
        }

        // Update streak
        let newStreak = 1;
        if (profile.lastDaily && now - profile.lastDaily < cooldown + 1 * 60 * 1000) {
            newStreak = profile.dailyStreak + 1;
        }

        await updateEconomyProfile(userId, { 
            wallet: profile.wallet + reward, 
            lastDaily: now,
            dailyStreak: newStreak
        });

        const embed = new EmbedBuilder()
            .setTitle('🎁 Récompense quotidienne')
            .setDescription(`💸 Tu reçois **$${reward}** !\n🔥 Série actuelle : **${newStreak}** jour(s).`)
            .setColor('#00FF00')
            .setFooter({ text: `Demandé par ${message.author.tag}`, iconURL: message.author.displayAvatarURL() })
            .setTimestamp();

        message.reply({ embeds: [embed] });
    },
};
