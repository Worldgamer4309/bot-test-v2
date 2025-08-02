const { logsCollection } = require('../mongodb');
const { EmbedBuilder } = require('discord.js');
const logHandlersIcons = require('../UI/icons/loghandlers');
const { getReason } = require('../utils/logReasons');
const createLeaveDMEmbed = require('../data/leave/leavedmembed');

module.exports = async function memberKickHandler(client) {
    client.on('guildMemberKick', async ({ guild, user, reason, moderator }) => {
        const config = await logsCollection.findOne({ guildId: guild.id, eventType: 'memberKick' });
        if (!config || !config.channelId) return;

        const logChannel = guild.channels.cache.get(config.channelId);
        const finalReason = reason || getReason(guild.id, user.id, 'kick') || '*Aucune raison fournie*';

        if (logChannel) {
            const embed = new EmbedBuilder()
                .setTitle('👢 Membre expulsé')
                .setColor('#FFA500')
                .addFields(
                    { name: 'Utilisateur', value: `${user.tag} (${user.id})`, inline: true },
                    { name: 'Raison', value: finalReason, inline: true }
                )
                .setThumbnail(user.displayAvatarURL())
                .setFooter({ text: 'Système de logs', iconURL: logHandlersIcons.footerIcon })
                .setTimestamp();

            logChannel.send({ embeds: [embed] });
        }
    });
};