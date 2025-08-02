const { logsCollection } = require('../mongodb');
const { EmbedBuilder } = require('discord.js');
const logHandlersIcons = require('../UI/icons/loghandlers');
const { getReason } = require('../utils/logReasons');
const createLeaveDMEmbed = require('../data/leave/leavedmembed');

module.exports = async function memberBanHandler(client) {
    client.on('guildBanAdd', async (ban) => {
        const config = await logsCollection.findOne({ guildId: ban.guild.id, eventType: 'memberBan' });
        if (!config || !config.channelId) return;

        const logChannel = client.channels.cache.get(config.channelId);
        const user = ban.user;
        const reason = getReason(ban.guild.id, user.id, 'ban') || '*Aucune raison fournie*';
        const moderator = ban.executor || null; // Si tu as accès à l'exécuteur

        if (logChannel) {
            const embed = new EmbedBuilder()
                .setTitle('🔨 Membre banni')
                .setColor('#FF0000')
                .setDescription(`**Utilisateur**\n${user.tag} (${user.id})\n**Raison**\n${reason || 'Aucune raison fournie'}`)
                .setThumbnail(user.displayAvatarURL())
                .setFooter({ text: 'Système de logs', iconURL: logHandlersIcons.footerIcon })
                .setTimestamp();

            logChannel.send({ embeds: [embed] });
        }
    });
};
