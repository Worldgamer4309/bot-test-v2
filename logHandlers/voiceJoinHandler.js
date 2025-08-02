const logHandlersIcons = require('../UI/icons/loghandlers');
const { logsCollection } = require('../mongodb');
const { EmbedBuilder } = require('discord.js');

module.exports = async function voiceJoinHandler(client) {
    client.on('voiceStateUpdate', async (oldState, newState) => {
        if (!newState.channel || oldState.channelId === newState.channelId) return;

        const config = await logsCollection.findOne({ guildId: newState.guild.id, eventType: 'voiceJoin' });
        if (!config || !config.channelId) return;

        const logChannel = client.channels.cache.get(config.channelId);
        if (logChannel) {
            const embed = new EmbedBuilder()
                .setTitle('🎤 Salon vocal rejoint')
                .setThumbnail(logHandlersIcons.joinIcon)
                .setColor('#00FFFF')
                .addFields(
                    { name: 'Utilisateur', value: `${newState.member.user.tag} (${newState.member.id})`, inline: true },
                    { name: 'Salon', value: `${newState.channel.name} (${newState.channel.id})`, inline: true },
                )
                .setFooter({ text: 'Système de logs', iconURL: logHandlersIcons.footerIcon })
                .setTimestamp();

            logChannel.send({ embeds: [embed] });
        }
    });
};
