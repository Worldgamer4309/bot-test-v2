const { logsCollection } = require('../mongodb');
const { EmbedBuilder } = require('discord.js');
const logHandlersIcons = require('../UI/icons/loghandlers');
module.exports = async function messageDeleteHandler(client) {
    client.on('messageDelete', async (message) => {
        if (!message.guild || message.partial) return;

        const config = await logsCollection.findOne({ guildId: message.guild.id, eventType: 'messageDelete' });
        if (!config || !config.channelId) return;

        const logChannel = client.channels.cache.get(config.channelId);
        if (logChannel) {
            const embed = new EmbedBuilder()
                .setTitle('🗑️ Message supprimé')
                .setColor('#FF0000')
                .setThumbnail(logHandlersIcons.msgIcon)
                .addFields(
                    { name: 'Auteur', value: message.author?.tag || 'Inconnu', inline: true },
                    { name: 'Salon', value: `<#${message.channel.id}>`, inline: true },
                    { name: 'Contenu', value: message.content || '*Aucun contenu*' },
                )
                .setFooter({ text: 'Système de logs', iconURL: logHandlersIcons.footerIcon })
                .setTimestamp();

            logChannel.send({ embeds: [embed] });
        }
    });
};
