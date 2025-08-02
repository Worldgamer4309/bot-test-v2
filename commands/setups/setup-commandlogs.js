const checkPermissions = require('../../utils/checkPermissions');
const { SlashCommandBuilder, PermissionsBitField, EmbedBuilder } = require('discord.js');
const { commandLogsCollection } = require('../../mongodb');
const cmdIcons = require('../../UI/icons/commandicons');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('setup-commandlogs')
    .setDescription('Gérer la configuration des logs de commandes.')
    .setDefaultMemberPermissions(PermissionsBitField.Flags.ManageGuild)
    // Subcommand: set
    .addSubcommand(subcommand =>
      subcommand
        .setName('set')
        .setDescription('Activer ou désactiver les logs des commandes.')
        .addBooleanOption(option =>
          option
            .setName('enabled')
            .setDescription('Définir sur vrai pour activer les logs, faux pour les désactiver.')
            .setRequired(true)
        )
        .addChannelOption(option =>
          option
            .setName('channel')
            .setDescription('Le salon où envoyer les logs d’exécution des commandes (obligatoire si activé).')
            .setRequired(false)
        )
    )
    // Subcommand: view
    .addSubcommand(subcommand =>
      subcommand
        .setName('view')
        .setDescription('Voir la configuration actuelle des logs de commandes.')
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

    if (interaction.isCommand && interaction.isCommand()) {
      
    const subcommand = interaction.options.getSubcommand();
    const { guild } = interaction;
    if (!guild) {
      return interaction.reply({ content: 'Cette commande ne peut être utilisée que dans un serveur.', ephemeral: true });
    }
    const guildId = guild.id;

 
    if (subcommand === 'set') {
      const guild = interaction.guild;
      const serverId = interaction.guild.id;
      if (!await checkPermissions(interaction)) return;
      if (!interaction.member.permissions.has(PermissionsBitField.Flags.ManageGuild)) {
        const embed = new EmbedBuilder()
          .setColor('#ff0000')
          .setDescription('Vous n\'avez pas la permission d\'utiliser cette commande.');
        return interaction.reply({ embeds: [embed], ephemeral: true });
      }

      const enabled = interaction.options.getBoolean('enabled');
      const channel = interaction.options.getChannel('channel');

      if (enabled) {
      
        if (!channel) {
          return interaction.reply({ content: 'Veuillez spécifier un salon lorsque vous activez les logs des commandes.', ephemeral: true });
        }
      
        if (!channel.isTextBased()) {
          return interaction.reply({ content: 'Veuillez sélectionner un salon textuel.', ephemeral: true });
        }

        await commandLogsCollection.updateOne(
          { guildId, isConfig: true },
          { $set: { channelId: channel.id, enabled: true, isConfig: true } },
          { upsert: true }
        );

        return interaction.reply({
          content: `Les logs d'exécution de commandes ont été **activés** et seront envoyés dans <#${channel.id}>.`,
          ephemeral: true,
        });
      } else {
     
        await commandLogsCollection.updateOne(
          { guildId, isConfig: true },
          { $set: { enabled: false, isConfig: true } },
          { upsert: true }
        );

        return interaction.reply({
          content: 'Les logs de l’exécution des commandes a été **désactivée** pour ce serveur.',
          ephemeral: true,
        });
      }
    }

 
    else if (subcommand === 'view') {
      const guild = interaction.guild;
      const serverId = interaction.guild.id;
      if (!await checkPermissions(interaction)) return;
      const config = await commandLogsCollection.findOne({ guildId, isConfig: true });
      const embed = new EmbedBuilder()
        .setColor('#3498db')
        .setTitle('Configuration des logs de commandes')
        .setTimestamp();

      if (!config || config.enabled === false) {
        embed.setDescription('Les logs des commandes est actuellement **désactivée** pour ce serveur.');
      } else {
        embed.setDescription('Les logs des commandes est **activée** pour ce serveur.')
          .addFields(
            { name: 'Salon de logs', value: `<#${config.channelId}>`, inline: true },
            { name: 'Statut', value: 'Activée', inline: true }
          );
      }

      return interaction.reply({ embeds: [embed], ephemeral: true });
    }
  } else {
 
    const embed = new EmbedBuilder()
        .setColor('#3498db')
        .setAuthor({ 
            name: "Alerte !", 
            iconURL: cmdIcons.dotIcon,
            url: "https://discord.gg/PxK48bcgfH"
        })
        .setDescription('- Cette commande peut uniquement être utilisée via les commandes slash !\n- Veuillez utiliser `/setup-commandlogs`')
        .setTimestamp();

    await interaction.reply({ embeds: [embed] });
}
  },
};