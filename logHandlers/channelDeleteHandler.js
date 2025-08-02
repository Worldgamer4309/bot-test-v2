const { logsCollection } = require('../mongodb');
const { EmbedBuilder, ChannelType } = require('discord.js');
const logHandlersIcons = require('../UI/icons/loghandlers');
module.exports = async function channelDeleteHandler(client) {
    client.on('channelDelete', async (channel) => {
        const config = await logsCollection.findOne({ guildId: channel.guild.id, eventType: 'channelDelete' });
        if (!config || !config.channelId) return;

        const logChannel = client.channels.cache.get(config.channelId);
        if (logChannel) {
  
            const channelType = {
                [ChannelType.GuildText]: 'Salon texte',
                [ChannelType.GuildVoice]: 'Salon vocal',
                [ChannelType.GuildCategory]: 'Catégorie',
                [ChannelType.GuildAnnouncement]: 'Salon d\'annonces',
                [ChannelType.GuildStageVoice]: 'Salon de scène',
                [ChannelType.GuildForum]: 'Forum',
                [ChannelType.PublicThread]: 'Fil public',
                [ChannelType.PrivateThread]: 'Fil privé',
                [ChannelType.GuildDirectory]: 'Annuaire',
            }[channel.type] || 'Type inconnu';

            const embed = new EmbedBuilder()
                .setTitle('🗑️ Salon Supprimé')
                .setThumbnail(logHandlersIcons.staffIcon)
                .setColor('#FF0000')
                .addFields(
                    { name: 'Salon', value: `${channel.name} (${channel.id})`, inline: true },
                    { name: 'Type', value: channelType, inline: true },
                )
                .setFooter({ text: 'Système de logs', iconURL: logHandlersIcons.footerIcon })
                .setTimestamp();

            logChannel.send({ embeds: [embed] });
        }
    });
};
