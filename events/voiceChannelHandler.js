const { Client, ChannelType, PermissionsBitField, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, StringSelectMenuBuilder, ModalBuilder, TextInputBuilder, TextInputStyle } = require('discord.js');
const { VoiceChannelModel, TemporaryChannelModel, CentralizedControlModel } = require('../models/autoVoice/schema');
const setupBanners = require('../UI/banners/SetupBanners');
const verificationRoleId = '1357731476581384206'; // rôle Civils
let config = {};

async function loadConfig() {
  try {
    const voiceChannels = await VoiceChannelModel.find({});
    config.voiceChannelSetup = voiceChannels.reduce((acc, channel) => {
      acc[channel.serverId] = {
        voiceChannelId: channel.voiceChannelId,
        managerChannelId: channel.managerChannelId,
        allowedRoleIds: channel.allowedRoleIds,
        status: channel.status
      };
      return acc;
    }, {});
  } catch (err) {
    console.error('Error loading config from MongoDB:', err);
    config.voiceChannelSetup = {};
  }
}

function setupIntervals(client) {

  setInterval(loadConfig, 5000);

  
  setInterval(async () => {
    try {
      const now = Date.now();
      const outdatedChannels = await TemporaryChannelModel.find({
        isTemporary: true,
        createdAt: { $lt: new Date(now - 6 * 60 * 60 * 1000) }
      });

      for (const channel of outdatedChannels) {
        const guild = client.guilds.cache.get(channel.guildId);
        if (!guild) continue;

        const channelObj = guild.channels.cache.get(channel.channelId);
        if (channelObj) {
          await channelObj.delete();
        }
        await TemporaryChannelModel.deleteOne({ channelId: channel.channelId });
      }
    } catch (error) {
      console.error('Error during cleanup:', error);
    }
  }, 5000);
}

const deleteChannelAfterTimeout = (client, channelId, timeout) => {
  setTimeout(async () => {
    try {
      const channelData = await TemporaryChannelModel.findOne({ channelId });
      if (channelData) {
        const guild = client.guilds.cache.get(channelData.guildId);
        if (!guild) return;

        const channel = guild.channels.cache.get(channelId);
        if (channel) {
          await channel.delete();
          await TemporaryChannelModel.deleteOne({ channelId });
        }
      }
    } catch (error) {
      console.error('Error deleting channel:', error);
    }
  }, timeout);
};

const sendOrUpdateCentralizedEmbed = async (client, guild) => {
  const guildConfig = config.voiceChannelSetup[guild.id];
  if (!guildConfig) return;

  const managerChannelId = guildConfig.managerChannelId;
  const managerChannel = guild.channels.cache.get(managerChannelId);

  if (!managerChannel) {
    console.log(`Manager channel not found for guild: ${guild.id}`);
    return;
  }

  try {
    const existingControl = await CentralizedControlModel.findOne({ guildId: guild.id });
    
    // Enhanced embed with better styling and organization
    const embed = new EmbedBuilder()
      .setAuthor({
        name: "Gestionnaire dynamique de salons vocaux",
        iconURL: "https://cdn.discordapp.com/emojis/1092879273712435262.gif",
        url: "https://discord.gg/"
      })
      .setDescription('**Créez et gérez vos propres salons vocaux !**\n\nRejoignez le salon de création pour commencer. Utilisez ces contrôles pour personnaliser votre expérience.')
      .setColor('#5865F2') 
      .addFields([
        {
          name: '🔒 Contrôles de confidentialité',
          value: `> \`🔒\` Verrouiller le salon - Empêche les autres de rejoindre\n> \`🔓\` Déverrouiller le salon - Permet aux autres de rejoindre\n> \`👻\` Cacher le salon - Le rend invisible aux autres\n> \`👁️\` Afficher le salon - Le rend visible à tous`
        },
        {
          name: '⚙️ Paramètres du salon',
          value: `> \`✏️\` Renommer - Modifier le nom/la description du salon\n> \`👑\` Transférer - Donner la propriété à un autre utilisateur\n> \`🧢\` Limite d’utilisateurs - Ajuster la capacité maximale\n> \`🔊\` Débit audio - Ajuster la qualité sonore`
        },
        {
          name: '🛠️ Outils de modération',
          value: `> \`🚫\` Déconnecter - Retirer des utilisateurs de votre salon\n> \`ℹ️\` Informations - Voir les statistiques détaillées du salon\n> \`🌎\` Région - Changer la localisation du serveur vocal`
        }
      ])
      .setImage(setupBanners.autovcBanner)
      .setFooter({ text: 'Votre salon vocal sera automatiquement supprimé après 6 heures d’inactivité' })
      .setTimestamp();

    // Row 1: Privacy controls
    const row1 = new ActionRowBuilder()
      .addComponents(
        new ButtonBuilder()
          .setCustomId('voice_control_lock_channel')
          .setEmoji('🔒')
          .setStyle(ButtonStyle.Primary),
        new ButtonBuilder()
          .setCustomId('voice_control_unlock_channel')
          .setEmoji('🔓')
          .setStyle(ButtonStyle.Primary),
        new ButtonBuilder()
          .setCustomId('voice_control_ghost_channel')
          .setEmoji('👻')
          .setStyle(ButtonStyle.Primary),
        new ButtonBuilder()
          .setCustomId('voice_control_reveal_channel')
          .setEmoji('👁️')
          .setStyle(ButtonStyle.Primary)
      );

    // Row 2: Settings and controls
    const row2 = new ActionRowBuilder()
      .addComponents(
        new ButtonBuilder()
          .setCustomId('voice_control_edit_channel')
          .setEmoji('✏️')
          .setStyle(ButtonStyle.Success),
        new ButtonBuilder()
          .setCustomId('voice_control_increase_limit')
          .setEmoji('➕')
          .setStyle(ButtonStyle.Success),
        new ButtonBuilder()
          .setCustomId('voice_control_decrease_limit')
          .setEmoji('➖')
          .setStyle(ButtonStyle.Success),
        new ButtonBuilder()
          .setCustomId('voice_control_view_channel_info')
          .setEmoji('ℹ️')
          .setStyle(ButtonStyle.Success)
      );

    // Row 3: Additional controls
    const row3 = new ActionRowBuilder()
      .addComponents(
        new ButtonBuilder()
          .setCustomId('voice_control_disconnect_member')
          .setEmoji('🚫')
          .setStyle(ButtonStyle.Secondary),
        new ButtonBuilder()
          .setCustomId('voice_control_change_bitrate')
          .setEmoji('🔊')
          .setStyle(ButtonStyle.Secondary),
        new ButtonBuilder()
          .setCustomId('voice_control_change_region')
          .setEmoji('🌏')
          .setStyle(ButtonStyle.Secondary),
        new ButtonBuilder()
          .setCustomId('voice_control_transfer_ownership')
          .setEmoji('👑')
          .setStyle(ButtonStyle.Secondary)
      );

    if (existingControl) {
      try {
        const message = await managerChannel.messages.fetch(existingControl.messageId);

        if (message.author.id === client.user.id) {
          await message.edit({ embeds: [embed], components: [row1, row2, row3] });
        } else {
          await message.delete();
          const newMessage = await managerChannel.send({ embeds: [embed], components: [row1, row2, row3] });
          await CentralizedControlModel.updateOne(
            { guildId: guild.id },
            { $set: { messageId: newMessage.id } }
          );
        }
      } catch (fetchError) {
        if (fetchError.code === 10008) {
          console.error(`Message not found for guild ${guild.id}. Removing outdated record.`);
          await CentralizedControlModel.deleteOne({ guildId: guild.id });
          const newMessage = await managerChannel.send({ embeds: [embed], components: [row1, row2, row3] });
          await CentralizedControlModel.create({
            guildId: guild.id,
            messageId: newMessage.id,
          });
        } else {
          console.error(`Error fetching message for guild ${guild.id}:`, fetchError);
        }
      }
    } else {
      const newMessage = await managerChannel.send({ embeds: [embed], components: [row1, row2, row3] });
      await CentralizedControlModel.create({
        guildId: guild.id,
        messageId: newMessage.id,
      });
    }
  } catch (error) {
    console.error(`Error handling centralized embed for guild: ${guild.id}`, error);
  }
};

const checkOutdatedCentralizedControls = async (client) => {
  try {
    const records = await CentralizedControlModel.find({});
    for (const record of records) {
      const guild = client.guilds.cache.get(record.guildId);
      if (!guild) continue;

      const guildConfig = config.voiceChannelSetup[record.guildId];
      if (!guildConfig) continue;

      const managerChannel = guild.channels.cache.get(guildConfig.managerChannelId);
      if (!managerChannel) {
        await CentralizedControlModel.deleteOne({ guildId: record.guildId });
        continue;
      }

      try {
        await managerChannel.messages.fetch(record.messageId);
      } catch (fetchError) {
        if (fetchError.code === 10008) {
          console.error(`Message not found for guild ${record.guildId}. Removing outdated record.`);
          await CentralizedControlModel.deleteOne({ guildId: record.guildId });
          continue;
        } else {
          console.error(`Error fetching message for guild ${record.guildId}:`, fetchError);
        }
      }
    }
  } catch (error) {
    console.error('Error checking outdated centralized controls:', error);
  }
};

const handleVoiceStateUpdate = async (client, oldState, newState) => {
  // Handle user leaving a temporary voice channel
  if (oldState.channelId && !newState.channelId) {
    const oldChannel = oldState.channel;
    const voiceChannel = await TemporaryChannelModel.findOne({ channelId: oldChannel.id, isTemporary: true });

    if (voiceChannel && oldChannel.members.size === 0) {
      try {
        await oldChannel.delete();
        await TemporaryChannelModel.deleteOne({ channelId: oldChannel.id });
      } catch (error) {
        console.error(`Error deleting channel or record for channel ${oldChannel.id}:`, error);
      }
    }
  }

  // Don't proceed if the user is just moving within the same channel
  if (oldState.channelId === newState.channelId) return;

  // Handle user joining the creation channel
  const guildId = newState.guild.id;
  const settings = config.voiceChannelSetup[guildId];
  if (!settings || !settings.status) return;

  const { voiceChannelId, allowedRoleIds } = settings;
  const member = newState.member;

  // Check if user joined the main voice channel
  if (newState.channelId === voiceChannelId) {
    // Check if role is required and if user has the required role
    if (allowedRoleIds && allowedRoleIds.length > 0) {
      const hasAllowedRole = member.roles.cache.some(role => allowedRoleIds.includes(role.id));
      if (!hasAllowedRole) {
        // If user doesn't have the required role, move them back or disconnect them
        if (oldState.channelId) {
          try {
            await member.voice.setChannel(oldState.channelId);
          } catch (error) {
            await member.voice.disconnect();
          }
        } else {
          await member.voice.disconnect();
        }
        try {
          await member.send('Vous n’avez pas le rôle requis pour créer un salon vocal.');
        } catch (dmError) {
          // Ignore if we can't DM the user
        }
        return;
      }
    }

    try {
      // Create new voice channel
      const newChannel = await newState.guild.channels.create({
        name: `🔊・Salon vocal de ${member.user.username}`,
        type: ChannelType.GuildVoice,
        parent: newState.channel.parentId,
        permissionOverwrites: [
          {
            id: member.user.id,
            allow: [
              PermissionsBitField.Flags.ManageChannels,
              PermissionsBitField.Flags.Connect,
              PermissionsBitField.Flags.Speak,
              PermissionsBitField.Flags.ViewChannel
            ]
          },
          {
            id: newState.guild.roles.everyone,
            deny: [PermissionsBitField.Flags.ViewChannel]
          },
          ...(
            allowedRoleIds?.length > 0
              ? allowedRoleIds.map(roleId => ({
                  id: roleId,
                  allow: [PermissionsBitField.Flags.ViewChannel, PermissionsBitField.Flags.Connect]
                }))
              : []
          )
        ]
      });

      
      await member.voice.setChannel(newChannel);

   
      await TemporaryChannelModel.create({
        channelId: newChannel.id,
        guildId,
        userId: member.user.id,
        createdAt: new Date(),
        isTemporary: true,
        name: `🔊・Salon vocal de ${member.user.username}`,
        description: ''
      });

     
      deleteChannelAfterTimeout(client, newChannel.id, 6 * 60 * 60 * 1000);
    } catch (error) {
      console.error('Error creating voice channel:', error);
    }
  }
};

const handleButtonInteraction = async (interaction) => {
  if (!interaction.isButton()) return;

  const PREFIX = 'voice_control_';
  if (!interaction.customId.startsWith(PREFIX)) return;

  const action = interaction.customId.replace(PREFIX, '');
  const guild = interaction.guild;
  const userId = interaction.user.id;
  const member = guild.members.cache.get(userId);
  const currentVoiceChannel = member?.voice.channel;

  if (!currentVoiceChannel) {
    return interaction.reply({ content: 'Vous devez être dans un salon vocal pour effectuer cette action.', ephemeral: true });
  }

  const channelId = currentVoiceChannel.id;
  const voiceChannel = await TemporaryChannelModel.findOne({ channelId });

  if (!voiceChannel) {
    return interaction.reply({ content: 'Ce salon n’est pas géré par le bot.', ephemeral: true });
  }

  if (voiceChannel.userId !== userId) {
    return interaction.reply({ content: 'Vous n’avez pas la permission de gérer ce salon.', ephemeral: true });
  }

  try {
    const updatePermissions = async (permissionUpdates) => {
      const everyoneId = guild.roles.everyone.id;
      // Récupère la config du serveur
      const guildConfig = config.voiceChannelSetup[guild.id];
      const allowedRoleIds = guildConfig?.allowedRoleIds || [];

      // Modifie @everyone
      try {
        await currentVoiceChannel.permissionOverwrites.edit(everyoneId, permissionUpdates);
      } catch (err) {
        console.error(`[PERM] Erreur @everyone`, err);
      }

      // Modifie tous les rôles autorisés
      for (const roleId of allowedRoleIds) {
        try {
          await currentVoiceChannel.permissionOverwrites.edit(roleId, permissionUpdates);
        } catch (err) {
          console.error(`[PERM] Erreur allowedRoleId ${roleId}`, err);
        }
      }

      // Modifie le rôle de vérification
      try {
        await currentVoiceChannel.permissionOverwrites.edit(verificationRoleId, { ViewChannel: false, Connect: false });
      } catch (err) {
        console.error(`[PERM] Erreur role vérif`, err);
      }
    };

    // Si c'est le bouton edit_channel, on affiche le modal directement
    if (action === 'edit_channel') {
      const modal = new ModalBuilder()
        .setCustomId(`edit_channel_modal_${channelId}`)
        .setTitle('Modifier le salon vocal');

      const nameInput = new TextInputBuilder()
        .setCustomId('channel_name')
        .setLabel('Nom du salon')
        .setStyle(TextInputStyle.Short)
        .setPlaceholder('Entrez un nouveau nom de salon')
        .setValue(currentVoiceChannel.name)
        .setRequired(true)
        .setMaxLength(100);

      const descriptionInput = new TextInputBuilder()
        .setCustomId('channel_description')
        .setLabel('Description du salon')
        .setStyle(TextInputStyle.Paragraph)
        .setPlaceholder('Entrez la description du salon (facultatif)')
        .setValue(voiceChannel.description || '')
        .setRequired(false)
        .setMaxLength(1000);

      const nameActionRow = new ActionRowBuilder().addComponents(nameInput);
      const descActionRow = new ActionRowBuilder().addComponents(descriptionInput);

      modal.addComponents(nameActionRow, descActionRow);
      await interaction.showModal(modal);
      return;
    } else {
      // Pour les autres boutons, deferReply puis editReply
      await interaction.deferReply({ ephemeral: true });
    }

    // Helper pour répondre à l'interaction sans erreur
    async function safeReply(payload) {
      try {
        await interaction.editReply(payload);
      } catch (err) {
        console.error('Erreur lors de la réponse à l’interaction Discord (safeReply):', err);
      }
    }

    switch (action) {
      case 'lock_channel':
        await updatePermissions({ Connect: false });
        await safeReply({ content: '🔒 Votre salon est maintenant verrouillé.' });
        break;

      case 'unlock_channel':
        await updatePermissions({ Connect: true });
        await safeReply({ content: '🔓 Votre salon est maintenant déverrouillé.' });
        break;

      case 'ghost_channel':
        await updatePermissions({ ViewChannel: false });
        await safeReply({ content: '👻 Votre salon est maintenant caché.' });
        break;

      case 'reveal_channel':
        await updatePermissions({ ViewChannel: true });
        await safeReply({ content: '👁️ Votre salon est maintenant visible.' });
        break;

      case 'disconnect_member':
        // Show a list of members to disconnect
        if (currentVoiceChannel.members.size <= 1) {
          return safeReply({ content: 'Il n’y a aucun autre membre à déconnecter.' });
        }

        const memberOptions = currentVoiceChannel.members
          .filter(m => m.id !== userId)
          .map(m => ({
            label: m.user.username,
            value: m.id
          }));

        // Create select menu for members
        const row = new ActionRowBuilder().addComponents(
          new StringSelectMenuBuilder()
            .setCustomId(`disconnect_select_${channelId}`)
            .setPlaceholder('Sélectionnez un membre à déconnecter')
            .addOptions(memberOptions)
        );

        await safeReply({
          content: 'Sélectionnez un membre à déconnecter du salon vocal :',
          components: [row],
        });
        break;

      case 'view_channel_info':
        const creationTime = new Date(voiceChannel.createdAt).toLocaleString();
        const userLimit = currentVoiceChannel.userLimit === 0 ? 'Pas de limite' : currentVoiceChannel.userLimit;
        const memberCount = currentVoiceChannel.members.size;
        const owner = guild.members.cache.get(voiceChannel.userId)?.user.username || 'Inconnu';

        const infoEmbed = new EmbedBuilder()
          .setTitle('Informations sur le salon vocal')
          .setColor('#00FF00')
          .addFields(
            { name: 'Nom du salon', value: currentVoiceChannel.name, inline: true },
            { name: 'ID du salon', value: channelId, inline: true },
            { name: 'Propriétaire', value: owner, inline: true },
            { name: 'Créé le', value: creationTime, inline: true },
            { name: 'Nombre de membres', value: memberCount.toString(), inline: true },
            { name: 'Limite de membres', value: userLimit.toString(), inline: true },
            { name: 'Description', value: voiceChannel.description || 'Aucune description définie', inline: false }
          )
          .setTimestamp();

        await safeReply({ embeds: [infoEmbed] });
        break;

      case 'increase_limit':
        if (currentVoiceChannel.userLimit < 99) {
          const newLimit = currentVoiceChannel.userLimit === 0 ? 2 : currentVoiceChannel.userLimit + 1;
          await currentVoiceChannel.setUserLimit(newLimit);
          await safeReply({ content: `La limite d’utilisateurs a été augmentée à ${newLimit}.` });
        } else {
          await safeReply({ content: 'Limite maximale d’utilisateurs (99) atteinte.' });
        }
        break;

      case 'decrease_limit':
        if (currentVoiceChannel.userLimit > 0) {
          const newLimit = currentVoiceChannel.userLimit - 1;
          await currentVoiceChannel.setUserLimit(newLimit);
          const limitMsg = newLimit === 0 ? 'supprimée (illimitée)' : `diminuée à ${newLimit}`;
          await safeReply({ content: `Limite d’utilisateurs ${limitMsg}.` });
        } else {
          await safeReply({ content: 'La limite d’utilisateurs est déjà illimitée.' });
        }
        break;

      case 'change_bitrate':
        const bitrateOptions = [
          { label: '8 kbps', value: '8000' },
          { label: '16 kbps', value: '16000' },
          { label: '32 kbps', value: '32000' },
          { label: '64 kbps', value: '64000' },
          { label: '96 kbps', value: '96000' },
          { label: '128 kbps (Avantage Boost - Niveau 1)', value: '128000' }
        ];
        
        const bitrateRow = new ActionRowBuilder().addComponents(
          new StringSelectMenuBuilder()
            .setCustomId(`set_bitrate_${channelId}`)
            .setPlaceholder('Sélectionnez un débit binaire')
            .addOptions(bitrateOptions)
        );
        
        await safeReply({
          content: 'Sélectionnez un débit binaire pour votre salon vocal :',
          components: [bitrateRow],
        });
        break;

      case 'change_region':
        const regionOptions = [
          { label: 'Automatique', value: 'auto' },
          { label: 'Brésil', value: 'brazil' },
          { label: 'Europe (Rotterdam)', value: 'rotterdam' },
          { label: 'Hong Kong', value: 'hongkong' },
          { label: 'Inde', value: 'india' },
          { label: 'Japon', value: 'japan' },
          { label: 'Singapour', value: 'singapore' },
          { label: 'Afrique du Sud', value: 'southafrica' },
          { label: 'Sydney', value: 'sydney' },
          { label: 'Centre des États-Unis', value: 'us-central' },
          { label: 'Est des États-Unis', value: 'us-east' },
          { label: 'Sud des États-Unis', value: 'us-south' },
          { label: 'Ouest des États-Unis', value: 'us-west' }
        ];
        
        const regionRow = new ActionRowBuilder().addComponents(
          new StringSelectMenuBuilder()
            .setCustomId(`set_region_${channelId}`)
            .setPlaceholder('Sélectionnez une région')
            .addOptions(regionOptions)
        );
        
        await safeReply({
          content: 'Sélectionnez une région pour votre salon vocal :',
          components: [regionRow],
        });
        break;

      case 'transfer_ownership':
        if (currentVoiceChannel.members.size <= 1) {
          return safeReply({ content: 'Il n’y a aucun autre membre à qui transférer la propriété.' });
        }
        
        const ownerOptions = currentVoiceChannel.members
          .filter(m => m.id !== userId)
          .map(m => ({
            label: m.user.username,
            value: m.id
          }));
        
        const ownerRow = new ActionRowBuilder().addComponents(
          new StringSelectMenuBuilder()
            .setCustomId(`transfer_to_${channelId}`)
            .setPlaceholder('Sélectionnez un nouveau propriétaire')
            .addOptions(ownerOptions)
        );
        
        await safeReply({
          content: 'Sélectionnez un membre à qui transférer la propriété :',
          components: [ownerRow],
        });
        break;

      default:
        //await safeReply({ content: 'Bouton inconnu.', ephemeral: true });
    }
  } catch (error) {
    console.error('Error handling button interaction:', error);
    if (!interaction.replied && !interaction.deferred) {
        await interaction.reply({ content: 'Une erreur est survenue lors du traitement de votre demande.', ephemeral: true });
    } else {
        await interaction.editReply({ content: 'Une erreur est survenue lors du traitement de votre demande.' });
    }
  }
};

const handleModalSubmit = async (interaction) => {
  if (!interaction.isModalSubmit()) return;
  
  if (interaction.customId.startsWith('edit_channel_modal_')) {
    // MODIFICATION : On diffère la réponse immédiatement.
    await interaction.deferReply({ ephemeral: true });
    
    const channelId = interaction.customId.replace('edit_channel_modal_', '');
    const newName = interaction.fields.getTextInputValue('channel_name');
    const newDescription = interaction.fields.getTextInputValue('channel_description');
    
    try {
      const channel = interaction.guild.channels.cache.get(channelId);
      if (!channel) {
        // MODIFICATION : On utilise editReply.
        return await interaction.editReply({ content: 'Salon introuvable.' });
      }

      await channel.setName(newName);
      await TemporaryChannelModel.updateOne(
        { channelId },
        { $set: { name: newName, description: newDescription } }
      );
      
      // MODIFICATION : On utilise editReply.
      await interaction.editReply({ content: 'Nom et description du salon mis à jour avec succès !' });

    } catch (error) {
      console.error('Error updating channel:', error);
      try {
        // MODIFICATION : On utilise editReply.
        await interaction.editReply({ content: 'Une erreur est survenue lors de la mise à jour du salon.' });
      } catch (err2) {
        console.error('Erreur lors de la réponse à l’interaction modal :', err2);
      }
    }
  }
};


const handleSelectMenu = async (interaction) => {
  if (!interaction.isStringSelectMenu()) return;

  try {
    // MODIFICATION : Différer la réponse au début pour toutes les interactions de menu.
    await interaction.deferReply({ ephemeral: true });

    if (interaction.customId.startsWith('disconnect_select_')) {
      const channelId = interaction.customId.replace('disconnect_select_', '');
      const selectedUserId = interaction.values[0];
      
      const channel = interaction.guild.channels.cache.get(channelId);
      if (!channel) {
        return await interaction.editReply({ content: 'Salon introuvable.' });
      }

      const memberToDisconnect = channel.members.get(selectedUserId);
      if (!memberToDisconnect) {
        return await interaction.editReply({ content: 'Membre introuvable dans le salon.' });
      }

      await memberToDisconnect.voice.disconnect();
      return await interaction.editReply({ content: `Déconnecté ${memberToDisconnect.user.username} du salon vocal.` });
    }

    if (interaction.customId.startsWith('set_bitrate_')) {
      const channelId = interaction.customId.replace('set_bitrate_', '');
      const channel = interaction.guild.channels.cache.get(channelId);
      const bitrate = parseInt(interaction.values[0]);
      
      if (!channel) {
        return await interaction.editReply({ content: 'Salon introuvable.' });
      }
      
      await channel.setBitrate(bitrate);
      return await interaction.editReply({ content: `Le débit binaire du salon vocal est réglé à ${bitrate / 1000} kbps.` });
    }
    
  
    if (interaction.customId.startsWith('set_region_')) {
      const channelId = interaction.customId.replace('set_region_', '');
      const channel = interaction.guild.channels.cache.get(channelId);
      const region = interaction.values[0];

      if (!channel) {
        return await interaction.editReply({ content: 'Salon introuvable.' });
      }

      await channel.setRTCRegion(region === 'auto' ? null : region);
      return await interaction.editReply({ content: `La région du salon vocal est réglée sur ${region === 'auto' ? 'Automatique' : region}.` });
    }
    
    if (interaction.customId.startsWith('transfer_to_')) {
      const channelId = interaction.customId.replace('transfer_to_', '');
      const newOwnerId = interaction.values[0];
      
      const channel = interaction.guild.channels.cache.get(channelId);
      if (!channel) {
        return await interaction.editReply({ content: 'Salon introuvable.' });
      }
      
      const newOwner = channel.members.get(newOwnerId);
      if (!newOwner) {
        return await interaction.editReply({ content: 'Le membre sélectionné n’est plus dans le salon.' });
      }
      
      await channel.permissionOverwrites.edit(
        interaction.user.id,
        { ManageChannels: false }
      );
      
      await channel.permissionOverwrites.edit(
        newOwnerId,
        { ManageChannels: true, Connect: true, Speak: true }
      );
      
      await TemporaryChannelModel.updateOne(
        { channelId },
        { $set: { userId: newOwnerId } }
      );
      
      return await interaction.editReply({
        content: `La propriété du salon a été transférée à ${newOwner.user.username}.`
      });
    }

  } catch (error) {
    console.error('Error handling select menu interaction:', error);
    try {
      if (interaction.deferred || interaction.replied) {
        await interaction.editReply({ content: 'Une erreur est survenue lors du traitement de votre sélection.' });
      } else {
        // Cette partie est une sécurité, mais normalement l'interaction est déjà différée.
        await interaction.reply({ content: 'Une erreur est survenue lors du traitement de votre sélection.', ephemeral: true });
      }
    } catch (err2) {
      console.error('Erreur lors de la réponse à l’interaction select menu :', err2);
    }
  }
};


module.exports = (client) => {
  setupIntervals(client);
  
  client.on('ready', async () => {
    try {
      await loadConfig();
      await checkOutdatedCentralizedControls(client);
      client.guilds.cache.forEach(guild => sendOrUpdateCentralizedEmbed(client, guild));
    } catch (error) {
      console.error('Error during ready event:', error);
    }
  });

  client.on('voiceStateUpdate', (oldState, newState) => handleVoiceStateUpdate(client, oldState, newState));

  client.on('interactionCreate', async (interaction) => {
    try {
        if (interaction.isButton()) {
            await handleButtonInteraction(interaction);
        } else if (interaction.isModalSubmit()) {
            await handleModalSubmit(interaction);
        } else if (interaction.isStringSelectMenu()) {
            await handleSelectMenu(interaction);
        }
    } catch (error) {
        console.error("Critical error in interactionCreate:", error);
        // Attempt to inform the user if possible
        if (interaction.isRepliable()) {
            const payload = { content: 'Une erreur critique est survenue. L\'action n\'a pas pu être complétée.', ephemeral: true };
            if (interaction.deferred || interaction.replied) {
                await interaction.followUp(payload).catch(() => {});
            } else {
                await interaction.reply(payload).catch(() => {});
            }
        }
    }
  });
};

module.exports.loadConfig = loadConfig;
module.exports.sendOrUpdateCentralizedEmbed = sendOrUpdateCentralizedEmbed;