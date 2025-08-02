const axios = require('axios');
const { notificationsCollection } = require('../mongodb');
const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const cmdIcons = require('../UI/icons/commandicons');

// --- ATTENTION ---
// TikTok ne fournit pas d'API publique simple. Les URL ci-dessous sont des EXEMPLES
// et doivent être remplacées par l'URL de l'API ou du service que vous utilisez.
// Le code suppose que l'API renvoie des données dans un format spécifique.

// Exemple d'URL pour récupérer les infos d'un utilisateur (à remplacer)
const TIKTOK_USER_API_URL = 'https://api.exemple-tiers.com/tiktok/userinfo?username=';
// Exemple d'URL pour récupérer les posts d'un utilisateur (à remplacer)
const TIKTOK_POSTS_API_URL = 'https://api.exemple-tiers.com/tiktok/posts?username=';

const POLL_INTERVAL = 60000; // 1 minute

async function fetchTikTokPosts(client) {
    const configs = await notificationsCollection.find({ type: 'tiktok' }).toArray();

    for (const config of configs) {
        const { platformId, discordChannelId, guildId, lastNotifiedId, mentionRoles } = config;

        try {
            // --- ÉTAPE 1 : Récupérer les informations du compte TikTok (icône, nom) ---
            let userInfo = {
                avatar: cmdIcons.TikTokIcon, // Icône par défaut
                nickname: platformId // Nom par défaut
            };
            try {
                // Remplacez cet appel par votre véritable API
                const userResponse = await axios.get(`${TIKTOK_USER_API_URL}${platformId}`);
                // Adaptez la ligne suivante à la structure de réponse de votre API
                if (userResponse.data && userResponse.data.user) {
                    userInfo.avatar = userResponse.data.user.avatar_url;
                    userInfo.nickname = userResponse.data.user.nickname;
                }
            } catch (userError) {
                // Pas d'erreur affichée si l'utilisateur n'est pas trouvé, on utilise les valeurs par défaut.
            }

            // --- ÉTAPE 2 : Récupérer les dernières publications ---
            // Remplacez cet appel par votre véritable API
            const response = await axios.get(`${TIKTOK_POSTS_API_URL}${platformId}`);

            // Adaptez la ligne suivante à la structure de réponse de votre API
            const posts = response.data.posts;
            if (!posts || posts.length === 0) continue;

            const latestPost = posts[0];
            const postId = latestPost.id;

            if (lastNotifiedId === postId) continue;

            const channel = client.channels.cache.get(discordChannelId);
            if (channel) {
                const mentionText = mentionRoles && mentionRoles.length > 0
                    ? mentionRoles.map(roleId => `<@&${roleId}>`).join(' ')
                    : '@everyone';

                const embed = new EmbedBuilder()
                    // MODIFIÉ : L'icône du compte est maintenant dynamique
                    .setAuthor({
                        name: 'Nouvelle publication TikTok !',
                        iconURL: userInfo.avatar,
                        url: `https://www.tiktok.com/@${platformId}`,
                    })
                    .setDescription(`🎵 [__**${latestPost.description || 'Voir la publication'}**__](https://www.tiktok.com/@${platformId}/video/${postId}) 🎵`)
                    .setURL(`https://www.tiktok.com/@${platformId}/video/${postId}`)
                    .setColor('#010101') // Couleur de TikTok
                    .setImage(latestPost.cover_url || null) // URL de la miniature
                    // MODIFIÉ : Le texte et l'icône du footer sont mis à jour
                    .setFooter({
                        text: `Publication de ${userInfo.nickname} - TikTok`,
                        iconURL: cmdIcons.TikTokIcon,
                    })
                    .setTimestamp();

                const row = new ActionRowBuilder().addComponents(
                    new ButtonBuilder()
                        .setLabel('Voir la vidéo')
                        .setStyle(ButtonStyle.Link)
                        .setURL(`https://www.tiktok.com/@${platformId}/video/${postId}`)
                );

                await channel.send({ content: mentionText, embeds: [embed], components: [row] });

                await notificationsCollection.updateOne(
                    { guildId, platformId, type: 'tiktok' },
                    { $set: { lastNotifiedId: postId } }
                );
            }
        } catch (error) {
            // Décommentez pour le débogage si votre API ne fonctionne pas comme prévu
            // console.error(`Erreur lors de la récupération des posts TikTok pour ${platformId}:`, error.message);
        }
    }
}

function startTikTokNotifications(client) {
    setInterval(() => fetchTikTokPosts(client), POLL_INTERVAL);
}

module.exports = startTikTokNotifications;
