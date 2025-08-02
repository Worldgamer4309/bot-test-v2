const logHandlersIcons = require('../UI/icons/loghandlers');
const { logsCollection } = require('../mongodb');
const { EmbedBuilder } = require('discord.js');

module.exports = async function nicknameChangeHandler(client) {
    client.on('guildMemberUpdate', async (oldMember, newMember) => {
        const guildId = newMember.guild.id;

        // Fetch config
        const config = await logsCollection.findOne({ guildId, eventType: 'nicknameChange' });
        if (!config || !config.channelId) return;

        const logChannel = newMember.guild.channels.cache.get(config.channelId);

        if (logChannel && oldMember.nickname !== newMember.nickname) {
            const embed = new EmbedBuilder()
                .setTitle('📝 Changement de surnom')
                .setColor('#00FFFF')
                .setThumbnail(logHandlersIcons.nickIcon)
                .addFields(
                    { name: 'Utilisateur', value: `${newMember.user.tag} (${newMember.id})`, inline: true },
                    { name: 'Ancien Surnom', value: oldMember.nickname || '*Aucun*', inline: true },
                    { name: 'Nouveau Surnom', value: newMember.nickname || '*Aucun*', inline: true },
                )
                .setFooter({ text: 'Système de logs', iconURL: logHandlersIcons.footerIcon })
                .setTimestamp();

            logChannel.send({ embeds: [embed] });
        }
    });
};
