const { logsCollection } = require('../mongodb');
const { EmbedBuilder } = require('discord.js');
const logHandlersIcons = require('../UI/icons/loghandlers');

module.exports = async function memberUnwarnHandler(client) {
    client.on('guildMemberUnwarn', async ({ guild, user }) => {
        const config = await logsCollection.findOne({ guildId: guild.id, eventType: 'memberUnwarn' });
        if (!config || !config.channelId) return;

        const logChannel = guild.channels.cache.get(config.channelId);
        if (logChannel) {
            const embed = new EmbedBuilder()
                .setTitle('✅ Avertissement retiré')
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