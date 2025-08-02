require('dotenv').config();
const { SlashCommandBuilder } = require('@discordjs/builders');
const { ActionRowBuilder, ButtonBuilder, EmbedBuilder, ButtonStyle } = require('discord.js');
const ytSearch = require('yt-search');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('distube')
    .setDescription('Système complet de contrôle musical.')
    .addSubcommand(subcommand =>
      subcommand
        .setName('play')
        .setDescription('Rechercher et jouer une musique.')
        .addStringOption(option =>
          option.setName('query')
            .setDescription('La musique à rechercher')
            .setRequired(true)))
    .addSubcommand(subcommand =>
      subcommand
        .setName('url')
        .setDescription('Jouer une musique à partir d’un lien.')
        .addStringOption(option =>
          option.setName('url')
            .setDescription('Lien YouTube à jouer')
            .setRequired(true)))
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
        .setName('skip')
        .setDescription('Passer à la musique suivante.'))
    .addSubcommand(subcommand =>
      subcommand
        .setName('stop')
        .setDescription('Arrêter la lecture et vider la file d’attente.'))
    .addSubcommand(subcommand =>
      subcommand
        .setName('nowplaying')
        .setDescription('Afficher la musique en cours de lecture.'))
    .addSubcommand(subcommand =>
      subcommand
        .setName('queue')
        .setDescription('Afficher la file d’attente musicale.')
        .addIntegerOption(option =>
          option.setName('page')
            .setDescription('Numéro de page à afficher')
            .setMinValue(1)))
    .addSubcommand(subcommand =>
      subcommand
        .setName('loop')
        .setDescription('Activer ou désactiver le mode boucle.')
        .addStringOption(option =>
          option.setName('mode')
            .setDescription('Mode boucle')
            .setRequired(true)
            .addChoices(
              { name: 'Désactivé', value: '0' },
              { name: 'Musique', value: '1' },
              { name: 'File d\'attente', value: '2' }
            )))
    .addSubcommand(subcommand =>
      subcommand
        .setName('volume')
        .setDescription('Régler le volume.')
        .addIntegerOption(option =>
          option.setName('level')
            .setDescription('Niveau de volume (1 à 100)')
            .setRequired(true)
            .setMinValue(1)
            .setMaxValue(100)))
    .addSubcommand(subcommand =>
      subcommand
        .setName('shuffle')
        .setDescription('Mélanger la file d’attente.'))
    .addSubcommand(subcommand =>
      subcommand
        .setName('remove')
        .setDescription('Supprimer une musique de la file d’attente.')
        .addIntegerOption(option =>
          option.setName('position')
            .setDescription('Position dans la file d’attente à supprimer')
            .setRequired(true)
            .setMinValue(1))),

    // ✅ PROPRIÉTÉ AJOUTÉE
    // Mettez ceci à 'true' si la commande ou l'une de ses sous-commandes
    // ne doit fonctionner que sur un serveur.
    // Pour /bot, 'false' est correct car tout peut fonctionner en MP.
    guildOnly: true,

    // ✅ PROPRIÉTÉ AJOUTÉE
    // Votre handler 'interactionCreate' utilise les catégories, il est donc bon de la définir.
    category: 'bot',

  // Helper function to auto-delete messages after timeout
  async autoDeleteMessage(message, timeout = 5000) {
    setTimeout(async () => {
      try {
        if (message && message.deletable) {
          await message.delete();
        }
      } catch (error) {
        console.log('Could not delete message:', error.message);
      }
    }, timeout);
  },

  async execute(interaction) {
    await interaction.deferReply();
    
    const subcommand = interaction.options.getSubcommand();
    const query = interaction.options.getString('query') || interaction.options.getString('url');
    const channel = interaction.member.voice.channel;
    const distube = interaction.client.distube;

    // Commands that don't require voice channel
    if (['queue', 'nowplaying'].includes(subcommand)) {
      const queue = distube.getQueue(interaction.guild.id);
      
      if (subcommand === 'queue') {
        if (!queue || !queue.songs.length) {
          const message = await interaction.followUp({
            embeds: [new EmbedBuilder().setColor('#FFFF00').setDescription('🚫 La file d’attente est vide.')],
          });
          this.autoDeleteMessage(message, 10000); // Queue messages stay for 10 seconds
          return;
        }

        const songsPerPage = 10;
        const page = interaction.options.getInteger('page') || 1;
        const totalPages = Math.ceil(queue.songs.length / songsPerPage);
        
        if (page > totalPages) {
          const message = await interaction.followUp({
            embeds: [new EmbedBuilder().setColor('#FFFF00').setDescription(`🚫 La page ${page} n'existe pas. Nombre total de pages : ${totalPages}`)],
            ephemeral: true,
          });
          this.autoDeleteMessage(message, 10000);
          return;
        }

        const startIndex = (page - 1) * songsPerPage;
        const endIndex = Math.min(startIndex + songsPerPage, queue.songs.length);
        const pageSongs = queue.songs.slice(startIndex, endIndex);

        const embed = new EmbedBuilder()
          .setTitle(`🎵 File d'attente musicale - Page ${page}/${totalPages}`)
          .setColor('#00FF00')
          .setDescription(`**Nombre total de musiques :** ${queue.songs.length}\n**Durée totale :** ${queue.formattedDuration}\n\n`);

        pageSongs.forEach((song, index) => {
          const position = startIndex + index + 1;
          const isCurrentSong = position === 1;
          const prefix = isCurrentSong ? '🎶 **[EN COURS DE LECTURE]**' : `**${position}.**`;

          embed.addFields({
            name: `${prefix} ${song.name}`,
            value: `Durée : ${song.formattedDuration} | Demandée par : ${song.user.displayName}`,
            inline: false,
          });
        });

        const components = [];
        if (totalPages > 1) {
          const row = new ActionRowBuilder();
          
          if (page > 1) {
            row.addComponents(
              new ButtonBuilder()
                .setCustomId(`queue_${page - 1}`)
                .setLabel('◀ Précédente')
                .setStyle(ButtonStyle.Secondary)
            );
          }
          
          if (page < totalPages) {
            row.addComponents(
              new ButtonBuilder()
                .setCustomId(`queue_${page + 1}`)
                .setLabel('Suivante ▶')
                .setStyle(ButtonStyle.Secondary)
            );
          }
          
          if (row.components.length > 0) {
            components.push(row);
          }
        }

        const message = await interaction.followUp({ embeds: [embed], components });

        if (components.length > 0) {
          const collector = interaction.channel.createMessageComponentCollector({ 
            filter: i => i.customId.startsWith('queue_') && i.user.id === interaction.user.id,
            time: 60000 
          });

          collector.on('collect', async i => {
            const newPage = parseInt(i.customId.split('_')[1]);
            
            const newStartIndex = (newPage - 1) * songsPerPage;
            const newEndIndex = Math.min(newStartIndex + songsPerPage, queue.songs.length);
            const newPageSongs = queue.songs.slice(newStartIndex, newEndIndex);

            const newEmbed = new EmbedBuilder()
              .setTitle(`🎵 File d'attente musicale - Page ${newPage}/${totalPages}`)
              .setColor('#00FF00')
              .setDescription(`**Nombre total de musiques :** ${queue.songs.length}\n**Durée totale :** ${queue.formattedDuration}\n\n`);

            newPageSongs.forEach((song, index) => {
              const position = newStartIndex + index + 1;
              const isCurrentSong = position === 1;
              const prefix = isCurrentSong ? '🎶 **[EN COURS DE LECTURE]**' : `**${position}.**`;
              
              newEmbed.addFields({
                name: `${prefix} ${song.name}`,
                value: `Durée : ${song.formattedDuration} | Demandée par : ${song.user.displayName}`,
                inline: false,
              });
            });

            const newComponents = [];
            const newRow = new ActionRowBuilder();
            
            if (newPage > 1) {
              newRow.addComponents(
                new ButtonBuilder()
                  .setCustomId(`queue_${newPage - 1}`)
                  .setLabel('◀ Précédente')
                  .setStyle(ButtonStyle.Secondary)
              );
            }
            
            if (newPage < totalPages) {
              newRow.addComponents(
                new ButtonBuilder()
                  .setCustomId(`queue_${newPage + 1}`)
                  .setLabel('Suivante ▶')
                  .setStyle(ButtonStyle.Secondary)
              );
            }
            
            if (newRow.components.length > 0) {
              newComponents.push(newRow);
            }

            await i.update({ embeds: [newEmbed], components: newComponents });
          });

          collector.on('end', () => {
            const disabledComponents = components.map(row => 
              new ActionRowBuilder().addComponents(
                row.components.map(button => ButtonBuilder.from(button).setDisabled(true))
              )
            );
            message.edit({ components: disabledComponents }).catch(() => {});
            // Auto-delete queue message after 10 seconds
            this.autoDeleteMessage(message, 10000);
          });
        } else {
          // Auto-delete queue message after 10 seconds if no pagination
          this.autoDeleteMessage(message, 10000);
        }

        return;
      }

      if (subcommand === 'nowplaying') {
        if (!queue || !queue.songs.length) {
          const message = await interaction.followUp({
            embeds: [new EmbedBuilder().setColor('#FFFF00').setDescription('🚫 Rien n’est en cours de lecture.')],
          });
          this.autoDeleteMessage(message);
          return;
        }

        const song = queue.songs[0];
        const embed = new EmbedBuilder()
          .setTitle('🎶 En cours de lecture')
          .setDescription(`**${song.name}**`)
          .addFields(
            { name: '👤 Artiste', value: song.uploader.name || 'Inconnu', inline: true },
            { name: '⏱️ Durée', value: song.formattedDuration, inline: true },
            { name: '🎵 Demandée par', value: song.user.displayName, inline: true },
            { name: '🔁 Mode boucle', value: this.getLoopModeText(queue.repeatMode), inline: true },
            { name: '🔊 Volume', value: `${queue.volume}%`, inline: true },
            { name: '⏸️ Statut', value: queue.paused ? 'En pause' : 'Lecture en cours', inline: true }
          )
          .setColor('#FF00FF')
          .setTimestamp();

        if (song.thumbnail) embed.setThumbnail(song.thumbnail);

        const message = await interaction.followUp({ embeds: [embed] });
        this.autoDeleteMessage(message);
        return;
      }
    }

    // Commands that require voice channel
    if (!channel) {
      const message = await interaction.followUp({
        embeds: [new EmbedBuilder().setColor('#FFFF00').setDescription('🚫 Vous devez être dans un salon vocal pour utiliser les commandes musicales.')],
        ephemeral: true,
      });
      this.autoDeleteMessage(message);
      return;
    }

    const queue = distube.getQueue(interaction.guild.id);

    try {
      switch (subcommand) {
        case 'play':
        case 'url':
          if (subcommand === 'play') {
            const searchResult = await ytSearch(query);

            if (!searchResult || !searchResult.videos.length) {
              const message = await interaction.followUp({
                embeds: [new EmbedBuilder().setColor('#FFFF00').setDescription('🚫 Aucune musique trouvée pour votre recherche.')],
              });
              this.autoDeleteMessage(message);
              return;
            }

            const videos = searchResult.videos.slice(0, 3);

            const embed = new EmbedBuilder()
              .setTitle('Résultats de recherche')
              .setDescription('Sélectionnez une musique à lire :')
              .setColor('#ff00ff');
            
            videos.forEach((video, index) => {
              embed.addFields({
                name: `${index + 1}. ${video.title}`,
                value: `Durée : ${video.timestamp} | ${video.author.name}`,
                inline: false,
              });
            });
            
            const row1 = new ActionRowBuilder();
            
            videos.forEach((video, index) => {
              row1.addComponents(
                new ButtonBuilder()
                  .setCustomId(`play_${index}`)
                  .setLabel(`${index + 1}`)
                  .setStyle(ButtonStyle.Primary)
              );
            });
            
            const sentMessage = await interaction.followUp({ embeds: [embed], components: [row1] });
            
            const filter = i => i.customId.startsWith('play_') && i.user.id === interaction.user.id;
            const collector = interaction.channel.createMessageComponentCollector({ filter, time: 15000 });

            collector.on('collect', async i => {
              try {
                const disabledRow = new ActionRowBuilder().addComponents(
                  row1.components.map(button => 
                    ButtonBuilder.from(button).setDisabled(true)
                  )
                );
                
                await i.update({ components: [disabledRow] });
                
                const [action, index] = i.customId.split('_');
                const selectedVideo = videos[parseInt(index)];

                if (selectedVideo) {
                  const queueMessage = await interaction.followUp({
                    embeds: [
                      new EmbedBuilder()
                        .setColor('#FF00FF')
                        .setDescription(`🎶 En file d’attente : **${selectedVideo.title}**...`),
                    ],
                  });
                  
                  try {
                    await distube.play(channel, selectedVideo.url, {
                      member: interaction.member,
                      textChannel: interaction.channel,
                      timeout: 60000,
                    });
                  } catch (playError) {
                    if (playError.errorCode === 'VOICE_CONNECT_FAILED') {
                      console.log('Voice connect failed, attempting to rejoin...');
                      await new Promise(resolve => setTimeout(resolve, 2000)); 
                      await distube.voices.join(channel);
                      await new Promise(resolve => setTimeout(resolve, 2000)); 
                      await distube.play(channel, selectedVideo.url, {
                        member: interaction.member,
                        textChannel: interaction.channel,
                        timeout: 60000,
                      });
                    } else {
                      throw playError; 
                    }
                  }
                  
                  const successMessage = await queueMessage.edit({
                    embeds: [
                      new EmbedBuilder()
                        .setColor('#00FF00')
                        .setDescription(`✅ Ajouté avec succès à la file d’attente : **${selectedVideo.title}**`),
                    ],
                  });

                  // Auto-delete success message after 5 seconds
                  this.autoDeleteMessage(successMessage);
                } else {
                  const errorMessage = await interaction.followUp({
                    embeds: [new EmbedBuilder().setColor('#FFFF00').setDescription('🚫 La musique sélectionnée est introuvable.')],
                  });
                  this.autoDeleteMessage(errorMessage);
                }
              } catch (error) {
                console.error('Erreur lors de la lecture :', error);
                const errorMessage = await interaction.followUp({
                  embeds: [new EmbedBuilder().setColor('#FFFF00').setDescription('🚫 Une erreur est survenue lors de la lecture de la musique.')],
                });
                this.autoDeleteMessage(errorMessage);
              }

              // Auto-delete the search results message after selection
              this.autoDeleteMessage(sentMessage);
              collector.stop();
            });

            collector.on('end', async collected => {
              if (!collected.size) {
                const timeoutRow = new ActionRowBuilder().addComponents(
                  row1.components.map(button => 
                    ButtonBuilder.from(button).setDisabled(true)
                  )
                );
                
                await sentMessage.edit({
                  embeds: [embed],
                  components: [timeoutRow]
                });
                
                const timeoutMessage = await interaction.followUp({
                  embeds: [new EmbedBuilder().setColor('#FFFFFF').setDescription('⚠️ Vous n’avez sélectionné aucune musique à temps.')],
                });
                
                // Auto-delete both messages after timeout
                this.autoDeleteMessage(sentMessage);
                this.autoDeleteMessage(timeoutMessage);
              }
            });

          } else if (subcommand === 'url') {
            const queueMessage = await interaction.followUp({
              embeds: [
                new EmbedBuilder()
                  .setColor('#FF00FF')
                  .setDescription(`🎶 Chargement de la musique depuis l’URL...`),
              ],
            });

            try {
              await distube.play(channel, query, {
                member: interaction.member,
                textChannel: interaction.channel,
                timeout: 60000,
              });

              const successMessage = await queueMessage.edit({
                embeds: [
                  new EmbedBuilder()
                    .setColor('#00FF00')
                    .setDescription(`✅ Musique chargée avec succès depuis l’URL !`),
                ],
              });
              this.autoDeleteMessage(successMessage);
            } catch (error) {
              console.error('Erreur de lecture via URL :', error);
              const errorMessage = await queueMessage.edit({
                embeds: [new EmbedBuilder().setColor('#FFFF00').setDescription('🚫 Échec du chargement de la musique depuis l’URL. Veuillez vérifier si l’URL est valide.')],
              });
              this.autoDeleteMessage(errorMessage);
            }
          }
          break;

        case 'pause':
          if (!queue) {
            const message = await interaction.followUp({
              embeds: [new EmbedBuilder().setColor('#FFFF00').setDescription('🚫 Aucune musique n’est en cours de lecture.')],
            });
            this.autoDeleteMessage(message);
            return;
          }
          if (queue.paused) {
            const message = await interaction.followUp({
              embeds: [new EmbedBuilder().setColor('#FFFF00').setDescription('⏸️ La musique est déjà en pause.')],
            });
            this.autoDeleteMessage(message);
            return;
          }
          distube.pause(interaction.guild.id);
          const pauseMessage = await interaction.followUp({
            embeds: [new EmbedBuilder().setColor('#FFA500').setDescription('⏸️ La musique en cours de lecture a été mise en pause.')],
          });
          this.autoDeleteMessage(pauseMessage);
          break;

        case 'resume':
          if (!queue) {
            const message = await interaction.followUp({
              embeds: [new EmbedBuilder().setColor('#FFFF00').setDescription('🚫 Aucune musique n’est en cours de lecture.')],
            });
            this.autoDeleteMessage(message);
            return;
          }
          if (!queue.paused) {
            const message = await interaction.followUp({
              embeds: [new EmbedBuilder().setColor('#FFFF00').setDescription('▶️ La musique n’est pas en pause.')],
            });
            this.autoDeleteMessage(message);
            return;
          }
          distube.resume(interaction.guild.id);
          const resumeMessage = await interaction.followUp({
            embeds: [new EmbedBuilder().setColor('#00FF00').setDescription('▶️ Lecture de la musique reprise.')],
          });
          this.autoDeleteMessage(resumeMessage);
          break;

        case 'skip':
          if (!queue || queue.songs.length === 0) {
            const message = await interaction.followUp({
              embeds: [new EmbedBuilder().setColor('#FFFF00').setDescription('🚫 Aucune musique n’est en cours de lecture.')],
            });
            this.autoDeleteMessage(message);
            return;
          }
          if (queue.songs.length === 1) {
            const message = await interaction.followUp({
              embeds: [new EmbedBuilder().setColor('#FFFF00').setDescription('🚫 Il n’y a plus de musiques dans la file d’attente à passer.')],
            });
            this.autoDeleteMessage(message);
            return;
          }
          const skippedSong = queue.songs[0];
          distube.skip(interaction.guild.id);
          const skipMessage = await interaction.followUp({
            embeds: [new EmbedBuilder().setColor('#00FF00').setDescription(`⏭️ Musique passée : **${skippedSong.name}**`)],
          });
          this.autoDeleteMessage(skipMessage);
          break;

        case 'stop':
          if (!queue) {
            const message = await interaction.followUp({
              embeds: [new EmbedBuilder().setColor('#FFFF00').setDescription('🚫 Aucune musique n’est en cours de lecture.')],
            });
            this.autoDeleteMessage(message);
            return;
          }
          distube.stop(interaction.guild.id);
          const stopMessage = await interaction.followUp({
            embeds: [new EmbedBuilder().setColor('#FF0000').setDescription('⏹️ Lecture arrêtée et file d’attente vidée.')],
          });
          this.autoDeleteMessage(stopMessage);
          break;

        case 'loop':
          if (!queue) {
            const message = await interaction.followUp({
              embeds: [new EmbedBuilder().setColor('#FFFF00').setDescription('🚫 Aucune musique n’est en cours de lecture.')],
            });
            this.autoDeleteMessage(message);
            return;
          }
          const mode = parseInt(interaction.options.getString('mode'));
          distube.setRepeatMode(interaction.guild.id, mode);
          const loopMessage = await interaction.followUp({
            embeds: [new EmbedBuilder().setColor('#00FF00').setDescription(`🔁 Mode boucle défini sur : **${this.getLoopModeText(mode)}**`)],
          });
          this.autoDeleteMessage(loopMessage);
          break;

        case 'volume':
          if (!queue) {
            const message = await interaction.followUp({
              embeds: [new EmbedBuilder().setColor('#FFFF00').setDescription('🚫 Aucune musique n’est en cours de lecture.')],
            });
            this.autoDeleteMessage(message);
            return;
          }
          const volume = interaction.options.getInteger('level');
          distube.setVolume(interaction.guild.id, volume);
          const volumeMessage = await interaction.followUp({
            embeds: [new EmbedBuilder().setColor('#00FF00').setDescription(`🔊 Volume réglé à **${volume}%**`)],
          });
          this.autoDeleteMessage(volumeMessage);
          break;

        case 'shuffle':
          if (!queue || queue.songs.length <= 2) {
            const message = await interaction.followUp({
              embeds: [new EmbedBuilder().setColor('#FFFF00').setDescription('🚫 Il faut au moins 2 musiques dans la file d’attente pour mélanger.')],
            });
            this.autoDeleteMessage(message);
            return;
          }
          distube.shuffle(interaction.guild.id);
          const shuffleMessage = await interaction.followUp({
            embeds: [new EmbedBuilder().setColor('#00FF00').setDescription('🔀 File d’attente mélangée !')],
          });
          this.autoDeleteMessage(shuffleMessage);
          break;

        case 'remove':
          if (!queue || queue.songs.length <= 1) {
            const message = await interaction.followUp({
              embeds: [new EmbedBuilder().setColor('#FFFF00').setDescription('🚫 Aucune musique à retirer de la file d’attente.')],
            });
            this.autoDeleteMessage(message);
            return;
          }
          const position = interaction.options.getInteger('position');
          if (position === 1) {
            const message = await interaction.followUp({
              embeds: [new EmbedBuilder().setColor('#FFFF00').setDescription('🚫 Impossible de retirer la musique en cours. Utilisez la commande skip.')],
            });
            this.autoDeleteMessage(message);
            return;
          }
          if (position > queue.songs.length) {
            const message = await interaction.followUp({
              embeds: [new EmbedBuilder().setColor('#FFFF00').setDescription(`🚫 La position ${position} n’existe pas dans la file d’attente.`)],
            });
            this.autoDeleteMessage(message);
            return;
          }
          const removedSong = queue.songs[position - 1];
          queue.songs.splice(position - 1, 1);
          const removeMessage = await interaction.followUp({
            embeds: [new EmbedBuilder().setColor('#00FF00').setDescription(`🗑️ Supprimé : **${removedSong.name}** à la position ${position}`)],
          });
          this.autoDeleteMessage(removeMessage);
          break;

        default:
          const message = await interaction.followUp({
            embeds: [new EmbedBuilder().setColor('#FFFF00').setDescription('🚫 Commande inconnue.')],
          });
          this.autoDeleteMessage(message);
          break;
      }
    } catch (error) {
      console.error('Error:', error);
      const errorMessage = await interaction.followUp({
        embeds: [new EmbedBuilder().setColor('#FFFF00').setDescription('🚫 Une erreur est survenue lors du traitement de votre requête.')],
      });
      this.autoDeleteMessage(errorMessage);
    }
  },

  getLoopModeText(mode) {
    switch (mode) {
      case 0: return 'Désactivé';
      case 1: return 'Musique';
      case 2: return 'File d’attente';
      default: return 'Inconnu';
    }
  },
};
