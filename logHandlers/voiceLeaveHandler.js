const logHandlersIcons = require('../UI/icons/loghandlers');
const { logsCollection } = require('../mongodb');
const { EmbedBuilder } = require('discord.js');
module.exports = async function voiceLeaveHandler(client) {
    client.on('voiceStateUpdate', async (oldState, newState) => {
        if (!oldState.channel || oldState.channelId === newState.channelId) return;

        const config = await logsCollection.findOne({ guildId: oldState.guild.id, eventType: 'voiceLeave' });
        if (!config || !config.channelId) return;

        const logChannel = client.channels.cache.get(config.channelId);
        if (logChannel) {
            const embed = new EmbedBuilder()
                .setTitle('🎤 Salon vocal quitté')
                .setColor('#FF9900')
                .setThumbnail(logHandlersIcons.leaveIcon)
                .addFields(
                    { name: 'Utilisateur', value: `${oldState.member.user.tag} (${oldState.member.id})`, inline: true },
                    { name: 'Salon', value: `${oldState.channel.name} (${oldState.channel.id})`, inline: true },
                )
                .setFooter({ text: 'Système de logs', iconURL: logHandlersIcons.footerIcon })
                .setTimestamp();

            logChannel.send({ embeds: [embed] });
        }
    });
};
