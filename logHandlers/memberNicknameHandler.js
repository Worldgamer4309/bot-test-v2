const { logsCollection } = require('../mongodb');
const { EmbedBuilder } = require('discord.js');
const logHandlersIcons = require('../UI/icons/loghandlers');

module.exports = async function memberNicknameHandler(client) {
    client.on('guildMemberNickname', async ({ guild, user: member, oldName, newName }) => {
        const user = member.user || member;
        const config = await logsCollection.findOne({ guildId: guild.id, eventType: 'memberNickname' });
        if (!config || !config.channelId) return;

        const logChannel = guild.channels.cache.get(config.channelId);
        if (logChannel) {
            const embed = new EmbedBuilder()
                .setTitle('✏️ Changement de pseudo')
                .setColor('#7289DA')
                .addFields(
                    { name: 'Utilisateur', value: `${user.tag} (${user.id})`, inline: true },
                    { name: 'Ancien pseudo', value: oldName, inline: true },
                    { name: 'Nouveau pseudo', value: newName, inline: true }
                )
                .setThumbnail(user.displayAvatarURL())
                .setFooter({ text: 'Système de logs', iconURL: logHandlersIcons.footerIcon })
                .setTimestamp();

            logChannel.send({ embeds: [embed] });
        }
    });
};