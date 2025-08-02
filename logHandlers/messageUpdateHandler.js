const logHandlersIcons = require('../UI/icons/loghandlers');
const { logsCollection } = require('../mongodb');
const { EmbedBuilder } = require('discord.js');
module.exports = async function messageUpdateHandler(client) {
    client.on('messageUpdate', async (oldMessage, newMessage) => {
        if (!oldMessage.guild || oldMessage.partial || newMessage.partial) return;

        const config = await logsCollection.findOne({ guildId: oldMessage.guild.id, eventType: 'messageUpdate' });
        if (!config || !config.channelId) return;

        const logChannel = client.channels.cache.get(config.channelId);
        if (logChannel) {
            const embed = new EmbedBuilder()
                .setTitle('✏️ Message modifié')
                .setColor('#FFFF00')
                .setThumbnail(logHandlersIcons.msgIcon)
                .addFields(
                    { name: 'Auteur', value: oldMessage.author?.tag || 'Inconnu', inline: true },
                    { name: 'Salon', value: `<#${oldMessage.channel.id}>`, inline: true },
                    { name: 'Ancien Contenu', value: oldMessage.content || '*Aucun contenu*' },
                    { name: 'Nouveau Contenu', value: newMessage.content || '*Aucun contenu*' },
                )
                .setFooter({ text: 'Système de logs', iconURL: logHandlersIcons.footerIcon })
                .setTimestamp();

            logChannel.send({ embeds: [embed] });
        }
    });
};
