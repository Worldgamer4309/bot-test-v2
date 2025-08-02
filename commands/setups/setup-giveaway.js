const { SlashCommandBuilder, EmbedBuilder, ButtonBuilder, ButtonStyle, ActionRowBuilder, PermissionFlagsBits } = require('discord.js');
const ms = require('ms');
const { saveGiveaway, getGiveaways, deleteGiveaway } = require('../../mongodb');
const cmdIcons = require('../../UI/icons/commandicons');
const lang = require('../../events/loadLanguage');
const checkPermissions = require('../../utils/checkPermissions');
const giveawayCommand = new SlashCommandBuilder()
  .setName('setup-giveaway')
  .setDescription(lang.giveawayDescription)
  .addSubcommand(subcommand =>
    subcommand
      .setName('start')
      .setDescription('Lancer un giveaway')
      .addStringOption(option => option.setName('title').setDescription('Titre du giveaway').setRequired(true))
      .addStringOption(option => option.setName('description').setDescription('Description du giveaway').setRequired(true))
      .addStringOption(option => option.setName('prize').setDescription('Description du prix').setRequired(true))
      .addStringOption(option => option.setName('duration').setDescription('Durée du giveaway (ex: 1m, 24h, 3d, 1 semaine)').setRequired(true))
      .addIntegerOption(option => option.setName('winners').setDescription('Nombre de gagnants').setRequired(false))
      .addChannelOption(option => option.setName('channel').setDescription('Salon pour le giveaway').setRequired(false))
      .addRoleOption(option => option.setName('roles').setDescription('Rôle requis pour participer').setRequired(false))
  )
  .addSubcommand(subcommand =>
    subcommand
      .setName('edit')
      .setDescription('Modifier un giveaway existant')
      .addStringOption(option => option.setName('message_id').setDescription('ID du message du giveaway').setRequired(true))
      .addStringOption(option => option.setName('title').setDescription('Nouveau titre du giveaway').setRequired(false))
      .addStringOption(option => option.setName('description').setDescription('Nouvelle description du giveaway').setRequired(false))
      .addStringOption(option => option.setName('prize').setDescription('Nouvelle description du prix').setRequired(false)) 
      .addStringOption(option => option.setName('duration').setDescription('Nouvelle durée (ex: 1m, 24h, 3d)').setRequired(false))
      .addIntegerOption(option => option.setName('winners').setDescription('Nouveau nombre de gagnants').setRequired(false))
      .addRoleOption(option => option.setName('roles').setDescription('Nouveau rôle requis pour participer').setRequired(false))
  )
  .addSubcommand(subcommand =>
    subcommand
      .setName('end')
      .setDescription('Terminer un giveaway prématurément')
      .addStringOption(option => option.setName('message_id').setDescription('ID du message du giveaway').setRequired(true))
  )
  .addSubcommand(subcommand =>
    subcommand
      .setName('reroll')
      .setDescription('Relancer un giveaway terminé')
      .addStringOption(option => option.setName('message_id').setDescription('ID du message du giveaway terminé').setRequired(true))
      .addIntegerOption(option => option.setName('winners').setDescription('Nombre de gagnants à relancer').setRequired(false))
  );

module.exports = {
  data: giveawayCommand,
  
    // ✅ PROPRIÉTÉ AJOUTÉE
    // Mettez ceci à 'true' si la commande ou l'une de ses sous-commandes
    // ne doit fonctionner que sur un serveur.
    // Pour /bot, 'false' est correct car tout peut fonctionner en MP.
    guildOnly: true,

    // ✅ PROPRIÉTÉ AJOUTÉE
    // Votre handler 'interactionCreate' utilise les catégories, il est donc bon de la définir.
    category: 'bot',

  async execute(interaction) {
    if (interaction.isCommand && interaction.isCommand()) {
    if (!await checkPermissions(interaction)) return;
    if (!interaction.member.permissions.has(PermissionFlagsBits.ModerateMembers)) {
      const embed = new EmbedBuilder()
        .setColor('#ff0000')
        .setDescription(lang.giveawayNoPermissions);
      return interaction.reply({ embeds: [embed], ephemeral: true });
    }

    const subcommand = interaction.options.getSubcommand();

    switch (subcommand) {
      case 'start':
        await handleStartGiveaway(interaction);
        break;
      case 'edit':
        await handleEditGiveaway(interaction);
        break;
      case 'end':
        await handleEndGiveaway(interaction);
        break;
      case 'reroll':
        await handleRerollGiveaway(interaction);
        break;
    }
  } else {
    const embed = new EmbedBuilder()
        .setColor('#3498db')
        .setAuthor({ 
            name: "Alerte !", 
            iconURL: cmdIcons.dotIcon,
            url: "https://discord.gg/PxK48bcgfH"
        })
        .setDescription('- Cette commande ne peut être utilisée que via les commandes slash !\n- Veuillez utiliser `/setup-giveaway`')
        .setTimestamp();

    await interaction.reply({ embeds: [embed] });
}
  }
};

async function handleStartGiveaway(interaction) {
  const title = interaction.options.getString('title');
  const description = interaction.options.getString('description');
  const prize = interaction.options.getString('prize');
  const duration = interaction.options.getString('duration');
  const winners = interaction.options.getInteger('winners') || 1;
  const channel = interaction.options.getChannel('channel') || interaction.channel;
  const role = interaction.options.getRole('roles');

  const giveawayEndTime = Date.now() + ms(duration);

  const giveawayEmbed = new EmbedBuilder()
    .setTitle(title)
    .setDescription(`${description}\n\nRécompense : **${prize}**\nSe termine : <t:${Math.floor(giveawayEndTime / 1000)}:R>\nGagnants : ${winners}`)
    .setColor(0x7289da);

  const message = await channel.send({ embeds: [giveawayEmbed], components: [createGiveawayButtons({ entries: [] })] });

  const giveaway = {
    messageId: message.id,
    title,
    description,
    prize,
    endTime: giveawayEndTime,
    winners,
    channel: channel.id,
    role: role ? role.id : null,
    entries: [],
  };

  if (!interaction.client.giveaways) {
    interaction.client.giveaways = [];
  }

  interaction.client.giveaways.push(giveaway);
  await saveGiveaway(giveaway);

  await interaction.reply({ content: lang.giveawayStarted, ephemeral: true });
}

async function handleEditGiveaway(interaction) {
  const messageId = interaction.options.getString('message_id');
  const giveaway = interaction.client.giveaways.find(g => g.messageId === messageId);

  if (!giveaway) {
    return interaction.reply({ content: 'Giveaway introuvable. Veuillez vérifier l’identifiant du message.', ephemeral: true });
  }

  // Get updated values
  const title = interaction.options.getString('title') || giveaway.title;
  const description = interaction.options.getString('description') || giveaway.description;
  const prize = interaction.options.getString('prize') || giveaway.prize;
  const durationString = interaction.options.getString('duration');
  const winners = interaction.options.getInteger('winners') || giveaway.winners;
  const role = interaction.options.getRole('roles');

  // Update end time if duration is provided
  let endTime = giveaway.endTime;
  if (durationString) {
    endTime = Date.now() + ms(durationString);
  }

  // Update giveaway object
  giveaway.title = title;
  giveaway.description = description;
  giveaway.prize = prize;
  giveaway.endTime = endTime;
  giveaway.winners = winners;
  giveaway.role = role ? role.id : giveaway.role;

  // Update embed
  try {
    const channel = await interaction.client.channels.fetch(giveaway.channel);
    const message = await channel.messages.fetch(messageId);

    const updatedEmbed = new EmbedBuilder()
      .setTitle(title)
      .setDescription(`${description}\n\n🎁 Récompense : **${prize}**\n⏳ Se termine : <t:${Math.floor(endTime / 1000)}:R>\n🏆 Gagnant(s) : ${winners}`)
      .setColor(0x7289da);

    await message.edit({
      embeds: [updatedEmbed],
      components: [createGiveawayButtons(giveaway)]
    });

    // Save to database
    await saveGiveaway(giveaway);

    return interaction.reply({ content: 'Le giveaway a été mis à jour avec succès !', ephemeral: true });
  } catch (error) {
    console.error('Error updating giveaway:', error);
    return interaction.reply({ content: '❌ Impossible de mettre à jour le giveaway. Vérifiez si le message existe toujours.', ephemeral: true });
  }
}

async function handleEndGiveaway(interaction) {
  const messageId = interaction.options.getString('message_id');
  const giveaway = interaction.client.giveaways.find(g => g.messageId === messageId);

  if (!giveaway) {
    return interaction.reply({ content: '❌ Giveaway introuvable. Assurez-vous que l’ID du message est correct.', ephemeral: true });
  }

  try {
    await interaction.deferReply({ ephemeral: true });
    
    // End the giveaway immediately
    const channel = await interaction.client.channels.fetch(giveaway.channel);
    
    // Draw winners
    const winners = [];
    const entries = [...giveaway.entries]; // Create a copy to avoid modifying the original
    
    while (winners.length < giveaway.winners && entries.length > 0) {
      const winnerIndex = Math.floor(Math.random() * entries.length);
      const winnerId = entries.splice(winnerIndex, 1)[0];
      winners.push(`<@${winnerId}>`);
    }

    // Send winners announcement
    await channel.send({
      embeds: [{
        title: '🎉 Giveaway terminé ! 🎉',
        description: `Prix : **${giveaway.prize}**\nGagnant(s) : ${winners.length > 0 ? winners.join(', ') : 'Aucune participation valide.'}`,
        color: 0x7289da
      }]
    });

    // Update the original giveaway message to show it's ended
    try {
      const message = await channel.messages.fetch(messageId);
      const updatedEmbed = EmbedBuilder.from(message.embeds[0])
        .setDescription(`${giveaway.description}\n\nPrix : **${giveaway.prize}**\n**Le giveaway est terminé**\nGagnant(s) : ${winners.length > 0 ? winners.join(', ') : 'Aucune participation valide.'}`)
        .setColor(0x555555);
      
      await message.edit({ 
        embeds: [updatedEmbed],
        components: [] // Remove buttons
      });
    } catch (error) {
      console.error('Error updating ended giveaway message:', error);
    }

    // Remove from client and database
    interaction.client.giveaways = interaction.client.giveaways.filter(g => g.messageId !== messageId);
    await deleteGiveaway(messageId);

    return interaction.editReply({ content: 'Le giveaway s’est terminé avec succès !', ephemeral: true });
  } catch (error) {
    console.error('Error ending giveaway:', error);
    return interaction.editReply({ content: 'Échec lors de la fin du giveaway. Veuillez vérifier si le message existe toujours.', ephemeral: true });
  }
}

async function handleRerollGiveaway(interaction) {
  const messageId = interaction.options.getString('message_id');
  const winnerCount = interaction.options.getInteger('winners') || 1;

  try {
    await interaction.deferReply({ ephemeral: true });

    // Try to find the giveaway in database first (it might be already ended)
    const allGiveaways = await getGiveaways();
    let giveaway = allGiveaways.find(g => g.messageId === messageId);
    
    // If not in database, check active giveaways
    if (!giveaway) {
      giveaway = interaction.client.giveaways.find(g => g.messageId === messageId);
    }

    if (!giveaway) {
      // If still not found, try to fetch message to check if it was a giveaway
      try {
        const channel = interaction.channel;
        const message = await channel.messages.fetch(messageId);
        
        if (!message.embeds.length || !message.embeds[0].title || !message.embeds[0].description.includes('Prize:')) {
          return interaction.editReply({ content: 'Ce message ne semble pas être un giveaway.', ephemeral: true });
        }
        
        // Extract entries from message if possible
        // This is a fallback if the giveaway isn't in the database
        giveaway = {
          messageId: messageId,
          channel: channel.id,
          entries: []
        };
        
        // Try to fetch entries from reactions if available
        if (message.reactions.cache.size > 0) {
          const reaction = message.reactions.cache.first();
          const users = await reaction.users.fetch();
          giveaway.entries = users.filter(user => !user.bot).map(user => user.id);
        }
      } catch (error) {
        console.error('Error fetching message for reroll:', error);
        return interaction.editReply({ content: 'Impossible de trouver le message du giveaway. Veuillez vérifier si le message existe toujours.', ephemeral: true });
      }
    }

    if (!giveaway.entries || giveaway.entries.length === 0) {
      return interaction.editReply({ content: "Ce giveaway n’a aucune participation à relancer.", ephemeral: true });
    }

    // Draw new winners
    const winners = [];
    const entries = [...giveaway.entries]; // Copy array to avoid modifying original
    
    while (winners.length < winnerCount && entries.length > 0) {
      const winnerIndex = Math.floor(Math.random() * entries.length);
      const winnerId = entries.splice(winnerIndex, 1)[0];
      winners.push(`<@${winnerId}>`);
    }

    // Send reroll announcement
    const channel = await interaction.client.channels.fetch(giveaway.channel);
    await channel.send({
      embeds: [{
        title: '🎉 Giveaway relancé ! 🎉',
        description: `Nouveaux gagnants pour ${giveaway.prize || 'le giveaway'} : ${winners.length > 0 ? winners.join(', ') : 'Aucune participation valide.'}`,
        color: 0x7289da
      }]
    });

    return interaction.editReply({ content: 'Giveaway relancé avec succès !', ephemeral: true });
  } catch (error) {
    console.error('Error rerolling giveaway:', error);
    return interaction.editReply({ content: 'Échec du relancement du giveaway. Veuillez vérifier si le message existe toujours.', ephemeral: true });
  }
}

function createGiveawayButtons(giveaway) {
  const enterButton = new ButtonBuilder()
    .setCustomId('enter_giveaway')
    .setLabel(`🎉 Participer au Giveaway (${giveaway.entries.length})`)
    .setStyle(ButtonStyle.Danger);

  const viewButton = new ButtonBuilder()
    .setCustomId('view_participants')
    .setLabel('Participants')
    .setStyle(ButtonStyle.Secondary);

  return new ActionRowBuilder().addComponents(enterButton, viewButton);
}