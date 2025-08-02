const { EmbedBuilder } = require('discord.js');

module.exports = function createWelcomeDMEmbed(member) {
    const username = member.user.username;
    const serverName = member.guild.name;
    const avatar = member.user.displayAvatarURL({ dynamic: true });

    return new EmbedBuilder()
        .setTitle(`👋 Bienvenue sur ${serverName} !`)
        .setDescription(`Salut ${username}, nous sommes super contents que tu nous rejoignes ! N'hésite pas à explorer les salons, lire les règles, et surtout à dire bonjour !`)
        .setColor('#00e5ff')
        .setThumbnail(avatar)
        .addFields(
            { name: '📅 Date d\'arrivée', value: new Date().toLocaleDateString('fr-FR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }), inline: true },
            { name: '📝 Informations', value: 'Explore les salons, respecte les règles, et amuse-toi bien !' }
        )
        .setFooter({ text: `Communauté ${serverName}` })
        .setTimestamp();
};
