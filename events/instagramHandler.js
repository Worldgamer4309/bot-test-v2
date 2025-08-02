const axios = require('axios');
const { notificationsCollection } = require('../mongodb');
const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const cmdIcons = require('../UI/icons/commandicons'); // Ajout de l'import manquant

const INSTAGRAM_ACCESS_TOKEN = process.env.INSTAGRAM_ACCESS_TOKEN;
const POLL_INTERVAL = 60000; // 1 minute

async function fetchInstagramPosts(client) {
    const configs = await notificationsCollection.find({ type: 'instagram' }).toArray();

    for (const config of configs) {
        const { platformId, discordChannelId, guildId, lastNotifiedId, mentionRoles } = config;

        try {
            // --- ÉTAPE 1 : Récupérer les informations du compte Instagram (icône, nom) ---
            let userInfo = {
                username: 'Instagram', // Nom par défaut
                profile_picture_url: cmdIcons.InstagramIcon // Icône par défaut
            };
            try {
                const userResponse = await axios.get(
                    `https://graph.instagram.com/${platformId}?fields=username,profile_picture_url&access_token=${INSTAGRAM_ACCESS_TOKEN}`
                );
                if (userResponse.data) {
                    userInfo = userResponse.data;
                }
            } catch (userError) {
                console.error(`Impossible de récupérer les informations pour le compte Instagram ${platformId}`);
            }

            // --- ÉTAPE 2 : Récupérer les dernières publications ---
            const response = await axios.get(
                `https://graph.instagram.com/${platformId}/media?fields=id,caption,media_url,permalink&access_token=${INSTAGRAM_ACCESS_TOKEN}`
            );

            const media = response.data.data;

            if (!media || media.length === 0) continue;

            const latestMedia = media[0];
            const mediaId = latestMedia.id;

            if (lastNotifiedId === mediaId) continue;

            const channel = client.channels.cache.get(discordChannelId);
            if (channel) {
                const mentionText = mentionRoles && mentionRoles.length > 0
                    ? mentionRoles.map(roleId => `<@&${roleId}>`).join(' ')
                    : '@everyone';

                const embed = new EmbedBuilder()
                    // MODIFIÉ : L'icône du compte est maintenant dynamique
                    .setAuthor({
                        name: 'Nouveau post Instagram !',
                        iconURL: userInfo.profile_picture_url,
                        url: `https://www.instagram.com/${userInfo.username}`,
                    })
                    .setDescription(`📸 [__**${latestMedia.caption || 'Voir la publication'}**__](${latestMedia.permalink}) 📸`)
                    .setImage(latestMedia.media_url)
                    .setURL(latestMedia.permalink)
                    .setColor('#E4405F')
                    // MODIFIÉ : Le texte et l'icône du footer sont mis à jour
                    .setFooter({
                        text: `Publication de **${userInfo.username}** - Instagram`,
                        iconURL: cmdIcons.InstagramIcon,
                    })
                    .setTimestamp();

                const row = new ActionRowBuilder().addComponents(
                    new ButtonBuilder()
                        .setLabel('Voir le post')
                        .setStyle(ButtonStyle.Link)
                        .setURL(latestMedia.permalink)
                );

                await channel.send({ content: mentionText, embeds: [embed], components: [row] });

                await notificationsCollection.updateOne(
                    { guildId, platformId, type: 'instagram' },
                    { $set: { lastNotifiedId: mediaId } }
                );
            }
        } catch (error) {
            // Décommentez pour le débogage si l'API renvoie une erreur
            // if (error.response) {
            //     console.error('Erreur API Instagram:', error.response.data);
            // } else {
            //     console.error('Erreur lors de la récupération des posts Instagram:', error.message);
            // }
        }
    }
}

function startInstagramNotifications(client) {
    setInterval(() => fetchInstagramPosts(client), POLL_INTERVAL);
}

module.exports = startInstagramNotifications;
