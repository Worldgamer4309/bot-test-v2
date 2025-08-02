const axios = require('axios');
const { notificationsCollection } = require('../mongodb');
const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const cmdIcons = require('../UI/icons/commandicons');
const TWITCH_CLIENT_ID = process.env.TWITCH_CLIENT_ID;
const TWITCH_ACCESS_TOKEN = process.env.TWITCH_ACCESS_TOKEN;
const POLL_INTERVAL = 60000; // 1 minute

async function fetchTwitchStreams(client) {
    const configs = await notificationsCollection.find({ type: 'twitch' }).toArray();

    for (const config of configs) {
        const { platformId, discordChannelId, guildId, messageId } = config;

        try {
            // --- MODIFIÉ : Ajout de variables pour stocker l'URL de l'icône et le nom de l'utilisateur ---
            let userIconUrl = cmdIcons.TwitchIcon;
            let userName = 'Ce streamer'; // Valeur par défaut

            try {
                const userResponse = await axios.get(`https://api.twitch.tv/helix/users?id=${platformId}`, {
                    headers: {
                        'Client-ID': TWITCH_CLIENT_ID,
                        'Authorization': `Bearer ${TWITCH_ACCESS_TOKEN}`,
                    },
                });
                if (userResponse.data.data.length > 0) {
                    const twitchUser = userResponse.data.data[0];
                    userIconUrl = twitchUser.profile_image_url;
                    userName = twitchUser.display_name; // On stocke le nom d'affichage
                }
            } catch (userError) {
                console.error(`Impossible de récupérer les infos pour l'utilisateur ${platformId}.`);
            }

            const streamResponse = await axios.get(`https://api.twitch.tv/helix/streams?user_id=${platformId}`, {
                headers: {
                    'Client-ID': TWITCH_CLIENT_ID,
                    'Authorization': `Bearer ${TWITCH_ACCESS_TOKEN}`,
                },
            });

            const latestStream = streamResponse.data.data[0];
            const channel = client.channels.cache.get(discordChannelId);
            if (!channel) continue;

            if (latestStream) {
                const streamId = latestStream.id;
                
                const messageContent = `@everyone
**${latestStream.user_name}** Ton streamer préférée est en live 🎥`;

                const embed = new EmbedBuilder()
                    .setAuthor({
                        name: `Live ${latestStream.user_name} - Twitch`,
                        iconURL: userIconUrl,
                        url: `https://www.twitch.tv/${latestStream.user_name}`,
                    })
                    .setDescription(`[__**${latestStream.title}**__](https://www.twitch.tv/${latestStream.user_name})`)
                    .setURL(`https://www.twitch.tv/${latestStream.user_name}`)
                    .setColor('#9146FF')
                    .setImage(latestStream.thumbnail_url.replace('{width}', '640').replace('{height}', '360'))
                    .addFields(
                        { name: 'Jeux', value: latestStream.game_name || 'Inconnu', inline: true },
                        { name: 'Spectateurs', value: `${latestStream.viewer_count}`, inline: true }
                    )
                    .setFooter({
                        text: `Live ${latestStream.user_name} - Twitch`,
                        iconURL: cmdIcons.TwitchIcon,
                    })
                    .setTimestamp();

                const row = new ActionRowBuilder().addComponents(
                    new ButtonBuilder()
                        .setLabel('Regarder le Stream')
                        .setStyle(ButtonStyle.Link)
                        .setURL(`https://www.twitch.tv/${latestStream.user_name}`)
                );

                if (messageId) {
                    try {
                        const existingMessage = await channel.messages.fetch(messageId);
                        await existingMessage.edit({ content: messageContent, embeds: [embed], components: [row] });
                    } catch (error) {
                        const newMessage = await channel.send({ content: messageContent, embeds: [embed], components: [row] });
                        await notificationsCollection.updateOne({ _id: config._id }, { $set: { messageId: newMessage.id, lastNotifiedId: streamId } });
                    }
                } else {
                    const newMessage = await channel.send({ content: messageContent, embeds: [embed], components: [row] });
                    await notificationsCollection.updateOne({ _id: config._id }, { $set: { messageId: newMessage.id, lastNotifiedId: streamId } });
                }
            } else {
                // --- MODIFIÉ : Nouvelle logique pour la fin du live ---
                if (messageId) {
                    try {
                        const messageToEdit = await channel.messages.fetch(messageId);

                        // Créer le nouvel embed "Live terminé"
                        const offlineEmbed = new EmbedBuilder()
                            .setAuthor({ name: `Live de ${userName} - Terminé`, iconURL: userIconUrl })
                            .setDescription('Le live est maintenant terminé. Merci d\'avoir regardé !')
                            .setColor('#A9A9A9') // Une couleur neutre (gris)
                            .setFooter({ text: 'Twitch', iconURL: cmdIcons.TwitchIcon })
                            .setTimestamp();

                        // Editer le message pour afficher l'état "terminé" et supprimer les boutons
                        await messageToEdit.edit({
                            content: `Le live de **${userName}** est terminé.`,
                            embeds: [offlineEmbed],
                            components: [] // Tableau vide pour supprimer les boutons
                        });

                        // Programmer la suppression du message après 30 secondes
                        setTimeout(async () => {
                            try {
                                await messageToEdit.delete();
                            } catch (deleteError) {
                                console.error(`Impossible de supprimer le message ${messageId} après le délai (déjà supprimé ?) :`, deleteError);
                            }
                        }, 300000); // 5 minutes

                    } catch (error) {
                        console.error(`Impossible de modifier/supprimer le message ${messageId} (déjà supprimé ?) :`, error);
                    } finally {
                        // Mettre à jour la base de données pour enlever la référence au message
                        await notificationsCollection.updateOne({ _id: config._id }, { $unset: { messageId: "", lastNotifiedId: "" } });
                    }
                }
            }
        } catch (error) {
            console.error('Erreur lors de la récupération des streams Twitch :', error);
        }
    }
}

function startTwitchNotifications(client) {
    setInterval(() => fetchTwitchStreams(client), POLL_INTERVAL);
}

module.exports = startTwitchNotifications;