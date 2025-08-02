const { commandLogsCollection } = require('../mongodb');
const { EmbedBuilder } = require('discord.js');

module.exports = async function commandExecutionHandler(client) {
  client.on('interactionCreate', async (interaction) => {
    if (!interaction.isCommand()) return;

    const { commandName } = interaction;
    const user = interaction.user || {};
    const guild = interaction.guild || {};
    const channel = interaction.channel || {};

   
    const logData = {
      commandName: commandName || 'inconnu',
      userId: user.id || 'inconnu',
      userName: user.tag || 'inconnu',
      guildId: guild.id || null,
      channelId: channel.id || 'inconnu',
      timestamp: new Date(),
      isConfig: false,
    };

    try {
      await commandLogsCollection.insertOne(logData);
    } catch (err) {
      console.error('❌ Échec de l\'enregistrement de l\'exécution de la commande :', err);
    }

   
    if (!guild.id) return;

    try {
      const config = await commandLogsCollection.findOne({ guildId: guild.id, isConfig: true });
      if (!config?.enabled || !config?.channelId) return;

      const logChannel = client.channels.cache.get(config.channelId);
      if (!logChannel) return;

      const embed = new EmbedBuilder()
        .setTitle('📜 Commande exécutée')
        .setColor('#3498db')
        .addFields(
          { name: 'Utilisateur', value: user.tag || 'Inconnu', inline: true },
          { name: 'Commande', value: `/${commandName}`, inline: true },
          { name: 'Salon', value: channel.id ? `<#${channel.id}>` : 'Inconnu', inline: true }
        )
        .setTimestamp();

      await logChannel.send({ embeds: [embed] });
    } catch (error) {
      //console.error('❌ Erreur lors de l\'envoi du log de la commande :', error);
    }
  });
};
