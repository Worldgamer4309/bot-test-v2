const { EmbedBuilder } = require('discord.js');

module.exports = function createLeaveDMEmbed(member, reason, moderator, action = 'leave') {
    let title, description, color;

    if (action === 'ban') {
        title = 'Vous avez été banni du serveur';
        description = `Vous avez été banni du serveur ${member.guild?.name || ''}.\n\nRaison : ${reason}\nPar ${moderator?.tag || 'Inconnu'}`;
        color = '#e74c3c';
    } else if (action === 'kick') {
        title = 'Vous avez été expulsé du serveur';
        description = `Vous avez été expulsé du serveur ${member.guild?.name || ''}.\n\nRaison : ${reason}\nPar ${moderator?.tag || 'Inconnu'}`;
        color = '#ffa500';
    } else {
        title = 'Vous avez quitté le serveur';
        description = `Vous avez quitté le serveur ${member.guild?.name || ''}.\n\nNous espérons vous revoir bientôt !`;
        color = '#3498db';
    }

    return new EmbedBuilder()
        .setTitle(title)
        .setDescription(description)
        .setColor(color)
        .setTimestamp();
};