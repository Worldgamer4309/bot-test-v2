const { logsCollection } = require('../mongodb');
const { EmbedBuilder } = require('discord.js');
const logHandlersIcons = require('../UI/icons/loghandlers');
const { getReason } = require('../utils/logReasons');

module.exports = async function memberWarnHandler(client) {
    client.on('guildMemberWarn', async ({ guild, user, reason }) => {
        const config = await logsCollection.findOne({ guildId: guild.id, eventType: 'memberWarn' });
        if (!config || !config.channelId) return;

        const logChannel = guild.channels.cache.get(config.channelId);
        if (logChannel) {
            const finalReason = reason || getReason(guild.id, user.id, 'warn') || '*Aucune raison fournie*';
            const embed = new EmbedBuilder()
                .setTitle('⚠️ Avertissement appliqué')
                .setColor('#FFD700')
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