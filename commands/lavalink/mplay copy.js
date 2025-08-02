const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits, StringSelectMenuBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, ModalBuilder, TextInputBuilder, TextInputStyle } = require('discord.js');
const musicIcons = require('../../UI/icons/musicicons.js');
const cmdIcons = require('../../UI/icons/commandicons.js');
const { autoplayCollection } = require('../../mongodb.js');
const { playlistCollection } = require('../../mongodb.js');
const SpotifyWebApi = require('spotify-web-api-node');
const { getData } = require('spotify-url-info')(fetch);
const config = require('../../config.js');
const spotifyApi = new SpotifyWebApi({
    clientId: config.spotifyClientId,
    clientSecret: config.spotifyClientSecret,
});
module.exports = {
    data: new SlashCommandBuilder()
        .setName('music')
        .setDescription('Commandes du lecteur de musique.')
        .addSubcommand(subcommand =>
            subcommand
                .setName('play')
                .setDescription('Jouer une musique ou une playlist dans un salon vocal.')) // Removed query option
        .addSubcommand(subcommand =>
            subcommand
                .setName('nowplaying')
                .setDescription('Afficher la musique en cours de lecture.'))
        .addSubcommand(subcommand =>
            subcommand
                .setName('loop')
                .setDescription('Activer ou désactiver la répétition pour une musique ou la file d’attente.')
                .addStringOption(option =>
                    option.setName('mode')
                        .setDescription('Choisir le mode : aucun, musique, ou file d’attente.')
                        .setRequired(true)
                        .addChoices(
                            { name: 'Désactiver la boucle', value: 'aucun' },
                            { name: 'Boucle sur la musique', value: 'musique' },
                            { name: 'Boucle sur la file d’attente', value: 'file d’attente' }
                        )))
        .addSubcommand(subcommand =>
            subcommand
                .setName('pause')
                .setDescription('Mettre la musique en pause.'))
        .addSubcommand(subcommand =>
            subcommand
                .setName('resume')
                .setDescription('Reprendre la musique en pause.'))
        .addSubcommand(subcommand =>
            subcommand
                .setName('shuffle')
                .setDescription('Mélanger l’ordre des musiques dans la file d’attente.'))
        .addSubcommand(subcommand =>
            subcommand
                .setName('skip')
                .setDescription('Passer la musique en cours.'))
        .addSubcommand(subcommand =>
            subcommand
                .setName('stop')
                .setDescription('Arrêter la musique et vider la file d’attente.'))
        .addSubcommand(subcommand =>
            subcommand
                .setName('queue')
                .setDescription('Afficher la file d’attente actuelle.'))
        .addSubcommand(subcommand =>
            subcommand
                .setName('remove')
                .setDescription('Supprimer une musique spécifique de la file d’attente.')
                .addIntegerOption(option =>
                    option.setName('track')
                        .setDescription('Numéro de la musique à supprimer.')
                        .setRequired(true)))
        .addSubcommand(subcommand =>
            subcommand
                .setName('createplaylist')
                .setDescription('Créer une nouvelle playlist.')) // Removed name and visibility options
        .addSubcommand(subcommand =>
            subcommand
                .setName('playplaylist')
                .setDescription('Lire une playlist enregistrée.')) // L'option 'name' a été retirée ici
        .addSubcommand(subcommand =>
            subcommand
                .setName('viewmyplaylists')
                .setDescription('Afficher vos playlists enregistrées.'))
        .addSubcommand(subcommand =>
            subcommand
                .setName('viewmyplaylistsongs')
                .setDescription('Afficher les musiques d’une de vos playlists.')
                .addStringOption(option =>
                    option.setName('name')
                        .setDescription('Nom de la playlist.')
                        .setRequired(true)))
        .addSubcommand(subcommand =>
            subcommand
                .setName('allplaylists')
                .setDescription('Afficher toutes les playlists publiques.'))
        .addSubcommand(subcommand =>
            subcommand
                .setName('deletesong')
                .setDescription('Supprimer une musique de votre playlist.'))
        .addSubcommand(subcommand =>
            subcommand
                .setName('move')
                .setDescription('Déplacer une musique dans la file d’attente via menu déroulant.'))
        .addSubcommand(subcommand =>
            subcommand
                .setName('deleteplaylist')
                .setDescription('Supprimer une de vos playlists.'))
        .addSubcommand(subcommand =>
            subcommand
                .setName('autoplay')
                .setDescription('Activer ou désactiver la lecture automatique.')) // Removed boolean option
        .addSubcommand(subcommand =>
            subcommand
                .setName('addsong')
                .setDescription('Ajouter une musique à une playlist.')) // Les options 'playlist' et 'song' ont été retirées ici
        .addSubcommand(subcommand =>
            subcommand
                .setName('volume')
                .setDescription('Définir le volume de la musique (0-100).')
                .addIntegerOption(option =>
                    option.setName('level')
                        .setDescription('Niveau du volume (0-100).')
                        .setRequired(true))),
                        
        // ✅ PROPRIÉTÉ AJOUTÉE
        // Mettez ceci à 'true' si la commande ou l'une de ses sous-commandes
        // ne doit fonctionner que sur un serveur.
        // Pour /bot, 'false' est correct car tout peut fonctionner en MP.
        guildOnly: true,

        // ✅ PROPRIÉTÉ AJOUTÉE
        // Votre handler 'interactionCreate' utilise les catégories, il est donc bon de la définir.
        category: 'bot',

    async execute(interaction) {
        try {
            await interaction.deferReply();
            const subcommand = interaction.options.getSubcommand();
            const userId = interaction.user.id;
            const guildId = interaction.guild.id;
            const member = interaction.member;
            const { channel } = member.voice;
            const client = interaction.client;

            // Fonction utilitaire pour vérifier le salon vocal
            const checkVoiceChannel = async () => {
                if (!channel) {
                    const errorEmbed = new EmbedBuilder()
                        .setColor('#FF0000')
                        .setDescription('❌ Vous devez être dans un salon vocal pour utiliser cette commande.');
                    
                    const reply = await interaction.editReply({ embeds: [errorEmbed] });
                    setTimeout(() => reply.delete().catch(() => {}), 10000);
                    return false;
                }
        
                const botVoiceChannel = interaction.guild.members.me?.voice.channel;
                
                if (botVoiceChannel && botVoiceChannel.id !== channel.id) {
                    const errorEmbed = new EmbedBuilder()
                        .setColor('#FF0000')
                        .setDescription('❌ Je joue déjà de la musique dans un autre salon vocal.');
                    
                    const reply = await interaction.editReply({ embeds: [errorEmbed] });
                    setTimeout(() => reply.delete().catch(() => {}), 10000);
                    return false;
                }
                
                // Vérifier les permissions
                const permissions = channel.permissionsFor(client.user);
                if (!permissions.has(PermissionFlagsBits.Connect) || !permissions.has(PermissionFlagsBits.Speak)) {
                    const errorEmbed = new EmbedBuilder()
                        .setColor('#FF0000')
                        .setDescription('❌ J\'ai besoin des permissions pour me connecter et parler dans le salon vocal.');
                    
                    const reply = await interaction.editReply({ embeds: [errorEmbed] });
                    setTimeout(() => reply.delete().catch(() => {}), 10000);
                    return false;
                }

                return true;
            };

            // Fonction utilitaire pour obtenir ou créer le lecteur
            const getOrCreatePlayer = async () => {
                let player = client.riffy.players.get(guildId);
                
                if (!player) {
                    try {
                        player = await client.riffy.createConnection({
                            guildId,
                            voiceChannel: channel.id,
                            textChannel: interaction.channel.id,
                            deaf: true
                        });
                    } catch (error) {
                        console.error('Error creating player:', error);
                        await interaction.editReply({ content: '❌ Échec de la connexion au salon vocal.' });
                        return null;
                    }
                }
                
                return player;
            };

            // Fonction utilitaire pour vérifier si le lecteur existe
            const checkPlayerExists = async () => {
                const player = client.riffy.players.get(guildId);
                
                if (!player) {
                    const noPlayerEmbed = new EmbedBuilder()
                        .setColor('#FF0000')
                        .setTitle('❌ Aucun lecteur actif')
                        .setDescription('Il n’y a aucun lecteur de musique actif sur ce serveur.\nUtilisez `/music play` pour commencer à écouter de la musique.')
                        .setFooter({ text: 'Laww Musique', iconURL: musicIcons.alertIcon });
                
                    const reply = await interaction.editReply({ embeds: [noPlayerEmbed] });
                    setTimeout(() => reply.delete().catch(() => {}), 10000);
                    return false;
                }
                
                
                return player;
            };

            // Gérer les différentes sous-commandes
            switch (subcommand) {
                case 'play': {
                    let playMsg;
                    try {
                        if (!await checkVoiceChannel()) return;

                        const playButton = new ButtonBuilder()
                            .setCustomId('play-music-button')
                            .setLabel('Jouer une musique')
                            .setStyle(ButtonStyle.Primary);

                        const cancelButton = new ButtonBuilder()
                            .setCustomId('play-music-cancel')
                            .setLabel('❌ Annuler')
                            .setStyle(ButtonStyle.Danger);

                        const actionRow = new ActionRowBuilder().addComponents(playButton, cancelButton);

                        const embed = new EmbedBuilder()
                            .setColor('#DC92FF')
                            .setTitle('Lancer une musique')
                            .setDescription('Cliquez sur le bouton ci-dessous pour entrer le nom ou le lien de la musique.')
                            .setFooter({ text: 'Laww Musique', iconURL: musicIcons.infoIcon });

                        playMsg = await interaction.editReply({
                            embeds: [embed],
                            components: [actionRow],
                            fetchReply: true
                        });

                        const buttonCollector = playMsg.createMessageComponentCollector({ time: 60000 }); // 60 seconds timeout

                        buttonCollector.on('collect', async (buttonInteraction) => {
                            if (buttonInteraction.user.id !== interaction.user.id) {
                                await buttonInteraction.reply({ content: '❌ Ce bouton ne t’est pas destiné.', flags: [PermissionFlagsBits.Ephemeral] });
                                return;
                            }

                            if (buttonInteraction.customId === 'play-music-cancel') {
                                await buttonInteraction.deferUpdate();
                                await playMsg.edit({ content: '❌ Lecture de musique annulée.', embeds: [], components: [] });
                                setTimeout(() => playMsg.delete().catch(() => {}), 10000);
                                buttonCollector.stop();
                                return;
                            }

                            if (buttonInteraction.customId === 'play-music-button') {
                                const modal = new ModalBuilder()
                                    .setCustomId('play-music-modal')
                                    .setTitle('Jouer une musique');

                                const songInput = new TextInputBuilder()
                                    .setCustomId('songQueryInput')
                                    .setLabel('Nom ou URL de la musique')
                                    .setStyle(TextInputStyle.Short)
                                    .setPlaceholder('Ex: Never Gonna Give You Up ou un lien YouTube/Spotify')
                                    .setRequired(true);

                                const firstActionRow = new ActionRowBuilder().addComponents(songInput);
                                modal.addComponents(firstActionRow);

                                await buttonInteraction.showModal(modal);

                                const modalSubmitInteraction = await buttonInteraction.awaitModalSubmit({
                                    filter: (modalInteraction) => modalInteraction.customId === 'play-music-modal' && modalInteraction.user.id === interaction.user.id,
                                    time: 300000 // 5 minutes for modal submission
                                }).catch(error => {
                                    console.error('Modal submission error or timeout:', error);
                                    if (playMsg) {
                                        playMsg.edit({ components: [] }).catch(() => {});
                                        setTimeout(() => playMsg.delete().catch(() => {}), 10000);
                                    }
                                    return null;
                                });

                                if (!modalSubmitInteraction) {
                                    buttonCollector.stop();
                                    return;
                                }

                                try {
                                    await modalSubmitInteraction.deferReply({ ephemeral: false });
                                } catch (deferError) {
                                    if (deferError.code === 10062) {
                                        console.warn('Failed to defer modal submission: Unknown interaction. Attempting to send follow-up.');
                                        try {
                                            await interaction.followUp({ content: '❌ Une erreur est survenue lors du traitement de votre demande (interaction expirée). Veuillez réessayer.', ephemeral: true });
                                        } catch (followUpError) {
                                            console.error('Failed to send follow-up after defer error:', followUpError);
                                        }
                                        buttonCollector.stop();
                                        if (playMsg) {
                                            playMsg.edit({ components: [] }).catch(() => {});
                                            setTimeout(() => playMsg.delete().catch(() => {}), 10000);
                                        }
                                        return;
                                    } else {
                                        throw deferError;
                                    }
                                }

                                const query = modalSubmitInteraction.fields.getTextInputValue('songQueryInput');
                                const user = interaction.user;
                                let player = await getOrCreatePlayer();
                                if (!player) {
                                    buttonCollector.stop();
                                    setTimeout(() => playMsg.delete().catch(() => {}), 10000);
                                    return;
                                }

                                // Gérer les liens Spotify
                                if (query.includes('spotify.com')) {
                                    try {
                                        const spotifyData = await getData(query);
                                        const token = await spotifyApi.clientCredentialsGrant();
                                        spotifyApi.setAccessToken(token.body.access_token);
                                
                                        let trackList = [];
                                
                                        if (spotifyData.type === 'track') {
                                            const searchQuery = `${spotifyData.name} - ${spotifyData.artists.map(a => a.name).join(', ')}`;
                                            trackList.push(searchQuery);
                                        } else if (spotifyData.type === 'playlist') {
                                            const playlistId = query.split('/playlist/')[1].split('?')[0];
                                            let offset = 0;
                                            const limit = 100;
                                            let fetched = [];
                                
                                            do {
                                                const data = await spotifyApi.getPlaylistTracks(playlistId, { limit, offset });
                                                fetched = data.body.items.filter(item => item.track).map(item =>
                                                    `${item.track.name} - ${item.track.artists.map(a => a.name).join(', ')}`
                                                );
                                                trackList.push(...fetched);
                                                offset += limit;
                                            } while (fetched.length === limit);
                                        }
                        
                                        if (trackList.length === 0) {
                                            await modalSubmitInteraction.editReply({ 
                                                content: "❌ Aucune musique trouvée dans ce lien Spotify."
                                            });
                                            buttonCollector.stop();
                                            setTimeout(() => playMsg.delete().catch(() => {}), 10000);
                                            return;
                                        }
                                
                                        let added = 0;
                                        for (const trackQuery of trackList) {
                                            const result = await client.riffy.resolve({ query: trackQuery, requester: user });
                                            if (result && result.tracks && result.tracks.length > 0) {
                                                const resolvedTrack = result.tracks[0];
                                                resolvedTrack.requester = {
                                                    id: user.id,
                                                    username: user.username,
                                                    avatarURL: user.displayAvatarURL()
                                                };
                                                player.queue.add(resolvedTrack);
                                                added++;
                                            }
                                        }
                                
                                        const embed = new EmbedBuilder()
                                            .setColor('#1DB954')
                                            .setTitle(`🎵 Spotify - ${spotifyData.type === 'track' ? 'Musique' : 'Playlist'} en file d'attente`)
                                            .setDescription(`✅ ${added} musique(s) ajoutée(s) depuis Spotify à la file d'attente.`)
                                            .setFooter({ text: `Demandé par : ${user.username}`, iconURL: user.displayAvatarURL() });
                                
                                        await modalSubmitInteraction.editReply({ embeds: [embed] });
                                        setTimeout(() => modalSubmitInteraction.deleteReply().catch(() => {}), 10000);
                                
                                        if (!player.playing && !player.paused) player.play();
                                    } catch (spotifyError) {
                                        console.error('Spotify error:', spotifyError);
                                        const errorEmbed = new EmbedBuilder()
                                            .setColor('#FF0000')
                                            .setTitle('❌ Erreur Spotify')
                                            .setDescription('Échec du traitement du lien Spotify. Veuillez vérifier vos identifiants Spotify ou essayer un autre lien.')
                                            .setFooter({ text: 'Laww Musique', iconURL: musicIcons.alertIcon });

                                        await modalSubmitInteraction.editReply({ embeds: [errorEmbed] });
                                        setTimeout(() => modalSubmitInteraction.deleteReply().catch(() => {}), 10000);
                                        buttonCollector.stop();
                                        setTimeout(() => playMsg.delete().catch(() => {}), 10000);
                                        return;
                                    }
                                }  
                                // Gérer les liens YouTube
                                else if (query.includes('youtube.com') || query.includes('youtu.be')) {
                                    let isPlaylist = query.includes('list=');
                                    let isMix = query.includes('list=RD');
                            
                                    if (isMix) {
                                        const mixEmbed = new EmbedBuilder()
                                            .setColor('#FF0000')
                                            .setTitle('❌ Contenu non pris en charge')
                                            .setDescription('Les "mix" YouTube ne sont actuellement pas pris en charge.\nVeuillez utiliser une autre musique ou une autre playlist.')
                                            .setFooter({ text: 'Laww Musique', iconURL: musicIcons.alertIcon });
                                    
                                        await modalSubmitInteraction.editReply({ embeds: [mixEmbed] });
                                        setTimeout(() => modalSubmitInteraction.deleteReply().catch(() => {}), 10000);
                                        buttonCollector.stop();
                                        setTimeout(() => playMsg.delete().catch(() => {}), 10000);
                                        return;
                                    }
                                    
                                    const resolve = await client.riffy.resolve({ query, requester: user });
                                    if (!resolve || !resolve.tracks || resolve.tracks.length === 0) {
                                        const noResultsEmbed = new EmbedBuilder()
                                            .setColor('#FF0000')
                                            .setTitle('❌ Aucun résultat trouvé')
                                            .setDescription('Aucune piste ne correspond à votre recherche.\nEssayez de modifier votre requête.')
                                            .setFooter({ text: 'Laww Musique', iconURL: musicIcons.alertIcon });

                                        await modalSubmitInteraction.editReply({ embeds: [noResultsEmbed] });
                                        setTimeout(() => modalSubmitInteraction.deleteReply().catch(() => {}), 10000);
                                        buttonCollector.stop();
                                        setTimeout(() => playMsg.delete().catch(() => {}), 10000);
                                        return;
                                    }
                                    
                                    if (isPlaylist) {
                                        for (const track of resolve.tracks) {
                                            track.requester = {
                                                id: user.id,
                                                username: user.username,
                                                avatarURL: user.displayAvatarURL()
                                            };
                                            player.queue.add(track);
                                        }
                            
                                        const embed = new EmbedBuilder()
                                            .setColor('#DC92FF')
                                            .setAuthor({ name: 'Playlist ajoutée', iconURL: musicIcons.correctIcon })
                                            .setFooter({ text: `Demandé par : ${user.username}`, iconURL: user.displayAvatarURL() })
                                            .setDescription(`✅ **PlayList** ajoutée à la file d’attente.`);
                            
                                        await modalSubmitInteraction.editReply({ embeds: [embed] });
                                        setTimeout(() => modalSubmitInteraction.deleteReply().catch(() => {}), 10000);
                                    } else {
                                        const track = resolve.tracks[0];
                                        track.requester = {
                                            id: user.id,
                                            username: user.username,
                                            avatarURL: user.displayAvatarURL()
                                        };
                                        player.queue.add(track);
                            
                                        const embed = new EmbedBuilder()
                                            .setColor('#DC92FF')
                                            .setAuthor({ name: 'Musique ajoutée', iconURL: musicIcons.correctIcon })
                                            .setFooter({ text: `Demandé par : ${user.username}`, iconURL: user.displayAvatarURL() })
                                            .setDescription(`🎵 **${track.info.title}** a été ajouté à la file d’attente.`);
                            
                                        await modalSubmitInteraction.editReply({ embeds: [embed] });
                                        setTimeout(() => modalSubmitInteraction.deleteReply().catch(() => {}), 10000);
                                    }
                            
                                    if (!player.playing && !player.paused) player.play();
                                }
                                // Gérer les requêtes de recherche normales
                                else {
                                    const resolve = await client.riffy.resolve({ query, requester: user });
                                    
                                    if (!resolve || !resolve.tracks || resolve.tracks.length === 0) {
                                        const noResultsEmbed = new EmbedBuilder()
                                            .setColor('#FF0000')
                                            .setTitle('❌ Aucun résultat trouvé')
                                            .setDescription('Aucune piste ne correspond à votre recherche.\nEssayez de modifier votre requête.')
                                            .setFooter({ text: 'Laww Musique', iconURL: musicIcons.alertIcon });
                                    
                                        await modalSubmitInteraction.editReply({ embeds: [noResultsEmbed] });
                                        setTimeout(() => modalSubmitInteraction.deleteReply().catch(() => {}), 10000);
                                        buttonCollector.stop();
                                        setTimeout(() => playMsg.delete().catch(() => {}), 10000);
                                        return;
                                    }
                        
                                    const track = resolve.tracks[0];
                                    track.requester = {
                                        id: user.id,
                                        username: user.username,
                                        avatarURL: user.displayAvatarURL()
                                    };
                                    player.queue.add(track);
                        
                                    const embed = new EmbedBuilder()
                                        .setColor('#DC92FF')
                                        .setAuthor({ name: 'Piste ajoutée', iconURL: musicIcons.correctIcon })
                                        .setFooter({ text: `Demandé par : ${user.username}`, iconURL: user.displayAvatarURL() })
                                        .setDescription(`🎵 **${track.info.title}** a été ajoutée à la file d'attente.`);
                        
                                    await modalSubmitInteraction.editReply({ embeds: [embed] });
                                    setTimeout(() => modalSubmitInteraction.deleteReply().catch(() => {}), 10000);
                        
                                    if (!player.playing && !player.paused) player.play();
                                }
                                
                                try {
                                    await playMsg.edit({ components: [] });
                                    setTimeout(() => playMsg.delete().catch(() => {}), 10000);
                                } catch (editError) {
                                    console.error('Error cleaning up playMsg components:', editError);
                                }
                                buttonCollector.stop();
                            }
                        });

                        buttonCollector.on('end', async (collected, reason) => {
                            if (reason === 'time') {
                                const timeoutEmbed = new EmbedBuilder()
                                    .setColor('#FFD700')
                                    .setDescription('💡 Les 60 secondes sont écoulées !');
                                await playMsg.edit({ embeds: [timeoutEmbed], components: [] }).catch(() => {});
                                setTimeout(() => playMsg.delete().catch(() => {}), 10000);
                            } else {
                                try {
                                    await playMsg.edit({ components: [] }).catch(() => {});
                                } catch (e) {
                                    console.error("Error removing components on button collector end:", e);
                                }
                            }
                        });

                    } catch (error) {
                        console.error('Error in play interactive flow:', error);
                        await interaction.editReply({ content: '❌ Une erreur est survenue lors du lancement de la musique. Veuillez réessayer plus tard.' });
                        if (playMsg) {
                            setTimeout(() => playMsg.delete().catch(() => {}), 10000);
                        }
                    }
                    break;
                }
                
                case 'nowplaying': {
                    const player = await checkPlayerExists();
                    if (!player) return;
                    
                    const currentTrack = player.current;
                    if (!currentTrack) {
                        const noTrackEmbed = new EmbedBuilder()
                            .setColor('#FF0000')
                            .setTitle('❌ Aucune musique en cours')
                            .setDescription('Aucune piste n’est en cours de lecture.\nUtilisez `/music play` pour ajouter une musique à la file d’attente.')
                            .setFooter({ text: 'Laww Musique', iconURL: musicIcons.alertIcon });

                        const reply = await interaction.editReply({ embeds: [noTrackEmbed] });
                        setTimeout(() => reply.delete().catch(() => {}), 10000);
                        return;
                    }
                    
                    
                    const npEmbed = new EmbedBuilder()
                        .setColor('#DC92FF')
                        .setTitle('🎵 En cours de lecture')
                        .setDescription(`**[${currentTrack.info.title}](${currentTrack.info.uri})**`);
                    
                    if (currentTrack.info.artwork) {
                        npEmbed.setThumbnail(currentTrack.info.artwork);
                    }
                    
                    const reply = await interaction.editReply({ embeds: [npEmbed] });
                    setTimeout(() => reply.delete().catch(() => {}), 10000);
                    break;
                }

                case 'pause': {
                    const player = await checkPlayerExists();
                    if (!player) return;
                    
                    player.pause(true);
                    const reply = await interaction.editReply({ content: '⏸️ La musique a été mise en pause.' });
                    setTimeout(() => reply.delete().catch(() => {}), 10000);
                    break;
                }

                case 'resume': {
                    const player = await checkPlayerExists();
                    if (!player) return;
                    
                    player.pause(false);
                    const reply = await interaction.editReply({ content: '▶️ La musique a repris.' });
                    setTimeout(() => reply.delete().catch(() => {}), 10000);
                    break;
                }

                case 'shuffle': {
                    const player = await checkPlayerExists();
                    if (!player) return;
                    
                    player.queue.shuffle();
                    const reply = await interaction.editReply({ content: '🔀 La file d’attente a été mélangée.' });
                    setTimeout(() => reply.delete().catch(() => {}), 10000);
                    break;
                }

                case 'skip': {
                    const player = await checkPlayerExists();
                    if (!player) return;
                    
                    player.stop();
                    const reply = await interaction.editReply({ content: '⏭️ La musique a été passée.' });
                    setTimeout(() => reply.delete().catch(() => {}), 10000);
                    break;
                }

                case 'stop': {
                    const player = await checkPlayerExists();
                    if (!player) return;
                    
                    player.destroy();
                    const reply = await interaction.editReply({ content: '⏹️ La lecture a été arrêtée et la file d’attente a été vidée.' });
                    setTimeout(() => reply.delete().catch(() => {}), 10000);
                    break;
                }

                case 'queue': {
                    const player = await checkPlayerExists();
                    if (!player) return;
                    
                    const queue = player.queue;
                    if (!queue || queue.length === 0) {
                        await interaction.editReply({ content: '❌ La file d’attente est vide.' });
                        return;
                    }
                    
                    // Formater la file d'attente avec les numéros de piste et les titres des chansons
                    const formattedQueue = queue.map((track, i) => `${i + 1}. **${track.info.title}**`).join('\n');
                    
                    const queueEmbed = new EmbedBuilder()
                        .setColor('#DC92FF')
                        .setTitle('🎶 File d’attente actuelle')
                        .setDescription(formattedQueue);
                    
                    await interaction.editReply({ embeds: [queueEmbed] });
                    break;
                }

                case 'loop': {
                    const player = await checkPlayerExists();
                    if (!player) return;
                    
                    const mode = interaction.options.getString('mode');
                    
                    try {
                        player.setLoop(mode);
                        const reply = await interaction.editReply({ content: `🔄 Mode de boucle défini sur **${mode}**.` });
                        setTimeout(() => reply.delete().catch(() => {}), 10000);
                    } catch (error) {
                        console.error('Error setting loop mode:', error);
                        await interaction.editReply({ content: '❌ Échec de la configuration du mode de boucle.' });
                    }
                    break;
                }

                case 'remove': {
                    const player = await checkPlayerExists();
                    if (!player) return;
                    
                    const trackNumber = interaction.options.getInteger('track');
                    if (trackNumber < 1 || trackNumber > player.queue.length) {
                        await interaction.editReply({ content: '❌ Numéro de piste invalide.' });
                        return;
                    }
                    
                    const removedTrack = player.queue[trackNumber - 1];
                    player.queue.remove(trackNumber - 1);
                    
                    const reply = await interaction.editReply({ 
                        content: `🗑️ Piste n°${trackNumber} supprimée : **${removedTrack.info.title}** de la file d'attente.` 
                    });
                    setTimeout(() => reply.delete().catch(() => {}), 10000);
                    break;
                }

                case 'volume': {
                    const player = await checkPlayerExists();
                    if (!player) return;
                    
                    const volume = interaction.options.getInteger('level');
                    if (volume < 0 || volume > 100) {
                        await interaction.editReply({ content: '❌ Le volume doit être compris entre 0 et 100.' });
                        return;
                    }
                    
                    player.setVolume(volume);
                    const reply = await interaction.editReply({ content: `🔊 Volume réglé sur **${volume}%**.` });
                    setTimeout(() => reply.delete().catch(() => {}), 10000);
                    break;
                }

                case 'createplaylist': {
                    let createPlaylistMsg;
                    try {
                        const createButton = new ButtonBuilder()
                            .setCustomId('create-playlist-button')
                            .setLabel('Créer une playlist')
                            .setStyle(ButtonStyle.Primary);

                        const cancelButton = new ButtonBuilder()
                            .setCustomId('create-playlist-cancel')
                            .setLabel('❌ Annuler')
                            .setStyle(ButtonStyle.Danger);

                        const actionRow = new ActionRowBuilder().addComponents(createButton, cancelButton);

                        const embed = new EmbedBuilder()
                            .setColor('#DC92FF')
                            .setTitle('Créer une nouvelle playlist')
                            .setDescription('Cliquez sur le bouton ci-dessous pour créer une nouvelle playlist.')
                            .setFooter({ text: 'Laww Musique', iconURL: musicIcons.infoIcon });

                        createPlaylistMsg = await interaction.editReply({
                            embeds: [embed],
                            components: [actionRow],
                            fetchReply: true
                        });

                        const buttonCollector = createPlaylistMsg.createMessageComponentCollector({ time: 60000 }); // 60 seconds timeout

                        buttonCollector.on('collect', async (buttonInteraction) => {
                            if (buttonInteraction.user.id !== interaction.user.id) {
                                await buttonInteraction.reply({ content: '❌ Ce bouton ne t’est pas destiné.', flags: [PermissionFlagsBits.Ephemeral] });
                                return;
                            }

                            if (buttonInteraction.customId === 'create-playlist-cancel') {
                                await buttonInteraction.deferUpdate();
                                await createPlaylistMsg.edit({ content: '❌ Création de playlist annulée.', embeds: [], components: [] });
                                setTimeout(() => createPlaylistMsg.delete().catch(() => {}), 10000);
                                buttonCollector.stop();
                                return;
                            }

                            if (buttonInteraction.customId === 'create-playlist-button') {
                                const modal = new ModalBuilder()
                                    .setCustomId('create-playlist-modal')
                                    .setTitle('Nouvelle Playlist');

                                const nameInput = new TextInputBuilder()
                                    .setCustomId('playlistNameInput')
                                    .setLabel('Nom de la playlist')
                                    .setStyle(TextInputStyle.Short)
                                    .setPlaceholder('Ex: Ma Super Playlist')
                                    .setRequired(true);

                                const visibilityInput = new TextInputBuilder()
                                    .setCustomId('playlistVisibilityInput')
                                    .setLabel('Visibilité (publique ou privée)') // Updated label
                                    .setStyle(TextInputStyle.Short)
                                    .setPlaceholder('Ex: publique ou privée') // Updated placeholder
                                    .setRequired(true);

                                const firstActionRow = new ActionRowBuilder().addComponents(nameInput);
                                const secondActionRow = new ActionRowBuilder().addComponents(visibilityInput);
                                modal.addComponents(firstActionRow, secondActionRow);

                                await buttonInteraction.showModal(modal);

                                const modalSubmitInteraction = await buttonInteraction.awaitModalSubmit({
                                    filter: (modalInteraction) => modalInteraction.customId === 'create-playlist-modal' && modalInteraction.user.id === interaction.user.id,
                                    time: 300000 // 5 minutes for modal submission
                                }).catch(error => {
                                    console.error('Modal submission error or timeout:', error);
                                    if (createPlaylistMsg) {
                                        createPlaylistMsg.edit({ components: [] }).catch(() => {});
                                        setTimeout(() => createPlaylistMsg.delete().catch(() => {}), 10000);
                                    }
                                    return null;
                                });

                                if (!modalSubmitInteraction) {
                                    buttonCollector.stop();
                                    return;
                                }

                                try {
                                    await modalSubmitInteraction.deferReply({ ephemeral: false });
                                } catch (deferError) {
                                    if (deferError.code === 10062) {
                                        console.warn('Failed to defer modal submission: Unknown interaction. Attempting to send follow-up.');
                                        try {
                                            await interaction.followUp({ content: '❌ Une erreur est survenue lors du traitement de votre demande (interaction expirée). Veuillez réessayer.', ephemeral: true });
                                        } catch (followUpError) {
                                            console.error('Failed to send follow-up after defer error:', followUpError);
                                        }
                                        buttonCollector.stop();
                                        if (createPlaylistMsg) {
                                            createPlaylistMsg.edit({ components: [] }).catch(() => {});
                                            setTimeout(() => createPlaylistMsg.delete().catch(() => {}), 10000);
                                        }
                                        return;
                                    } else {
                                        throw deferError;
                                    }
                                }

                                const name = modalSubmitInteraction.fields.getTextInputValue('playlistNameInput');
                                const visibility = modalSubmitInteraction.fields.getTextInputValue('playlistVisibilityInput').toLowerCase();

                                // Updated validation to French words
                                if (visibility !== 'publique' && visibility !== 'privée') {
                                    await modalSubmitInteraction.editReply({ content: '❌ La visibilité doit être `publique` ou `privée`.' });
                                    setTimeout(() => modalSubmitInteraction.deleteReply().catch(() => {}), 10000);
                                    buttonCollector.stop();
                                    setTimeout(() => createPlaylistMsg.delete().catch(() => {}), 10000);
                                    return;
                                }

                                const existingPlaylist = await playlistCollection.findOne({ name, owner: userId });
                                if (existingPlaylist) {
                                    await modalSubmitInteraction.editReply({ content: `❌ Une playlist avec le nom **${name}** existe déjà.` });
                                    setTimeout(() => modalSubmitInteraction.deleteReply().catch(() => {}), 10000);
                                    buttonCollector.stop();
                                    setTimeout(() => createPlaylistMsg.delete().catch(() => {}), 10000);
                                    return;
                                }

                                await playlistCollection.insertOne({
                                    name,
                                    owner: userId,
                                    visibility,
                                    songs: []
                                });

                                const successEmbed = new EmbedBuilder()
                                    .setColor('#57F287')
                                    .setTitle('✅ Playlist créée')
                                    .setDescription(`La playlist **${name}** a été créée avec le statut **${visibility === 'publique' ? 'publique' : 'privée'}**.`); // Ensure display matches input

                                await modalSubmitInteraction.editReply({ embeds: [successEmbed] });
                                setTimeout(() => modalSubmitInteraction.deleteReply().catch(() => {}), 10000);

                                try {
                                    await createPlaylistMsg.edit({ components: [] });
                                    setTimeout(() => createPlaylistMsg.delete().catch(() => {}), 10000);
                                } catch (editError) {
                                    console.error('Error cleaning up createPlaylistMsg components:', editError);
                                }
                                buttonCollector.stop();
                            }
                        });

                        buttonCollector.on('end', async (collected, reason) => {
                            if (reason === 'time') {
                                const timeoutEmbed = new EmbedBuilder()
                                    .setColor('#FFD700')
                                    .setDescription('💡 Les 60 secondes sont écoulées !');
                                await createPlaylistMsg.edit({ embeds: [timeoutEmbed], components: [] }).catch(() => {});
                                setTimeout(() => createPlaylistMsg.delete().catch(() => {}), 10000);
                            } else {
                                try {
                                    await createPlaylistMsg.edit({ components: [] }).catch(() => {});
                                } catch (e) {
                                    console.error("Error removing components on button collector end:", e);
                                }
                            }
                        });

                    } catch (error) {
                        console.error('Error in createplaylist interactive flow:', error);
                        await interaction.editReply({ content: '❌ Une erreur est survenue lors de la création de la playlist. Veuillez réessayer plus tard.' });
                        if (createPlaylistMsg) {
                            setTimeout(() => createPlaylistMsg.delete().catch(() => {}), 10000);
                        }
                    }
                    break;
                }

                case 'playplaylist': {
                    let playlistSelectMsg; // Renommée pour plus de clarté
                    try {
                        if (!await checkVoiceChannel()) return;

                        const userPlaylists = await playlistCollection.find({ owner: userId }).toArray();
                        const publicPlaylists = await playlistCollection.find({ visibility: 'public', owner: { $ne: userId } }).toArray();
                        const allPlaylists = [...userPlaylists, ...publicPlaylists]; // Faute de frappe corrigée ici

                        if (allPlaylists.length === 0) {
                            await interaction.editReply({ content: `❌ Il n'y a aucune playlist disponible à jouer.` });
                            return;
                        }

                        const itemsPerPage = 25;
                        let playlistPage = 0;
                        const totalPlaylistPages = Math.ceil(allPlaylists.length / itemsPerPage);

                        const generatePlaylistMenu = (page) => {
                            const start = page * itemsPerPage;
                            const end = Math.min(start + itemsPerPage, allPlaylists.length);
                            const options = allPlaylists.slice(start, end).map((p) => ({
                                label: `${p.name} (${p.visibility === 'public' ? 'Publique' : 'Privée'})`.slice(0, 75),
                                value: p.name
                            }));

                            return new StringSelectMenuBuilder()
                                .setCustomId(`select-play-playlist-${page}`)
                                .setPlaceholder('🎵 Choisissez une playlist à jouer')
                                .addOptions(options);
                        };

                        const generateNavButtons = (prefix, page, total) => {
                            return new ActionRowBuilder().addComponents(
                                new ButtonBuilder()
                                    .setCustomId(`${prefix}-prev`)
                                    .setLabel('◀')
                                    .setStyle(ButtonStyle.Secondary)
                                    .setDisabled(page === 0),
                                new ButtonBuilder()
                                    .setCustomId(`${prefix}-next`)
                                    .setLabel('▶')
                                    .setStyle(ButtonStyle.Secondary)
                                    .setDisabled(page >= total - 1),
                                new ButtonBuilder()
                                    .setCustomId(`${prefix}-cancel`)
                                    .setLabel('❌ Annuler')
                                    .setStyle(ButtonStyle.Danger)
                            );
                        };

                        const playlistEmbed = new EmbedBuilder()
                            .setColor('#DC92FF')
                            .setTitle('Jouer une playlist')
                            .setDescription('Choisissez la playlist que vous souhaitez jouer.')
                            .setFooter({ text: 'Laww Musique', iconURL: musicIcons.infoIcon });

                        playlistSelectMsg = await interaction.editReply({
                            embeds: [playlistEmbed],
                            components: [
                                new ActionRowBuilder().addComponents(generatePlaylistMenu(playlistPage)),
                                generateNavButtons('playplaylist-nav', playlistPage, totalPlaylistPages)
                            ],
                            fetchReply: true
                        });

                        const playlistCollector = playlistSelectMsg.createMessageComponentCollector({ time: 60000 });

                        playlistCollector.on('collect', async (i) => {
                            if (i.user.id !== interaction.user.id) {
                                await i.reply({ content: '❌ Ce menu ne t’est pas destiné.', ephemeral: true });
                                return;
                            }
                            
                            // --- DÉBUT : LOGIQUE MODIFIÉE ---

                            // Logique du bouton Annuler
                            if (i.customId === 'playplaylist-nav-cancel') {
                                await i.deferUpdate(); // Confirmer l'interaction
                                await playlistSelectMsg.edit({ content: '❌ Lecture de playlist annulée.', embeds: [], components: [] });
                                setTimeout(() => playlistSelectMsg.delete().catch(() => {}), 10000);
                                playlistCollector.stop();
                                return;
                            }

                            // Logique des boutons de navigation
                            if (i.isButton()) {
                                await i.deferUpdate(); // Confirmer l'interaction
                                if (i.customId === 'playplaylist-nav-prev' && playlistPage > 0) playlistPage--;
                                if (i.customId === 'playplaylist-nav-next' && playlistPage < totalPlaylistPages - 1) playlistPage++;

                                const newEmbed = EmbedBuilder.from(playlistEmbed)
                                    .setFooter({ text: `Page ${playlistPage + 1} sur ${totalPlaylistPages}` });

                                try {
                                    await playlistSelectMsg.edit({
                                        embeds: [newEmbed],
                                        components: [
                                            new ActionRowBuilder().addComponents(generatePlaylistMenu(playlistPage)),
                                            generateNavButtons('playplaylist-nav', playlistPage, totalPlaylistPages)
                                        ]
                                    });
                                } catch (editError) {
                                    console.error('Erreur lors de la modification du message pour la pagination playplaylist:', editError);
                                }
                                return;
                            }

                            // Logique de sélection de la playlist
                            if (i.isStringSelectMenu() && i.customId.startsWith('select-play-playlist')) {
                                await i.deferUpdate(); // Confirmer l'interaction

                                const selectedPlaylistName = i.values[0];
                                const playlist = await playlistCollection.findOne({ name: selectedPlaylistName });

                                if (!playlist) {
                                    await playlistSelectMsg.edit({ content: `❌ La playlist **${selectedPlaylistName}** est introuvable.`, components: [] });
                                    setTimeout(() => playlistSelectMsg.delete().catch(() => {}), 10000);
                                    playlistCollector.stop();
                                    return;
                                }

                                if (playlist.visibility === 'private' && playlist.owner !== userId) {
                                    await playlistSelectMsg.edit({ content: `❌ Vous n'avez pas la permission de lire cette playlist privée.`, components: [] });
                                    setTimeout(() => playlistSelectMsg.delete().catch(() => {}), 10000);
                                    playlistCollector.stop();
                                    return;
                                }

                                if (playlist.songs.length === 0) {
                                    await playlistSelectMsg.edit({ content: `❌ Cette playlist est vide.`, components: [] });
                                    setTimeout(() => playlistSelectMsg.delete().catch(() => {}), 10000);
                                    playlistCollector.stop();
                                    return;
                                }

                                let player = await getOrCreatePlayer();
                                if (!player) {
                                    playlistCollector.stop();
                                    return;
                                }

                                let addedTracks = 0;
                                for (const song of playlist.songs) {
                                    try {
                                        // CORRECTIF : Utiliser i.user comme demandeur, pas l'utilisateur de l'interaction originale
                                        const resolve = await client.riffy.resolve({ query: song, requester: i.user });
                                        if (resolve.tracks.length > 0) {
                                            const track = resolve.tracks[0];
                                            track.requester = i.user; // CORRECTIF : Assigner le bon utilisateur à la piste
                                            player.queue.add(track);
                                            addedTracks++;
                                        }
                                    } catch (error) {
                                        console.warn(`Échec de la résolution de la piste : ${song}`, error);
                                    }
                                }

                                if (addedTracks === 0) {
                                    await playlistSelectMsg.edit({ content: `❌ Impossible de lire des musiques valides depuis la playlist **${selectedPlaylistName}**.` });
                                    setTimeout(() => playlistSelectMsg.delete().catch(() => {}), 10000);
                                    playlistCollector.stop();
                                    return;
                                }

                                const successEmbed = new EmbedBuilder()
                                    .setColor('#57F287')
                                    .setTitle('✅ Lecture de playlist')
                                    .setDescription(`🎵 Lecture de la playlist **${selectedPlaylistName}** avec **${addedTracks}** musique(s) !`);
                                
                                try {
                                    await playlistSelectMsg.edit({ embeds: [successEmbed], components: [] });
                                    setTimeout(() => playlistSelectMsg.delete().catch(() => {}), 10000);
                                } catch (editError) {
                                    console.error('Erreur lors de la modification du message pour le succès de playplaylist:', editError);
                                    // CORRECTIF : Utiliser i.followUp pour l'interaction de composant, pas interaction.followUp
                                    await i.followUp({ embeds: [successEmbed], flags: [PermissionFlagsBits.Ephemeral] }).catch(() => {});
                                }

                                if (!player.playing && !player.paused) {
                                    player.play();
                                }
                                playlistCollector.stop();
                            }
                            // --- FIN : LOGIQUE MODIFIÉE ---
                        });


                        playlistCollector.on('end', async (collected, reason) => {
                            if (reason === 'time') {
                                const timeoutEmbed = new EmbedBuilder()
                                    .setColor('#FFD700')
                                    .setDescription('💡 Les 60 secondes sont écoulées !');
                                await playlistSelectMsg.edit({ embeds: [timeoutEmbed], components: [] }).catch(() => {});
                                setTimeout(() => playlistSelectMsg.delete().catch(() => {}), 10000);
                            } else {
                                // Nettoyer les composants, sauf si l'action a réussi et les a déjà enlevés
                                const finalMsgState = await interaction.channel.messages.fetch(playlistSelectMsg.id).catch(() => null);
                                if (finalMsgState && finalMsgState.components.length > 0) {
                                    try { await playlistSelectMsg.edit({ components: [] }).catch(() => {}); } catch {}
                                }
                            }
                        });

                    } catch (error) {
                        console.error('Erreur dans le flux interactif de playplaylist:', error);
                        await interaction.editReply({ content: '❌ Une erreur est survenue lors de la lecture de la playlist. Veuillez réessayer plus tard.' });
                        if (playlistSelectMsg) {
                            setTimeout(() => playlistSelectMsg.delete().catch(() => {}), 10000);
                        }
                    }
                    break;
                }

                case 'viewmyplaylists': {
                    try {
                        const playlists = await playlistCollection.find({ owner: userId }).toArray();
                        if (playlists.length === 0) {
                            const reply = await interaction.editReply({ content: `❌ Vous n'avez aucune playlist enregistrée.` });
                            setTimeout(() => reply.delete().catch(() => {}), 10000);
                            return;
                        }

                        const embed = new EmbedBuilder()
                            .setColor('#3498db')
                            .setTitle('🎶 Vos playlists')
                            .setDescription(playlists.map(p => `- **${p.name}** (${p.visibility})`).join('\n'));

                        const reply = await interaction.editReply({ embeds: [embed] });
                        setTimeout(() => reply.delete().catch(() => {}), 10000);
                    } catch (error) {
                        console.error('Error viewing playlists:', error);
                        const reply = await interaction.editReply({ content: '❌ Échec de la récupération des playlists. Veuillez réessayer plus tard.' });
                        setTimeout(() => reply.delete().catch(() => {}), 10000);
                    }
                    break;
                }

                case 'viewmyplaylistsongs': {
                    try {
                        const playlistName = interaction.options.getString('name');
                        const playlist = await playlistCollection.findOne({ name: playlistName });
            
                        if (!playlist) {
                            const reply = await interaction.editReply({ content: `❌ La playlist **${playlistName}** est introuvable.` });
                            setTimeout(() => reply.delete().catch(() => {}), 10000);
                            return;
                        }
            
                        if (playlist.visibility === 'private' && playlist.owner !== userId) {
                            const reply = await interaction.editReply({ content: `❌ Vous n'avez pas la permission de voir cette playlist privée.` });
                            setTimeout(() => reply.delete().catch(() => {}), 10000);
                            return;
                        }
            
                        if (playlist.songs.length === 0) {
                            const reply = await interaction.editReply({ content: `❌ Cette playlist est vide.` });
                            setTimeout(() => reply.delete().catch(() => {}), 10000);
                            return;
                        }
            
                        const songList = playlist.songs.slice(0, 10).map((song, index) => `**${index + 1}.** ${song}`).join('\n');
            
                        const embed = new EmbedBuilder()
                            .setColor('#3498db')
                            .setTitle(`🎵 Musiques dans ${playlistName}`)
                            .setDescription(songList)
                            .setFooter({ text: playlist.songs.length > 10 ? `+ ${playlist.songs.length - 10} autres musiques...` : "Fin de la playlist" });
            
                        const reply = await interaction.editReply({ embeds: [embed] });
                        setTimeout(() => reply.delete().catch(() => {}), 10000);
                    } catch (error) {
                        console.error('Error viewing playlist songs:', error);
                        const reply = await interaction.editReply({ content: '❌ Échec de la récupération des musiques de la playlist. Veuillez réessayer plus tard.' });
                        setTimeout(() => reply.delete().catch(() => {}), 10000);
                    }
                    break;
                }

                case 'allplaylists': {
                    try {
                        const playlists = await playlistCollection.find({ visibility: 'public' }).toArray();
                        if (playlists.length === 0) {
                            const reply = await interaction.editReply({ content: `❌ Aucune playlist publique disponible.` });
                            setTimeout(() => reply.delete().catch(() => {}), 10000);
                            return;
                        }

                        const embed = new EmbedBuilder()
                            .setColor('#2ECC71')
                            .setTitle('🌍 Playlists Publiques')
                            .setDescription(playlists.map(p => `- **${p.name}** (Propriétaire : <@${p.owner}>)`).join('\n'));

                        const reply = await interaction.editReply({ embeds: [embed] });
                        setTimeout(() => reply.delete().catch(() => {}), 10000);
                    } catch (error) {
                        console.error('Error retrieving public playlists:', error);
                        const reply = await interaction.editReply({ content: '❌ Impossible de récupérer les playlists publiques. Veuillez réessayer plus tard.' });
                        setTimeout(() => reply.delete().catch(() => {}), 10000);
                    }
                    break;
                }

                case 'deletesong': {
                    let playlistSelectMsg;
                    try {
                        const userPlaylists = await playlistCollection.find({ owner: userId }).toArray();
                        if (userPlaylists.length === 0) {
                            await interaction.editReply({ content: `❌ Vous n'avez aucune playlist dans laquelle supprimer des musiques.` });
                            return;
                        }
                
                        const itemsPerPage = 25;
                        let playlistPage = 0;
                        const totalPlaylistPages = Math.ceil(userPlaylists.length / itemsPerPage);
                
                        const generatePlaylistMenu = (page) => {
                            const start = page * itemsPerPage;
                            const end = Math.min(start + itemsPerPage, userPlaylists.length);
                            return new StringSelectMenuBuilder()
                                .setCustomId(`select-delete-playlist-${page}`)
                                .setPlaceholder('🎵 Choisissez une playlist à modifier')
                                .addOptions(
                                    userPlaylists.slice(start, end).map((p, idx) => ({
                                        label: `${p.name} (${p.visibility})`.slice(0, 75),
                                        value: p.name
                                    }))
                                );
                        };
                
                        const generateNavButtons = (prefix, page, total) => {
                            return new ActionRowBuilder().addComponents(
                                new ButtonBuilder()
                                    .setCustomId(`${prefix}-prev`)
                                    .setLabel('◀')
                                    .setStyle(ButtonStyle.Secondary)
                                    .setDisabled(page === 0),
                                new ButtonBuilder()
                                    .setCustomId(`${prefix}-next`)
                                    .setLabel('▶')
                                    .setStyle(ButtonStyle.Secondary)
                                    .setDisabled(page >= total - 1),
                                new ButtonBuilder()
                                    .setCustomId(`${prefix}-cancel`)
                                    .setLabel('❌ Annuler')
                                    .setStyle(ButtonStyle.Danger)
                            );
                        };
                
                        const playlistEmbed = new EmbedBuilder()
                            .setColor('#DC92FF')
                            .setTitle('Supprimer une musique de playlist')
                            .setDescription('Choisissez la playlist de laquelle vous souhaitez supprimer une musique.')
                            .setFooter({ text: `Page ${playlistPage + 1} sur ${totalPlaylistPages}` });
                
                        playlistSelectMsg = await interaction.editReply({
                            embeds: [playlistEmbed],
                            components: [
                                new ActionRowBuilder().addComponents(generatePlaylistMenu(playlistPage)),
                                generateNavButtons('deletesongplaylist', playlistPage, totalPlaylistPages)
                            ],
                            fetchReply: true
                        });
                
                        const playlistCollector = playlistSelectMsg.createMessageComponentCollector({ time: 60000 });
                
                        playlistCollector.on('collect', async (i) => {
                            if (i.user.id !== interaction.user.id) {
                                await i.reply({ content: '❌ Ce menu ne t’est pas destiné.', flags: [PermissionFlagsBits.Ephemeral] });
                                return;
                            }
                            
                            await i.deferUpdate();
                
                            if (i.customId === 'deletesongplaylist-cancel') {
                                await playlistSelectMsg.edit({ content: '❌ Suppression de musique annulée.', embeds: [], components: [] });
                                setTimeout(() => playlistSelectMsg.delete().catch(() => {}), 10000);
                                playlistCollector.stop();
                                return;
                            }

                            if (i.isButton()) {
                                if (i.customId === 'deletesongplaylist-prev' && playlistPage > 0) playlistPage--;
                                if (i.customId === 'deletesongplaylist-next' && playlistPage < totalPlaylistPages - 1) playlistPage++;
                
                                const newEmbed = EmbedBuilder.from(playlistEmbed)
                                    .setFooter({ text: `Page ${playlistPage + 1} sur ${totalPlaylistPages}` });
                
                                try {
                                    await playlistSelectMsg.edit({
                                        embeds: [newEmbed],
                                        components: [
                                            new ActionRowBuilder().addComponents(generatePlaylistMenu(playlistPage)),
                                            generateNavButtons('deletesongplaylist', playlistPage, totalPlaylistPages)
                                        ]
                                    });
                                } catch (editError) {
                                    console.error('Error editing message for playlist pagination:', editError);
                                }
                                return;
                            }
                
                            if (i.customId.startsWith('select-delete-playlist')) {
                                const selectedPlaylistName = i.values[0];
                                const selectedPlaylist = userPlaylists.find(p => p.name === selectedPlaylistName);
                
                                if (!selectedPlaylist) {
                                    await playlistSelectMsg.edit({ content: '❌ Playlist introuvable.', components: [] });
                                    setTimeout(() => playlistSelectMsg.delete().catch(() => {}), 10000);
                                    playlistCollector.stop();
                                    return;
                                }
                
                                if (selectedPlaylist.songs.length === 0) {
                                    await playlistSelectMsg.edit({ content: `❌ La playlist **${selectedPlaylistName}** est vide. Il n'y a pas de musique à supprimer.`, components: [] });
                                    setTimeout(() => playlistSelectMsg.delete().catch(() => {}), 10000);
                                    playlistCollector.stop();
                                    return;
                                }
                                
                                playlistCollector.stop();

                                let songPage = 0;
                                const totalSongPages = Math.ceil(selectedPlaylist.songs.length / itemsPerPage);
                
                                const generateSongMenu = (page) => {
                                    const start = page * itemsPerPage;
                                    const end = Math.min(start + itemsPerPage, selectedPlaylist.songs.length);
                                    const options = selectedPlaylist.songs.slice(start, end).map((song, idx) => ({
                                        label: `${start + idx + 1}. ${song.slice(0, 75)}`,
                                        value: String(start + idx)
                                    }));

                                    return new StringSelectMenuBuilder()
                                        .setCustomId(`select-delete-song-${page}`)
                                        .setPlaceholder('🎵 Choisissez la ou les musiques à supprimer')
                                        .setMinValues(1)
                                        .setMaxValues(options.length > 0 ? options.length : 1)
                                        .addOptions(options);
                                };
                
                                const songEmbed = new EmbedBuilder()
                                    .setColor('#DC92FF')
                                    .setTitle(`Supprimer une ou plusieurs musiques de **${selectedPlaylistName}**`)
                                    .setDescription('Choisissez la ou les musiques que vous souhaitez supprimer.')
                                    .setFooter({ text: `Page ${songPage + 1} sur ${totalSongPages}` });
                                
                                try {
                                    await playlistSelectMsg.edit({ // Edit the original message
                                        embeds: [songEmbed],
                                        components: [
                                            new ActionRowBuilder().addComponents(generateSongMenu(songPage)),
                                            generateNavButtons('deletesongtrack', songPage, totalSongPages)
                                        ]
                                    });
                                } catch (editError) {
                                    console.error('Error editing message for song selection:', editError);
                                    setTimeout(() => playlistSelectMsg.delete().catch(() => {}), 10000);
                                    return;
                                }
                
                                const songCollector = playlistSelectMsg.createMessageComponentCollector({ time: 60000 });
                
                                songCollector.on('collect', async (j) => {
                                    if (j.user.id !== interaction.user.id) {
                                        await j.reply({ content: '❌ Ce menu ne t’est pas destiné.', flags: [PermissionFlagsBits.Ephemeral] });
                                        return;
                                    }

                                    await j.deferUpdate();
                
                                    if (j.customId === 'deletesongtrack-cancel') {
                                        await playlistSelectMsg.edit({ content: '❌ Suppression de musique annulée.', embeds: [], components: [] });
                                        setTimeout(() => playlistSelectMsg.delete().catch(() => {}), 10000);
                                        songCollector.stop();
                                        return;
                                    }
                
                                    if (j.isButton()) {
                                        if (j.customId === 'deletesongtrack-prev' && songPage > 0) songPage--;
                                        if (j.customId === 'deletesongtrack-next' && songPage < totalSongPages - 1) songPage++;
                
                                        const updatedEmbed = EmbedBuilder.from(songEmbed)
                                            .setFooter({ text: `Page ${songPage + 1} sur ${totalSongPages}` });
                
                                        try {
                                            await playlistSelectMsg.edit({
                                                embeds: [updatedEmbed],
                                                components: [
                                                    new ActionRowBuilder().addComponents(generateSongMenu(songPage)),
                                                    generateNavButtons('deletesongtrack', songPage, totalSongPages)
                                                ]
                                            });
                                        } catch (editError) {
                                            console.error('Error editing message for song pagination:', editError);
                                        }
                                        return;
                                    }
                
                                    if (j.customId.startsWith('select-delete-song')) {
                                        const selectedSongIndices = j.values.map(index => parseInt(index)).sort((a, b) => b - a);
                                        let deletedSongs = [];
                                        let notFoundSongsCount = 0;
                                        
                                        for (const index of selectedSongIndices) {
                                            if (index >= 0 && index < selectedPlaylist.songs.length) {
                                                const removedSong = selectedPlaylist.songs.splice(index, 1)[0];
                                                deletedSongs.push(removedSong);
                                            } else {
                                                notFoundSongsCount++;
                                            }
                                        }

                                        await playlistCollection.updateOne(
                                            { name: selectedPlaylistName, owner: userId },
                                            { $set: { songs: selectedPlaylist.songs } }
                                        );
                
                                        let description = '';
                                        if (deletedSongs.length > 0) {
                                            description += `✅ **${deletedSongs.length}** musique(s) supprimée(s) de **${selectedPlaylistName}** :\n- ${deletedSongs.join('\n- ')}`;
                                        }
                                        if (notFoundSongsCount > 0) {
                                            if (description) description += '\n';
                                            description += `⚠️ **${notFoundSongsCount}** musique(s) n'ont pas pu être supprimées (indices invalides ou déjà supprimées).`;
                                        }
                                        if (deletedSongs.length === 0 && notFoundSongsCount === 0) {
                                            description = '❌ Aucune musique n\'a été supprimée.';
                                        }

                                        const successEmbed = new EmbedBuilder()
                                            .setColor('#57F287')
                                            .setTitle('Opération de suppression terminée')
                                            .setDescription(description);
                
                                        try {
                                            await playlistSelectMsg.edit({ embeds: [successEmbed], components: [] });
                                            setTimeout(() => playlistSelectMsg.delete().catch(() => {}), 10000);
                                        } catch (editError) {
                                            console.error('Error editing message for success:', editError);
                                            await interaction.followUp({ embeds: [successEmbed], flags: [PermissionFlagsBits.Ephemeral] }).catch(() => {});
                                        }
                                        songCollector.stop();
                                    }
                                });
                
                                songCollector.on('end', async (collected, reason) => {
                                    if (reason === 'time') {
                                        const timeoutEmbed = new EmbedBuilder()
                                            .setColor('#FFD700')
                                            .setDescription('💡 Les 60 secondes sont écoulées !');
                                        await playlistSelectMsg.edit({ embeds: [timeoutEmbed], components: [] }).catch(() => {});
                                        setTimeout(() => playlistSelectMsg.delete().catch(() => {}), 10000);
                                    } else {
                                        try { await playlistSelectMsg.edit({ components: [] }).catch(() => {}); } catch {}
                                    }
                                });
                            }
                        });
                
                        playlistCollector.on('end', async (collected, reason) => {
                            if (reason === 'time') {
                                const timeoutEmbed = new EmbedBuilder()
                                    .setColor('#FFD700')
                                    .setDescription('💡 Les 60 secondes sont écoulées !');
                                await playlistSelectMsg.edit({ embeds: [timeoutEmbed], components: [] }).catch(() => {});
                                setTimeout(() => playlistSelectMsg.delete().catch(() => {}), 10000);
                            } else {
                                try { await playlistSelectMsg.edit({ components: [] }).catch(() => {}); } catch {}
                            }
                        });
                
                    } catch (error) {
                        console.error('Error in deletesong interactive flow:', error);
                        await interaction.editReply({ content: '❌ Une erreur est survenue lors de la suppression de la musique. Veuillez réessayer plus tard.' });
                        if (playlistSelectMsg) {
                            setTimeout(() => playlistSelectMsg.delete().catch(() => {}), 10000);
                        }
                    }
                    break;
                }

                case 'move': {
                    let trackSelectMsg; // Renamed from 'msg'
                    const player = await checkPlayerExists();
                    if (!player) return;

                    const queue = player.queue;
                    const {
                        StringSelectMenuBuilder,
                        ActionRowBuilder,
                        ComponentType,
                        ButtonBuilder,
                        ButtonStyle,
                        EmbedBuilder
                    } = require('discord.js');

                    if (queue.length <= 1) {
                        const embed = new EmbedBuilder()
                            .setColor('#FF0000')
                            .setDescription('❌ Il n’y a pas assez de musiques dans la file d’attente pour effectuer un déplacement.');

                        const reply = await interaction.editReply({ embeds: [embed] });
                        setTimeout(() => reply.delete().catch(() => {}), 10000);
                        return;
                    }

                    const itemsPerPage = 25;
                    let trackPage = 0;
                    const trackPages = Math.ceil(queue.length / itemsPerPage);

                    const generateTrackMenu = (page) => {
                        const start = page * itemsPerPage;
                        const end = Math.min(start + itemsPerPage, queue.length);
                        return new StringSelectMenuBuilder()
                            .setCustomId(`select-track-${page}`)
                            .setPlaceholder('🎵 Choisissez la musique à déplacer')
                            .addOptions(
                                queue.slice(start, end).map((track, idx) => ({
                                    label: `${start + idx + 1}. ${track.info.title.slice(0, 75)}`,
                                    value: String(start + idx)
                                }))
                            );
                    };

                    const generatePositionMenu = (page) => {
                        const start = page * itemsPerPage;
                        const end = Math.min(start + itemsPerPage, queue.length);
                        return new StringSelectMenuBuilder()
                            .setCustomId(`select-position-${page}`)
                            .setPlaceholder('📍 Nouvelle position')
                            .addOptions(
                                queue.slice(start, end).map((_, idx) => ({
                                    label: `Position ${start + idx + 1}`,
                                    value: String(start + idx)
                                }))
                            );
                    };

                    const generateNavButtons = (prefix, page, total) => {
                        return new ActionRowBuilder().addComponents(
                            new ButtonBuilder()
                                .setCustomId(`${prefix}-prev`)
                                .setLabel('◀')
                                .setStyle(ButtonStyle.Secondary)
                                .setDisabled(page === 0),
                            new ButtonBuilder()
                                .setCustomId(`${prefix}-next`)
                                .setLabel('▶')
                                .setStyle(ButtonStyle.Secondary)
                                .setDisabled(page >= total - 1),
                                new ButtonBuilder()
                                .setCustomId(`${prefix}-cancel`)
                                .setLabel('❌ Annuler')
                                .setStyle(ButtonStyle.Danger)
                        );
                    };

                    const embed = new EmbedBuilder()
                        .setColor('#DC92FF')
                        .setTitle('Déplacement de musique')
                        .setDescription(`🎵 Sélectionnez la musique à déplacer.`)
                        .setFooter({ text: `Page ${trackPage + 1} sur ${trackPages}` });

                    trackSelectMsg = await interaction.editReply({
                        embeds: [embed],
                        components: [
                            new ActionRowBuilder().addComponents(generateTrackMenu(trackPage)),
                            generateNavButtons('track', trackPage, trackPages)
                        ],
                        fetchReply: true
                    });

                    const mainCollector = trackSelectMsg.createMessageComponentCollector({ time: 60000 });

                    mainCollector.on('collect', async (i) => {
                        if (i.user.id !== interaction.user.id) return i.reply({ content: '❌ Ce menu ne t’est pas destiné.', flags: [PermissionFlagsBits.Ephemeral] });

                        if (i.customId === 'track-cancel') {
                            await i.update({ content: '❌ Déplacement annulé.', embeds: [], components: [] });
                            setTimeout(() => trackSelectMsg.delete().catch(() => {}), 10000);
                            mainCollector.stop();
                            return;
                        }

                        if (i.isButton()) {
                            if (i.customId === 'track-prev' && trackPage > 0) trackPage--;
                            if (i.customId === 'track-next' && trackPage < trackPages - 1) trackPage++;

                            const newEmbed = EmbedBuilder.from(embed)
                                .setFooter({ text: `Page ${trackPage + 1} sur ${trackPages}` });

                            await i.update({
                                embeds: [newEmbed],
                                components: [
                                    new ActionRowBuilder().addComponents(generateTrackMenu(trackPage)),
                                    generateNavButtons('track', trackPage, trackPages)
                                ]
                            });
                            return;
                        }

                        if (i.customId.startsWith('select-track')) {
                            const fromIndex = parseInt(i.values[0]);
                            const selectedTrack = queue[fromIndex];
                            if (!selectedTrack) {
                                await i.update({ content: '❌ Cette musique n’existe plus.', components: [] });
                                setTimeout(() => trackSelectMsg.delete().catch(() => {}), 10000);
                                return;
                            }

                            mainCollector.stop();

                            let posPage = 0;
                            const posPages = Math.ceil(queue.length / itemsPerPage);

                            const posEmbed = new EmbedBuilder()
                                .setColor('#DC92FF')
                                .setTitle('Nouvelle position')
                                .setDescription(`📦 **${selectedTrack.info.title}**\nChoisissez sa nouvelle position.`)
                                .setFooter({ text: `Page ${posPage + 1} sur ${posPages}` });
                            
                            try {
                                await trackSelectMsg.edit({ // Edit the original message
                                    embeds: [posEmbed],
                                    components: [
                                        new ActionRowBuilder().addComponents(generatePositionMenu(posPage)),
                                        generateNavButtons('pos', posPage, posPages)
                                    ]
                                });
                            } catch (editError) {
                                console.error('Error editing message for position selection:', editError);
                                setTimeout(() => trackSelectMsg.delete().catch(() => {}), 10000);
                                return;
                            }

                            const posCollector = trackSelectMsg.createMessageComponentCollector({ time: 60000 });

                            posCollector.on('collect', async (j) => {
                                if (j.user.id !== interaction.user.id) return j.reply({ content: '❌ Ce menu ne t’est pas destiné.', flags: [PermissionFlagsBits.Ephemeral] });

                                if (j.customId === 'pos-cancel') {
                                    await j.update({ content: '❌ Déplacement annulé.', embeds: [], components: [] });
                                    setTimeout(() => trackSelectMsg.delete().catch(() => {}), 10000);
                                    posCollector.stop();
                                    return;
                                }

                                if (j.isButton()) {
                                    if (j.customId === 'pos-prev' && posPage > 0) posPage--;
                                    if (j.customId === 'pos-next' && posPage < posPages - 1) posPage++;

                                    const updatedEmbed = EmbedBuilder.from(posEmbed)
                                        .setFooter({ text: `Page ${posPage + 1} sur ${posPages}` });

                                    await j.update({
                                        embeds: [updatedEmbed],
                                        components: [
                                            new ActionRowBuilder().addComponents(generatePositionMenu(posPage)),
                                            generateNavButtons('pos', posPage, posPages)
                                        ]
                                    });
                                    return;
                                }

                                if (j.customId.startsWith('select-position')) {
                                    const toIndex = parseInt(j.values[0]);

                                    if (!queue[fromIndex]) {
                                        await j.update({ content: `❌ Cette musique a été retirée.`, embeds: [], components: [] });
                                        setTimeout(() => trackSelectMsg.delete().catch(() => {}), 10000);
                                        return;
                                    }

                                    const track = queue[fromIndex];
                                    if (fromIndex === toIndex) {
                                        await j.update({
                                            content: '⚠️ Même position choisie. Aucun changement effectué.',
                                            embeds: [],
                                            components: []
                                        });
                                        setTimeout(() => trackSelectMsg.delete().catch(() => {}), 10000);
                                        return;
                                    }

                                    queue.splice(fromIndex, 1);
                                    queue.splice(toIndex, 0, track);

                                    const resultEmbed = new EmbedBuilder()
                                        .setColor('#57F287')
                                        .setTitle('✅ Déplacement effectué')
                                        .setDescription(`**${track.info.title}** déplacée de la position ${fromIndex + 1} à ${toIndex + 1}.`);

                                    await j.update({ embeds: [resultEmbed], components: [] });
                                    setTimeout(() => trackSelectMsg.delete().catch(() => {}), 10000);
                                    posCollector.stop();
                                }
                            });

                            posCollector.on('end', async (collected, reason) => {
                                if (reason === 'time') {
                                    const timeoutEmbed = new EmbedBuilder()
                                        .setColor('#FFD700')
                                        .setDescription('💡 Les 60 secondes sont écoulées !');
                                    await trackSelectMsg.edit({ embeds: [timeoutEmbed], components: [] }).catch(() => {});
                                    setTimeout(() => trackSelectMsg.delete().catch(() => {}), 10000);
                                } else {
                                    try { await trackSelectMsg.edit({ components: [] }).catch(() => {}); } catch {}
                                }
                            });
                        }
                    });

                    mainCollector.on('end', async (collected, reason) => {
                        if (reason === 'time') {
                            const timeoutEmbed = new EmbedBuilder()
                                .setColor('#FFD700')
                                .setDescription('💡 Les 60 secondes sont écoulées !');
                            await trackSelectMsg.edit({ embeds: [timeoutEmbed], components: [] }).catch(() => {});
                            setTimeout(() => trackSelectMsg.delete().catch(() => {}), 10000);
                        } else {
                            try { await trackSelectMsg.edit({ components: [] }).catch(() => {}); } catch {}
                        }
                    });

                    break;
                }

                case 'deleteplaylist': {
                    let playlistSelectMsg;
                    try {
                        const userPlaylists = await playlistCollection.find({ owner: userId }).toArray();
                        if (userPlaylists.length === 0) {
                            await interaction.editReply({ content: `❌ Vous n'avez aucune playlist à supprimer.` });
                            return;
                        }
                
                        const itemsPerPage = 25;
                        let playlistPage = 0;
                        const totalPlaylistPages = Math.ceil(userPlaylists.length / itemsPerPage);
                
                        const generatePlaylistMenu = (page) => {
                            const start = page * itemsPerPage;
                            const end = Math.min(start + itemsPerPage, userPlaylists.length);
                            const options = userPlaylists.slice(start, end).map((p, idx) => ({
                                label: `${p.name} (${p.visibility})`.slice(0, 75),
                                value: p.name
                            }));

                            return new StringSelectMenuBuilder()
                                .setCustomId(`select-delete-playlist-main-${page}`)
                                .setPlaceholder('🎵 Choisissez la ou les playlists à supprimer')
                                .setMinValues(1)
                                .setMaxValues(options.length > 0 ? options.length : 1)
                                .addOptions(options);
                        };
                
                        const generateNavButtons = (prefix, page, total) => {
                            return new ActionRowBuilder().addComponents(
                                new ButtonBuilder()
                                    .setCustomId(`${prefix}-prev`)
                                    .setLabel('◀')
                                    .setStyle(ButtonStyle.Secondary)
                                    .setDisabled(page === 0),
                                new ButtonBuilder()
                                    .setCustomId(`${prefix}-next`)
                                    .setLabel('▶')
                                    .setStyle(ButtonStyle.Secondary)
                                    .setDisabled(page >= total - 1),
                                new ButtonBuilder()
                                    .setCustomId(`${prefix}-cancel`)
                                    .setLabel('❌ Annuler')
                                    .setStyle(ButtonStyle.Danger)
                            );
                        };
                
                        const playlistEmbed = new EmbedBuilder()
                            .setColor('#DC92FF')
                            .setTitle('Supprimer une ou plusieurs playlists')
                            .setDescription('Choisissez la ou les playlists que vous souhaitez supprimer.')
                            .setFooter({ text: `Page ${playlistPage + 1} sur ${totalPlaylistPages}` });
                
                        playlistSelectMsg = await interaction.editReply({
                            embeds: [playlistEmbed],
                            components: [
                                new ActionRowBuilder().addComponents(generatePlaylistMenu(playlistPage)),
                                generateNavButtons('deleteplaylist-nav', playlistPage, totalPlaylistPages)
                            ],
                            fetchReply: true
                        });
                
                        const playlistCollector = playlistSelectMsg.createMessageComponentCollector({ time: 60000 });
                
                        playlistCollector.on('collect', async (i) => {
                            if (i.user.id !== interaction.user.id) {
                                await i.reply({ content: '❌ Ce menu ne t’est pas destiné.', flags: [PermissionFlagsBits.Ephemeral] });
                                return;
                            }
                            
                            await i.deferUpdate();
                
                            if (i.customId === 'deleteplaylist-nav-cancel') {
                                await playlistSelectMsg.edit({ content: '❌ Suppression de playlist annulée.', embeds: [], components: [] });
                                setTimeout(() => playlistSelectMsg.delete().catch(() => {}), 10000);
                                playlistCollector.stop();
                                return;
                            }
                
                            if (i.isButton()) {
                                if (i.customId === 'deleteplaylist-nav-prev' && playlistPage > 0) playlistPage--;
                                if (i.customId === 'deleteplaylist-nav-next' && playlistPage < totalPlaylistPages - 1) playlistPage++;
                
                                const newEmbed = EmbedBuilder.from(playlistEmbed)
                                    .setFooter({ text: `Page ${playlistPage + 1} sur ${totalPlaylistPages}` });
                
                                try {
                                    await playlistSelectMsg.edit({
                                        embeds: [newEmbed],
                                        components: [
                                            new ActionRowBuilder().addComponents(generatePlaylistMenu(playlistPage)),
                                            generateNavButtons('deleteplaylist-nav', playlistPage, totalPlaylistPages)
                                        ]
                                    });
                                } catch (editError) {
                                    console.error('Error editing message for playlist pagination:', editError);
                                }
                                return;
                            }
                
                            if (i.customId.startsWith('select-delete-playlist-main')) {
                                const selectedPlaylistNames = i.values;
                                let deletedCount = 0;
                                let notFoundCount = 0;
                                
                                for (const playlistName of selectedPlaylistNames) {
                                    const playlist = await playlistCollection.findOne({ name: playlistName, owner: userId });
                                    
                                    if (playlist) {
                                        await playlistCollection.deleteOne({ name: playlistName, owner: userId });
                                        deletedCount++;
                                    } else {
                                        notFoundCount++;
                                    }
                                }
                                
                                let description = '';
                                if (deletedCount > 0) {
                                    description += `✅ **${deletedCount}** playlist(s) supprimée(s) avec succès.`;
                                }
                                if (notFoundCount > 0) {
                                    if (description) description += '\n';
                                    description += `⚠️ **${notFoundCount}** playlist(s) n'ont pas été trouvées ou ne vous appartiennent pas.`;
                                }
                                if (deletedCount === 0 && notFoundCount === 0) {
                                    description = '❌ Aucune playlist n\'a été supprimée.';
                                }


                                const successEmbed = new EmbedBuilder()
                                    .setColor('#57F287')
                                    .setTitle('Opération de suppression terminée')
                                    .setDescription(description);
                
                                try {
                                    await playlistSelectMsg.edit({ embeds: [successEmbed], components: [] });
                                    setTimeout(() => playlistSelectMsg.delete().catch(() => {}), 10000);
                                } catch (editError) {
                                    console.error('Error editing message for success:', editError);
                                    await interaction.followUp({ embeds: [successEmbed], flags: [PermissionFlagsBits.Ephemeral] }).catch(() => {});
                                }
                                playlistCollector.stop();
                            }
                        });
                
                        playlistCollector.on('end', async (collected, reason) => {
                            if (reason === 'time') {
                                const timeoutEmbed = new EmbedBuilder()
                                    .setColor('#FFD700')
                                    .setDescription('💡 Les 60 secondes sont écoulées !');
                                await playlistSelectMsg.edit({ embeds: [timeoutEmbed], components: [] }).catch(() => {});
                                setTimeout(() => playlistSelectMsg.delete().catch(() => {}), 10000);
                            } else {
                                try { await playlistSelectMsg.edit({ components: [] }).catch(() => {}); } catch {}
                            }
                        });
                
                    } catch (error) {
                        console.error('Error in deleteplaylist interactive flow:', error);
                        await interaction.editReply({ content: '❌ Une erreur est survenue lors de la suppression de la playlist. Veuillez réessayer plus tard.' });
                        if (playlistSelectMsg) {
                            setTimeout(() => playlistSelectMsg.delete().catch(() => {}), 10000);
                        }
                    }
                    break;
                }

                case 'autoplay': {
                    if (!await checkVoiceChannel()) return;
                    
                    // Create buttons for Autoplay
                    const enableButton = new ButtonBuilder()
                        .setCustomId('autoplay-enable')
                        .setLabel('Activer')
                        .setStyle(ButtonStyle.Success);

                    const disableButton = new ButtonBuilder()
                        .setCustomId('autoplay-disable')
                        .setLabel('Désactiver')
                        .setStyle(ButtonStyle.Danger);

                    const actionRow = new ActionRowBuilder().addComponents(enableButton, disableButton);

                    const autoplayEmbed = new EmbedBuilder()
                        .setColor('#DC92FF')
                        .setTitle('Gestion de l\'Autoplay')
                        .setDescription('Choisissez si vous souhaitez activer ou désactiver la lecture automatique.')
                        .setFooter({ text: 'Laww Musique', iconURL: musicIcons.infoIcon });

                    const replyMsg = await interaction.editReply({
                        embeds: [autoplayEmbed],
                        components: [actionRow],
                        fetchReply: true
                    });

                    const buttonCollector = replyMsg.createMessageComponentCollector({ time: 60000 }); // 60 seconds timeout

                    buttonCollector.on('collect', async (buttonInteraction) => {
                        if (buttonInteraction.user.id !== interaction.user.id) {
                            await buttonInteraction.reply({ content: '❌ Ce bouton ne t’est pas destiné.', flags: [PermissionFlagsBits.Ephemeral] });
                            return;
                        }

                        await buttonInteraction.deferUpdate(); // Defer the button interaction

                        let enableAutoplay = false;
                        if (buttonInteraction.customId === 'autoplay-enable') {
                            enableAutoplay = true;
                        } else if (buttonInteraction.customId === 'autoplay-disable') {
                            enableAutoplay = false;
                        }

                        try {
                            await autoplayCollection.updateOne(
                                { guildId },
                                { $set: { autoplay: enableAutoplay } },
                                { upsert: true }
                            );
                        
                            const confirmationEmbed = new EmbedBuilder()
                                .setColor('#57F287')
                                .setDescription(`✅ L'autoplay est maintenant **${enableAutoplay ? 'activé' : 'désactivé'}**.`);
                        
                            await replyMsg.edit({ embeds: [confirmationEmbed], components: [] });
                            setTimeout(() => replyMsg.delete().catch(() => {}), 10000);
                            
                            // Mettre à jour le lecteur s'il existe
                            const player = client.riffy.players.get(guildId);
                            if (player) {
                                player.autoplay = enableAutoplay;
                            }
                        } catch (error) {
                            console.error('Error setting autoplay:', error);
                            const errorEmbed = new EmbedBuilder()
                                .setColor('#FF0000')
                                .setDescription('❌ Échec de la configuration de l’autoplay. Veuillez réessayer plus tard.');
                            await replyMsg.edit({ embeds: [errorEmbed], components: [] });
                            setTimeout(() => replyMsg.delete().catch(() => {}), 10000);
                        }
                        buttonCollector.stop(); // Stop the collector after a button is pressed
                    });

                    buttonCollector.on('end', async (collected, reason) => {
                        if (reason === 'time') {
                            const timeoutEmbed = new EmbedBuilder()
                                .setColor('#FFD700')
                                .setDescription('💡 Les 60 secondes sont écoulées !');
                            await replyMsg.edit({ embeds: [timeoutEmbed], components: [] }).catch(() => {});
                            setTimeout(() => replyMsg.delete().catch(() => {}), 10000);
                        } else {
                            try {
                                await replyMsg.edit({ components: [] }).catch(() => {});
                            } catch (e) {
                                console.error("Error removing components on autoplay button collector end:", e);
                            }
                        }
                    });
                    break;
                }

                case 'addsong': {
                    let playlistSelectMsg; // Message pour la sélection de la playlist
                    try {
                        const userPlaylists = await playlistCollection.find({ owner: userId }).toArray();
                        if (userPlaylists.length === 0) {
                            await interaction.editReply({ content: `❌ Vous n'avez aucune playlist à laquelle ajouter des musiques. Créez-en une avec \`/music createplaylist\`.` });
                            return;
                        }

                        const itemsPerPage = 25;
                        let playlistPage = 0;
                        const totalPlaylistPages = Math.ceil(userPlaylists.length / itemsPerPage);

                        const generatePlaylistMenu = (page) => {
                            const start = page * itemsPerPage;
                            const end = Math.min(start + itemsPerPage, userPlaylists.length);
                            const options = userPlaylists.slice(start, end).map((p) => ({
                                label: `${p.name} (${p.visibility === 'public' ? 'Publique' : 'Privée'})`.slice(0, 75),
                                value: p.name
                            }));

                            return new StringSelectMenuBuilder()
                                .setCustomId(`select-addsong-playlist-${page}`)
                                .setPlaceholder('🎵 Choisissez la playlist pour ajouter une musique')
                                .addOptions(options);
                        };

                        const generateNavButtons = (prefix, page, total) => {
                            return new ActionRowBuilder().addComponents(
                                new ButtonBuilder()
                                    .setCustomId(`${prefix}-prev`)
                                    .setLabel('◀')
                                    .setStyle(ButtonStyle.Secondary)
                                    .setDisabled(page === 0),
                                new ButtonBuilder()
                                    .setCustomId(`${prefix}-next`)
                                    .setLabel('▶')
                                    .setStyle(ButtonStyle.Secondary)
                                    .setDisabled(page >= total - 1),
                                new ButtonBuilder()
                                    .setCustomId(`${prefix}-cancel`)
                                    .setLabel('❌ Annuler')
                                    .setStyle(ButtonStyle.Danger)
                            );
                        };

                        const playlistEmbed = new EmbedBuilder()
                            .setColor('#DC92FF')
                            .setTitle('Ajouter une musique à une playlist')
                            .setDescription('Choisissez la playlist à laquelle vous souhaitez ajouter une musique.')
                            .setFooter({ text: 'Laww Musique', iconURL: musicIcons.infoIcon });

                        playlistSelectMsg = await interaction.editReply({
                            embeds: [playlistEmbed],
                            components: [
                                new ActionRowBuilder().addComponents(generatePlaylistMenu(playlistPage)),
                                generateNavButtons('addsong-playlist-nav', playlistPage, totalPlaylistPages)
                            ],
                            fetchReply: true
                        });

                        const playlistCollector = playlistSelectMsg.createMessageComponentCollector({ time: 60000 });

                        playlistCollector.on('collect', async (i) => {
                            if (i.user.id !== interaction.user.id) {
                                await i.reply({ content: '❌ Ce menu ne t’est pas destiné.', flags: [PermissionFlagsBits.Ephemeral] });
                                return;
                            }

                            if (i.customId === 'addsong-playlist-nav-cancel') {
                                await playlistSelectMsg.edit({ content: '❌ Ajout de musique annulé.', embeds: [], components: [] });
                                setTimeout(() => playlistSelectMsg.delete().catch(() => {}), 10000);
                                playlistCollector.stop();
                                return;
                            }

                            if (i.isButton()) {
                                await i.deferUpdate();
                                if (i.customId === 'addsong-playlist-nav-prev' && playlistPage > 0) playlistPage--;
                                if (i.customId === 'addsong-playlist-nav-next' && playlistPage < totalPlaylistPages - 1) playlistPage++;

                                const newEmbed = EmbedBuilder.from(playlistEmbed)
                                    .setFooter({ text: `Page ${playlistPage + 1} sur ${totalPlaylistPages}` });

                                try {
                                    await playlistSelectMsg.edit({
                                        embeds: [newEmbed],
                                        components: [
                                            new ActionRowBuilder().addComponents(generatePlaylistMenu(playlistPage)),
                                            generateNavButtons('addsong-playlist-nav', playlistPage, totalPlaylistPages)
                                        ]
                                    });
                                } catch (editError) {
                                    console.error('Error editing message for addsong playlist pagination:', editError);
                                }
                                return;
                            }

                            if (i.customId.startsWith('select-addsong-playlist')) {
                                const selectedPlaylistName = i.values[0];
                                const selectedPlaylist = userPlaylists.find(p => p.name === selectedPlaylistName);

                                if (!selectedPlaylist) {
                                    await playlistSelectMsg.edit({ content: '❌ Playlist introuvable.', components: [] });
                                    setTimeout(() => playlistSelectMsg.delete().catch(() => {}), 10000);
                                    playlistCollector.stop();
                                    return;
                                }

                                if (selectedPlaylist.owner !== userId && selectedPlaylist.visibility === 'private') {
                                    await playlistSelectMsg.edit({ content: `❌ Vous n’avez pas la permission d’ajouter des musiques à cette playlist privée.`, components: [] });
                                    setTimeout(() => playlistSelectMsg.delete().catch(() => {}), 10000);
                                    playlistCollector.stop();
                                    return;
                                }

                                playlistCollector.stop(); // Arrêter le collecteur de playlist

                                const addSongButton = new ButtonBuilder()
                                    .setCustomId(`addsong-to-playlist-${selectedPlaylistName}`)
                                    .setLabel(`Ajouter une musique à ${selectedPlaylistName}`)
                                    .setStyle(ButtonStyle.Primary);

                                const cancelButton = new ButtonBuilder()
                                    .setCustomId('addsong-cancel-final')
                                    .setLabel('❌ Annuler')
                                    .setStyle(ButtonStyle.Danger);

                                const actionRow = new ActionRowBuilder().addComponents(addSongButton, cancelButton);

                                const confirmEmbed = new EmbedBuilder()
                                    .setColor('#DC92FF')
                                    .setTitle(`Playlist sélectionnée : **${selectedPlaylistName}**`)
                                    .setDescription('Cliquez sur le bouton ci-dessous pour ajouter une musique à cette playlist.')
                                    .setFooter({ text: 'Laww Musique', iconURL: musicIcons.infoIcon });

                                try {
                                    // Edit the original message (playlistSelectMsg) to become the next step's message
                                    await playlistSelectMsg.edit({ embeds: [confirmEmbed], components: [actionRow] });
                                } catch (editError) {
                                    console.error('Error editing message for add song button:', editError);
                                    setTimeout(() => playlistSelectMsg.delete().catch(() => {}), 10000);
                                    return;
                                }

                                // Reference the same message for the next collector
                                const addSongButtonCollector = playlistSelectMsg.createMessageComponentCollector({ time: 60000 });

                                addSongButtonCollector.on('collect', async (buttonInteraction) => {
                                    if (buttonInteraction.user.id !== interaction.user.id) {
                                        await buttonInteraction.reply({ content: '❌ Ce bouton ne t’est pas destiné.', flags: [PermissionFlagsBits.Ephemeral] });
                                        return;
                                    }

                                    if (buttonInteraction.customId === 'addsong-cancel-final') {
                                        await buttonInteraction.deferUpdate();
                                        await playlistSelectMsg.edit({ content: '❌ Ajout de musique annulé.', embeds: [], components: [] });
                                        setTimeout(() => playlistSelectMsg.delete().catch(() => {}), 10000);
                                        addSongButtonCollector.stop();
                                        return;
                                    }

                                    if (buttonInteraction.customId.startsWith('addsong-to-playlist-')) {
                                        const playlistToAddTo = buttonInteraction.customId.replace('addsong-to-playlist-', '');

                                        const modal = new ModalBuilder()
                                            .setCustomId(`addsong-modal-${playlistToAddTo}`)
                                            .setTitle(`Ajouter une musique à ${playlistToAddTo}`);

                                        const songInput = new TextInputBuilder()
                                            .setCustomId('songQueryInput')
                                            .setLabel('Nom ou URL de la musique')
                                            .setStyle(TextInputStyle.Short)
                                            .setPlaceholder('Ex: Never Gonna Give You Up ou un lien YouTube/Spotify')
                                            .setRequired(true);

                                        const firstActionRow = new ActionRowBuilder().addComponents(songInput);
                                        modal.addComponents(firstActionRow);

                                        await buttonInteraction.showModal(modal);

                                        const modalSubmitInteraction = await buttonInteraction.awaitModalSubmit({
                                            filter: (modalInteraction) => modalInteraction.customId.startsWith('addsong-modal-') && modalInteraction.user.id === interaction.user.id,
                                            time: 300000
                                        }).catch(error => {
                                            console.error('Modal submission error or timeout:', error);
                                            if (playlistSelectMsg) {
                                                playlistSelectMsg.edit({ components: [] }).catch(() => {});
                                                setTimeout(() => playlistSelectMsg.delete().catch(() => {}), 10000);
                                            }
                                            return null;
                                        });

                                        if (!modalSubmitInteraction) {
                                            addSongButtonCollector.stop();
                                            return;
                                        }

                                        try {
                                            await modalSubmitInteraction.deferReply({ ephemeral: false });
                                        } catch (deferError) {
                                            if (deferError.code === 10062) {
                                                console.warn('Failed to defer modal submission: Unknown interaction. Attempting to send follow-up.');
                                                try {
                                                    await interaction.followUp({ content: '❌ Une erreur est survenue lors du traitement de votre demande (interaction expirée). Veuillez réessayer.', ephemeral: true });
                                                } catch (followUpError) {
                                                    console.error('Failed to send follow-up after defer error:', followUpError);
                                                }
                                                addSongButtonCollector.stop();
                                                if (playlistSelectMsg) {
                                                    playlistSelectMsg.edit({ components: [] }).catch(() => {});
                                                    setTimeout(() => playlistSelectMsg.delete().catch(() => {}), 10000);
                                                }
                                                return;
                                            } else {
                                                throw deferError;
                                            }
                                        }

                                        const query = modalSubmitInteraction.fields.getTextInputValue('songQueryInput');

                                        try {
                                            const resolve = await client.riffy.resolve({ query, requester: interaction.user });
                                            if (!resolve || !resolve.tracks || resolve.tracks.length === 0) {
                                                await modalSubmitInteraction.editReply({ content: '❌ Aucune piste ne correspond à votre recherche. Veuillez réessayer avec un nom ou une URL valide.' });
                                                addSongButtonCollector.stop();
                                                setTimeout(() => playlistSelectMsg.delete().catch(() => {}), 10000);
                                                return;
                                            }

                                            const track = resolve.tracks[0];
                                            const songTitle = track.info.title;
                                            const songAuthor = track.info.author;
                                            const formattedSong = `${songTitle} - ${songAuthor}`;

                                            await playlistCollection.updateOne(
                                                { name: playlistToAddTo, owner: userId },
                                                { $push: { songs: formattedSong } }
                                            );

                                            const successEmbed = new EmbedBuilder()
                                                .setColor('#57F287')
                                                .setTitle('✅ Musique ajoutée')
                                                .setDescription(`La musique **« ${formattedSong} »** a été ajoutée à la playlist **${playlistToAddTo}**.`);

                                            await modalSubmitInteraction.editReply({ embeds: [successEmbed] });
                                            setTimeout(() => modalSubmitInteraction.deleteReply().catch(() => {}), 10000);

                                            try {
                                                await playlistSelectMsg.edit({ components: [] });
                                                setTimeout(() => playlistSelectMsg.delete().catch(() => {}), 10000);
                                            } catch (editError) {
                                                console.error('Error cleaning up playlistSelectMsg components:', editError);
                                            }
                                            addSongButtonCollector.stop();
                                        } catch (resolveError) {
                                            console.error('Error resolving song or updating playlist:', resolveError);
                                            await modalSubmitInteraction.editReply({ content: '❌ Une erreur est survenue lors de l’ajout de la musique. Veuillez réessayer plus tard.' });
                                            addSongButtonCollector.stop();
                                            setTimeout(() => playlistSelectMsg.delete().catch(() => {}), 10000);
                                        }
                                    }
                                });

                                addSongButtonCollector.on('end', async (collected, reason) => {
                                    if (reason === 'time') {
                                        const timeoutEmbed = new EmbedBuilder()
                                            .setColor('#FFD700')
                                            .setDescription('💡 Les 60 secondes sont écoulées !');
                                        await playlistSelectMsg.edit({ embeds: [timeoutEmbed], components: [] }).catch(() => {});
                                        setTimeout(() => playlistSelectMsg.delete().catch(() => {}), 10000);
                                    } else {
                                        try {
                                            await playlistSelectMsg.edit({ components: [] }).catch(() => {});
                                        } catch (e) {
                                            console.error("Error removing components on addsong button collector end:", e);
                                        }
                                    }
                                });
                            }
                        });

                        playlistCollector.on('end', async (collected, reason) => {
                            if (reason === 'time') {
                                const timeoutEmbed = new EmbedBuilder()
                                    .setColor('#FFD700')
                                    .setDescription('💡 Les 60 secondes sont écoulées !');
                                await playlistSelectMsg.edit({ embeds: [timeoutEmbed], components: [] }).catch(() => {});
                                setTimeout(() => playlistSelectMsg.delete().catch(() => {}), 10000);
                            } else {
                                try {
                                    await playlistSelectMsg.edit({ components: [] }).catch(() => {});
                                } catch (e) {
                                    console.error("Error removing components on playlist collector end:", e);
                                }
                            }
                        });

                    } catch (error) {
                        console.error('Error in addsong interactive flow:', error);
                        await interaction.editReply({ content: '❌ Une erreur est survenue lors de l’ajout de la musique. Veuillez réessayer plus tard.' });
                        if (playlistSelectMsg) {
                            setTimeout(() => playlistSelectMsg.delete().catch(() => {}), 10000);
                        }
                    }
                    break;
                }

                default:
                    await interaction.editReply({ content: `❌ Sous-commande inconnue : ${subcommand}` });
                    break;
            }
        } catch (error) {
            // Erreur de commande musicale (silencieuse)
        
            const msg = '❌ Une erreur est survenue lors de l’exécution de la commande. Veuillez réessayer plus tard.';
            if (interaction.deferred || interaction.replied) {
                await interaction.editReply({ content: msg }).catch(() => {});
            } else {
                await interaction.reply({ content: msg, flags: [PermissionFlagsBits.Ephemeral] }).catch(() => {});
            }
        }
        
    }
};
