const { logsCollection } = require('../mongodb');
const { EmbedBuilder } = require('discord.js');
const logHandlersIcons = require('../UI/icons/loghandlers');

module.exports = async function memberResetWarnsHandler(client) {
    client.on('guildMemberResetWarns', async ({ guild, user }) => {
        const config = await logsCollection.findOne({ guildId: guild.id, eventType: 'memberResetWarns' });
        if (!config || !config.channelId) return;

        const logChannel = guild.channels.cache.get(config.channelId);
        if (logChannel) {
            const embed = new EmbedBuilder()
                .setTitle('🔄 Avertissements réinitialisés')
                .setColor('#00BFFF')
                .addFields(
                    { name: 'Utilisateur', value: user ? `${user.tag} (${user.id})` : 'Tous les membres', inline: true }
                )
                .setFooter({ text: 'Système de logs', iconURL: logHandlersIcons.footerIcon })
                .setTimestamp();

            logChannel.send({ embeds: [embed] });
        }
    });
};