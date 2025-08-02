const axios = require('axios');
const { notificationsCollection } = require('../mongodb');
const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const cmdIcons = require('../UI/icons/commandicons');
const YOUTUBE_API_KEY = process.env.YOUTUBE_API_KEY;
const POLL_INTERVAL = 600000;
const FALLBACK_THUMBNAIL = 'https://i.ibb.co/8Nq8kKr/youtube-thumbnails.jpg';
const MAX_RECENT_VIDEOS = 5;

async function resolveYouTubeChannelId(identifier) {
    try {
        if (identifier.startsWith('UC') && identifier.length >= 20) {
            return identifier;
        }
        const searchUrl = `https://www.googleapis.com/youtube/v3/search?key=${YOUTUBE_API_KEY}&q=${encodeURIComponent(identifier)}&part=snippet&type=channel&maxResults=1`;
        const searchResponse = await axios.get(searchUrl);
        if (searchResponse.data.items && searchResponse.data.items.length > 0) {
            return searchResponse.data.items[0].id.channelId;
        }
        if (!identifier.startsWith('@')) {
            identifier = '@' + identifier;
        }
        const customUrlSearchUrl = `https://www.googleapis.com/youtube/v3/search?key=${YOUTUBE_API_KEY}&q=${encodeURIComponent(identifier)}&part=snippet&type=channel&maxResults=1`;
        const customUrlResponse = await axios.get(customUrlSearchUrl);
        if (customUrlResponse.data.items && customUrlResponse.data.items.length > 0) {
            return customUrlResponse.data.items[0].id.channelId;
        }
        return null;
    } catch (error) {
        return null;
    }
}

async function fetchLatestVideos(client) {
    const configs = await notificationsCollection.find({ type: 'youtube' }).toArray();

    for (const config of configs) {
        const { platformId, discordChannelId, guildId, lastNotifiedId, notifiedVideos = [], mentionRoles } = config;

        if (!platformId || !discordChannelId || !guildId) {
            console.error(`Missing essential data in YouTube notification config: ${JSON.stringify({platformId, discordChannelId, guildId})}`);
            continue;
        }

        let actualChannelId = platformId;
        if (!platformId.startsWith('UC') || platformId.length < 20) {
            actualChannelId = await resolveYouTubeChannelId(platformId);
            if (!actualChannelId) {
                continue;
            } else if (actualChannelId !== platformId) {
                try {
                    await notificationsCollection.updateOne(
                        { guildId, type: 'youtube', platformId },
                        { $set: {
                            platformId: actualChannelId,
                            lastResolvedAt: new Date()
                        }}
                    );
                } catch (dbError) {}
            }
        }

        try {
            // NOUVEAU : Récupérer les détails de la chaîne pour obtenir son icône
            let channelIconUrl = cmdIcons.YouTubeIcon; // Icône par défaut
            try {
                const channelDetailsUrl = `https://www.googleapis.com/youtube/v3/channels?key=${YOUTUBE_API_KEY}&id=${actualChannelId}&part=snippet`;
                const channelResponse = await axios.get(channelDetailsUrl);
                if (channelResponse.data.items && channelResponse.data.items.length > 0) {
                    channelIconUrl = channelResponse.data.items[0].snippet.thumbnails.default.url;
                }
            } catch (iconError) {
                console.error(`Could not fetch channel icon for ${actualChannelId}:`, iconError);
            }

            const apiUrl = `https://www.googleapis.com/youtube/v3/search?key=${YOUTUBE_API_KEY}&channelId=${actualChannelId}&part=snippet&type=video&order=date&maxResults=3`;
            const response = await axios.get(apiUrl);

            if (!response.data || !response.data.items) {
                continue;
            }

            const videos = response.data.items;
            if (!videos || videos.length === 0) continue;

            const sortedVideos = videos.sort((a, b) =>
                new Date(a.snippet.publishedAt) - new Date(b.snippet.publishedAt)
            );

            const newNotifiedVideos = [...(notifiedVideos || [])];
            let updatedLastNotifiedId = lastNotifiedId;

            for (const video of sortedVideos) {
                const videoId = video.id.videoId;
                if (videoId === lastNotifiedId || notifiedVideos.includes(videoId)) {
                    continue;
                }

                const publishedAt = new Date(video.snippet.publishedAt);
                const oneDayAgo = new Date();
                oneDayAgo.setDate(oneDayAgo.getDate() - 1);

                if (publishedAt < oneDayAgo) {
                    if (!newNotifiedVideos.includes(videoId)) {
                        newNotifiedVideos.push(videoId);
                    }
                    continue;
                }

                const channel = client.channels.cache.get(discordChannelId);
                if (channel) {
                    const thumbnailUrl = video.snippet.thumbnails?.high?.url || FALLBACK_THUMBNAIL;

                    const mentionText = mentionRoles && mentionRoles.length > 0
                        ? mentionRoles.map(roleId => `<@&${roleId}>`).join(' ')
                        : '@everyone';

                    const embed = new EmbedBuilder()
                        // MODIFIÉ : L'icône de la chaîne est maintenant dynamique
                        .setAuthor({
                            name: 'Nouvelle vidéo publiée !',
                            iconURL: channelIconUrl,
                            url: 'https://discord.gg/PxK48bcgfH',
                        })
                        .setDescription(`📺 [__**${video.snippet.title}**__](https://www.youtube.com/watch?v=${videoId}) 📺`)
                        .setURL(`https://www.youtube.com/watch?v=${videoId}`)
                        .setColor('#FF0000')
                        .setImage(thumbnailUrl)
                        .addFields(
                            { name: 'Chaîne', value: video.snippet.channelTitle, inline: true },
                            {
                                name: 'Publié le',
                                value: new Date(video.snippet.publishedAt).toLocaleString(),
                                inline: true,
                            }
                        )
                        // MODIFIÉ : Le texte et l'icône du footer sont mis à jour
                        .setFooter({
                            text: `Vidéo de ${video.snippet.channelTitle} - YouTube`,
                            iconURL: cmdIcons.YouTubeIcon,
                        })
                        .setTimestamp();

                    const row = new ActionRowBuilder().addComponents(
                        new ButtonBuilder()
                            .setLabel('Regarder la vidéo')
                            .setStyle(ButtonStyle.Link)
                            .setURL(`https://www.youtube.com/watch?v=${videoId}`)
                    );

                    await channel.send({
                        content: mentionText,
                        embeds: [embed],
                        components: [row]
                    });

                    updatedLastNotifiedId = videoId;
                    if (!newNotifiedVideos.includes(videoId)) {
                        newNotifiedVideos.push(videoId);
                    }
                    while (newNotifiedVideos.length > MAX_RECENT_VIDEOS) {
                        newNotifiedVideos.shift();
                    }
                }
            }

            if (updatedLastNotifiedId !== lastNotifiedId || newNotifiedVideos.length !== notifiedVideos.length) {
                try {
                    await notificationsCollection.updateOne(
                        { guildId, type: 'youtube', platformId },
                        { $set: {
                            lastNotifiedId: updatedLastNotifiedId,
                            notifiedVideos: newNotifiedVideos
                        }}
                    );
                } catch (dbError) {}
            }
        } catch (error) {}
    }
}

async function validateYouTubeConfigs(client) {
    console.log('Validating all YouTube notification configurations...');
    const configs = await notificationsCollection.find({ type: 'youtube' }).toArray();
    let validCount = 0;
    let updatedCount = 0;
    let errorCount = 0;
    for (const config of configs) {
        const { platformId, guildId } = config;
        if (!platformId || !platformId.startsWith('UC') || platformId.length < 20) {
            const resolvedId = await resolveYouTubeChannelId(platformId);
            if (resolvedId) {
                try {
                    await notificationsCollection.updateOne(
                        { guildId, type: 'youtube', platformId },
                        { $set: {
                            platformId: resolvedId,
                            lastResolvedAt: new Date()
                        }}
                    );
                    updatedCount++;
                } catch (error) {
                    errorCount++;
                }
            } else {
                errorCount++;
            }
        } else {
            try {
                const testUrl = `https://www.googleapis.com/youtube/v3/channels?key=${YOUTUBE_API_KEY}&id=${platformId}&part=snippet&maxResults=1`;
                const response = await axios.get(testUrl);
                if (response.data.items && response.data.items.length > 0) {
                    validCount++;
                } else {
                    errorCount++;
                }
            } catch (error) {
                errorCount++;
            }
        }
    }
    return { validCount, updatedCount, errorCount };
}

function startYouTubeNotifications(client) {
    fetchLatestVideos(client).catch(err => {});
    const intervalId = setInterval(() => {
        fetchLatestVideos(client).catch(err => {});
    }, POLL_INTERVAL);
    return intervalId;
}

module.exports = startYouTubeNotifications;
