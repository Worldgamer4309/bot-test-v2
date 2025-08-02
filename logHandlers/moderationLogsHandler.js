const { logsCollection } = require('../mongodb');
const { EmbedBuilder } = require('discord.js');
const logHandlersIcons = require('../UI/icons/loghandlers');
const { getReason } = require('../utils/logReasons');

module.exports = async function moderationLogsHandler(client) {
    client.on('guildMemberUpdate', async (oldMember, newMember) => {
        const user = newMember.user || newMember;
        // Timeout appliqué
        if (
            oldMember.communicationDisabledUntilTimestamp !== newMember.communicationDisabledUntilTimestamp &&
            newMember.communicationDisabledUntilTimestamp
        ) {
            const config = await logsCollection.findOne({ guildId: newMember.guild.id, eventType: 'moderationLogs' });
            if (!config || !config.channelId) return;

            const logChannel = newMember.guild.channels.cache.get(config.channelId);
            if (logChannel) {
                const reason = getReason(newMember.guild.id, newMember.id, 'timeout') || '*Aucune raison fournie*';
                const embed = new EmbedBuilder()
                    .setTitle('⏳ Timeout appliqué')
                    .setColor('#FF9900')
                    .addFields(
                        { name: 'Utilisateur', value: `${user.tag} (${newMember.id})`, inline: true },
                        { name: 'Timeout jusqu\'à', value: `<t:${Math.floor(newMember.communicationDisabledUntilTimestamp / 1000)}:F>`, inline: true },
                        { name: 'Raison', value: reason, inline: true }
                    )
                    .setThumbnail(user.displayAvatarURL())
                    .setFooter({ text: 'Système de logs', iconURL: logHandlersIcons.footerIcon })
                    .setTimestamp();

                logChannel.send({ embeds: [embed] });
            }
        }

        // Timeout retiré (levée automatique ou par modérateur)
        if (
            oldMember.communicationDisabledUntilTimestamp &&
            !newMember.communicationDisabledUntilTimestamp
        ) {
            const config = await logsCollection.findOne({ guildId: newMember.guild.id, eventType: 'moderationLogs' });
            if (!config || !config.channelId) return;

            const logChannel = newMember.guild.channels.cache.get(config.channelId);
            if (logChannel) {
                const embed = new EmbedBuilder()
                    .setTitle('✅ Timeout levé')
                    .setColor('#43b581')
                    .addFields(
                        { name: 'Utilisateur', value: `${user.tag} (${newMember.id})`, inline: true }
                    )
                    .setThumbnail(user.displayAvatarURL())
                    .setFooter({ text: 'Système de logs', iconURL: logHandlersIcons.footerIcon })
                    .setTimestamp();

                logChannel.send({ embeds: [embed] });
            }
        }
    });
};
