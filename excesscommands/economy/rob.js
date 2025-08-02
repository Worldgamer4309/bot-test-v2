const { getEconomyProfile, updateEconomyProfile } = require('../../models/economy');
const { EmbedBuilder } = require('discord.js');

module.exports = {
    name: 'rob',
    description: 'Tente de voler de l\'argent à un autre utilisateur.',
    async execute(message, args) {
        if (!message.guild) {
            return message.reply('❌ Cette commande n’est disponible que sur un serveur.');
        }

        const userId = message.author.id;
        const target = message.mentions.users.first();
        
        if (!target) {
            const embed = new EmbedBuilder()
                .setTitle('❌ Utilisateur non mentionné')
                .setDescription('Veuillez mentionner un utilisateur à voler.')
                .setColor('#FF0000');
            return message.channel.send({ embeds: [embed] });
        }

        if (target.id === userId) {
            const embed = new EmbedBuilder()
                .setTitle('🚫 Cible invalide')
                .setDescription('Vous ne pouvez pas vous voler vous-même !')
                .setColor('#FF0000');
            return message.channel.send({ embeds: [embed] });
        }

        const profile = await getEconomyProfile(userId);
        const targetProfile = await getEconomyProfile(target.id);

        const now = Date.now();
        const cooldown = 24 * 60 * 60 * 1000;

        if (profile.lastRob && now - profile.lastRob < cooldown) {
            const remaining = cooldown - (now - profile.lastRob);
            const remainingHours = Math.ceil(remaining / (60 * 60 * 1000));
            const embed = new EmbedBuilder()
                .setTitle('⏳ Cooldown actif')
                .setDescription(`Vous avez déjà tenté de voler quelqu'un. Réessayez dans **${remainingHours} heure(s)**.`)
                .setColor('#FF0000');
            return message.channel.send({ embeds: [embed] });
        }

        if (targetProfile.wallet < 100) {
            const embed = new EmbedBuilder()
                .setTitle('💸 Fonds insuffisants')
                .setDescription(`${target.username} n'a pas assez d'argent pour être volé.`)
                .setColor('#FF0000');
            return message.channel.send({ embeds: [embed] });
        }

        const successRate = 0.5;
        const success = Math.random() < successRate;

        if (success) {
            const amount = Math.floor(Math.random() * Math.min(500, targetProfile.wallet * 0.3)) + 1;
            const stolen = Math.min(amount, targetProfile.wallet);

            await updateEconomyProfile(userId, { 
                wallet: profile.wallet + stolen, 
                lastRob: now 
            });
            await updateEconomyProfile(target.id, { 
                wallet: targetProfile.wallet - stolen 
            });

            const embed = new EmbedBuilder()
                .setTitle('🎉 Vol réussi')
                .setDescription(`Vous avez réussi à voler **$${stolen}** à ${target.username} !`)
                .setColor('#00FF00');
            message.channel.send({ embeds: [embed] });
        } else {
            const penalty = Math.floor(profile.wallet * 0.1);
            await updateEconomyProfile(userId, { 
                wallet: Math.max(profile.wallet - penalty, 0),
                lastRob: now 
            });

            const embed = new EmbedBuilder()
                .setTitle('😬 Vol raté')
                .setDescription(`Vous avez échoué à voler ${target.username} et perdu **$${penalty}**.`)
                .setColor('#FF0000');
            message.channel.send({ embeds: [embed] });
        }
    },
};
