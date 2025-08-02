const { logsCollection } = require('../mongodb');
const LeaveSettings = require('../models/leave/LeaveSettings');
const { EmbedBuilder } = require('discord.js');
const createLeaveDMEmbed = require('../data/leave/leavedmembed');
const logHandlersIcons = require('../UI/icons/loghandlers');
const { isHandled, markAsHandled } = require('../utils/leaveSkip');

module.exports = async function memberLeaveHandler(client) {
    client.on('guildMemberRemove', async (member) => {
        const guildId = member.guild.id;

        // === LOGGING ===
        const config = await logsCollection.findOne({ guildId, eventType: 'memberLeave' });
        if (config?.channelId) {
            const logChannel = client.channels.cache.get(config.channelId);
            if (logChannel) {
                const embed = new EmbedBuilder()
                    .setTitle('🚶 Départ d’un membre')
                    .setColor('#FF9900')
                    .addFields(
                        { name: 'Utilisateur', value: `${member.user.tag} (${member.id})`, inline: true },
                        { name: 'Parti le', value: new Date().toLocaleString(), inline: true },
                    )
                    .setThumbnail(member.user.displayAvatarURL())
                    .setFooter({ text: 'Système de logs', iconURL: logHandlersIcons.footerIcon })
                    .setTimestamp();

                logChannel.send({ embeds: [embed] });
            }
        }

        // === LEAVE SETTINGS ===
        const leaveSettings = await LeaveSettings.findOne({ serverId: guildId });

        // Send to channel
        if (leaveSettings?.channelStatus && leaveSettings.leaveChannelId) {
            const channel = member.guild.channels.cache.get(leaveSettings.leaveChannelId);
            if (channel) {
                const embed = new EmbedBuilder()
                    .setTitle('👋 Départ d’un membre')
                    .setColor('#FF9900')
                    .setDescription(`${member.user.tag} a quitté le serveur.`)
                    .setThumbnail(member.user.displayAvatarURL())
                    .setTimestamp();

                channel.send({ embeds: [embed] });
            }
        }

        // Send DM avec temporisation et ouverture du canal DM
        if (leaveSettings?.dmStatus) {
            // Vérifie si le membre a été banni
            const isBanned = await member.guild.bans.fetch(member.id).catch(() => null);
            if (isBanned) {
                // Ne pas envoyer de DM de départ volontaire si banni
                return;
            }
            const reason = 'Départ volontaire';
            const dmEmbed = createLeaveDMEmbed(member, reason, null, 'leave'); // Ajoute 'leave' comme action

            setTimeout(async () => {
                try {
                    const user = member.user ?? await client.users.fetch(member.id).catch(() => null);
                    if (!user) {
                        console.warn(`⚠️ Utilisateur introuvable pour ${member.id}`);
                        return;
                    }

                    const dmChannel = await user.createDM().catch(() => null);
                    if (!dmChannel) {
                        console.log(`⚠️ DM non disponible pour ${user.tag} (départ trop rapide ou Discord refuse l'ouverture du canal DM)`);
                        return;
                    }

                    // Ajoute cette vérification AVANT tout envoi de DM :
                    if (isHandled(member.id)) {
                        // Ne pas envoyer de DM de départ si déjà traité (kick/ban)
                        return;
                    }

                    await dmChannel.send({ embeds: [dmEmbed] }).catch(err => {
                        if (err.code === 50007) {
                            console.log(`🔒 ${user.tag} refuse les MPs (ou Discord refuse l'envoi juste après le départ).`);
                        } else {
                            throw err;
                        }
                    });

                } catch (err) {
                    console.warn(`❌ Erreur inattendue en envoyant le MP à ${member.user?.tag || member.id} (retardé):`, err.message);
                }
            }, 200);
        }
    });
};
