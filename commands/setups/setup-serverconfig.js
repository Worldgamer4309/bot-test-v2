const { SlashCommandBuilder, EmbedBuilder, PermissionsBitField } = require('discord.js');
const { serverConfigCollection } = require('../../mongodb'); 
const cmdIcons = require('../../UI/icons/commandicons');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('setup-serverconfig')
    .setDescription('Gérer la configuration spécifique du serveur')
    .setDefaultMemberPermissions(PermissionsBitField.Flags.ManageChannels)
    .addSubcommand(sub =>
      sub
        .setName('set')
        .setDescription('Définir les gestionnaires du bot et le préfixe du serveur')
        .addStringOption(option =>
          option.setName('botmanagers')
            .setDescription('Liste d\'ID utilisateur séparés par des virgules à ajouter comme gestionnaires')
            .setRequired(false))
        .addStringOption(option =>
          option.setName('prefix')
            .setDescription('Définir le préfixe du serveur')
            .setRequired(false))
    )

    // Subcommand: View current configuration
    .addSubcommand(sub =>
      sub
        .setName('view')
        .setDescription('Afficher la configuration actuelle du serveur')
    )

    // Subcommand: Edit configuration (Remove managers & Reset prefix)
    .addSubcommand(sub =>
      sub
        .setName('edit')
        .setDescription('Modifier les gestionnaires du bot ou réinitialiser le préfixe')
        .addStringOption(option =>
          option.setName('removebotmanagers')
            .setDescription('Liste d\'ID utilisateur séparés par des virgules à retirer des gestionnaires')
            .setRequired(false))
        .addBooleanOption(option =>
          option.setName('resetprefix')
            .setDescription('Réinitialiser le préfixe par défaut')
            .setRequired(false))
    ),

    // ✅ PROPRIÉTÉ AJOUTÉE
    // Mettez ceci à 'true' si la commande ou l'une de ses sous-commandes
    // ne doit fonctionner que sur un serveur.
    // Pour /bot, 'false' est correct car tout peut fonctionner en MP.
    guildOnly: true,

    // ✅ PROPRIÉTÉ AJOUTÉE
    // Votre handler 'interactionCreate' utilise les catégories, il est donc bon de la définir.
    category: 'bot',
  
  async execute(interaction) {
    const subcommand = interaction.options.getSubcommand();
    const guild = interaction.guild;
    const serverId = guild.id;


    let configData = await serverConfigCollection.findOne({ serverId });

  
    const botManagers = configData ? configData.botManagers || [] : [];
    if (!botManagers.includes(interaction.user.id) && interaction.user.id !== guild.ownerId) {
      return interaction.reply({ 
        content: '❌ Seul le **propriétaire du serveur** ou les **gestionnaires du bot** peuvent utiliser cette commande.',
        ephemeral: true 
      });
    }

    // **Subcommand: SET**
    if (subcommand === 'set') {
      const botManagersInput = interaction.options.getString('botmanagers');
      const prefix = interaction.options.getString('prefix');

      let updatedBotManagers = botManagers;

   
      if (botManagersInput) {
        const newManagers = botManagersInput.split(',').map(id => id.trim());
        updatedBotManagers = [...new Set([...botManagers, ...newManagers])]; 
      }

      try {
        await serverConfigCollection.updateOne(
          { serverId },
          { $set: { serverId, botManagers: updatedBotManagers, prefix: prefix || configData?.prefix || '!' } },
          { upsert: true }
        );

        return interaction.reply({ content: `✅ Configuration mise à jour avec succès.`, ephemeral: true });
      } catch (error) {
        console.error('Error updating config:', error);
        return interaction.reply({ content: '❌ Erreur lors de l’enregistrement de la configuration.', ephemeral: true });
      }
    }

    // **Subcommand: VIEW**
    if (subcommand === 'view') {
      if (!configData) {
        return interaction.reply({ content: '⚠ Aucune configuration trouvée pour ce serveur.', ephemeral: true });
      }

      const embed = new EmbedBuilder()
        .setColor('#3498db')
        .setTitle('Configuration du serveur')
        .setDescription(`**ID du serveur :** ${configData.serverId}\n**Gestionnaires du bot :** ${configData.botManagers.join(', ') || 'Aucun'}\n**Préfixe :** ${configData.prefix || '!'}`)
        .setTimestamp();

      return interaction.reply({ embeds: [embed], ephemeral: true });
    }

    // **Subcommand: EDIT**
    if (subcommand === 'edit') {
      const removeBotManagersInput = interaction.options.getString('removebotmanagers');
      const resetPrefix = interaction.options.getBoolean('resetprefix');

      let updatedBotManagers = botManagers;

     
      if (removeBotManagersInput) {
        const removeManagers = removeBotManagersInput.split(',').map(id => id.trim());
        updatedBotManagers = botManagers.filter(id => !removeManagers.includes(id)); 
      }

      try {
        await serverConfigCollection.updateOne(
          { serverId },
          { $set: { botManagers: updatedBotManagers, prefix: resetPrefix ? '!' : configData?.prefix } }
        );

        return interaction.reply({ content: '✅ Configuration mise à jour avec succès.', ephemeral: true });
      } catch (error) {
        console.error('Error editing config:', error);
        return interaction.reply({ content: '❌ Erreur lors de la mise à jour de la configuration.', ephemeral: true });
      }
      
    } else {
     
      const embed = new EmbedBuilder()
        .setColor('#3498db')
        .setAuthor({
          name: "Alerte !",
          iconURL: cmdIcons.dotIcon,
          url: "https://discord.gg/PxK48bcgfH"
        })
        .setDescription('- Cette commande ne peut être utilisée qu’avec les commandes slash !\n- Veuillez utiliser `/setup-serverconfig`')
        .setTimestamp();

      return interaction.reply({ embeds: [embed] });
    }
  }
};