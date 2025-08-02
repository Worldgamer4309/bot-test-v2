const { logsCollection } = require('../mongodb');
const { EmbedBuilder } = require('discord.js');
const logHandlersIcons = require('../UI/icons/loghandlers');
module.exports = async function memberUnbanHandler(client) {
    client.on('guildBanRemove', async (ban) => {
        const config = await logsCollection.findOne({ guildId: ban.guild.id, eventType: 'memberUnban' });
        if (!config || !config.channelId) return;

        const logChannel = client.channels.cache.get(config.channelId);
        if (logChannel) {
            const user = ban.user || ban;
            const embed = new EmbedBuilder()
                .setTitle('🔓 Membre débanni')
                .setColor('#00FF00')
                .addFields(
                    { name: 'Utilisateur', value: `${user.tag} (${user.id})`, inline: true }
                )
                .setThumbnail(user.displayAvatarURL())
                .setFooter({ text: 'Système de logs', iconURL: logHandlersIcons.footerIcon })
                .setTimestamp();

            logChannel.send({ embeds: [embed] });
        }
    });
};
