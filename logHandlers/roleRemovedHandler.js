const { logsCollection } = require('../mongodb');
const { EmbedBuilder } = require('discord.js');
const logHandlersIcons = require('../UI/icons/loghandlers');
module.exports = async function roleRemovedHandler(client) {
    client.on('guildMemberUpdate', async (oldMember, newMember) => {
        const removedRoles = oldMember.roles.cache.filter(role => !newMember.roles.cache.has(role.id));
        if (removedRoles.size === 0) return;

        const config = await logsCollection.findOne({ guildId: newMember.guild.id, eventType: 'roleRemoved' });
        if (!config || !config.channelId) return;

        const logChannel = client.channels.cache.get(config.channelId);
        if (logChannel) {
            removedRoles.forEach(role => {
                const embed = new EmbedBuilder()
                    .setTitle('🔴 Rôle retiré')
                    .setColor('#FF0000')
                    .setThumbnail(logHandlersIcons.removedIcon)
                    .addFields(
                        { name: 'Utilisateur', value: `${newMember.user.tag} (${newMember.id})`, inline: true },
                        { name: 'Rôle', value: role.name, inline: true },
                    )
                    .setFooter({ text: 'Système de logs', iconURL: logHandlersIcons.footerIcon })
                    .setTimestamp();

                logChannel.send({ embeds: [embed] });
            });
        }
    });
};
