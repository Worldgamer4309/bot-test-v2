const { SlashCommandBuilder, EmbedBuilder, PermissionsBitField, ChannelSelectMenuBuilder, ChannelType, RoleSelectMenuBuilder } = require('discord.js');
const { VoiceChannelModel} = require('../../models/autoVoice/schema');
const { sendOrUpdateCentralizedEmbed, loadConfig } = require('../../events/voiceChannelHandler');
const checkPermissions = require('../../utils/checkPermissions');
const cmdIcons = require('../../UI/icons/commandicons');

module.exports = {
    data: new SlashCommandBuilder()
    .setName('setup-autovoice')
    .setDescription('Configurer ou gérer les salons vocaux automatiques')
    .setDefaultMemberPermissions(PermissionsBitField.Flags.ManageChannels)
    .addSubcommand(sub =>
      sub.setName('set')
        .setDescription('Configurer les salons vocaux automatiques')
        .addChannelOption(option =>
          option.setName('voice_channel')
            .setDescription('Le salon vocal principal où les utilisateurs rejoindront pour créer leur propre salon')
            .addChannelTypes(ChannelType.GuildVoice)
            .setRequired(true))
        .addChannelOption(option =>
          option.setName('manager_channel')
            .setDescription('Le salon textuel où les contrôles de gestion seront affichés')
            .addChannelTypes(ChannelType.GuildText)
            .setRequired(true))
        .addBooleanOption(option =>
          option.setName('status')
            .setDescription('Activer ou désactiver les salons vocaux automatiques')
            .setRequired(true))
        .addRoleOption(option =>
          option.setName('required_role')
            .setDescription('Rôle requis pour créer des salons vocaux (laisser vide pour tout le monde)')
            .setRequired(false))
    )
    .addSubcommand(sub =>
      sub.setName('view')
        .setDescription('Voir les paramètres actuels des salons vocaux automatiques')),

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
    const guild = interaction.guild;
    const serverID = guild.id;

    if (!await checkPermissions(interaction)) return;
    const subcommand = interaction.options.getSubcommand();
    
    if (subcommand === 'set') {
      const voiceChannel = interaction.options.getChannel('voice_channel');
      const managerChannel = interaction.options.getChannel('manager_channel');
      const requiredRole = interaction.options.getRole('required_role');
      const status = interaction.options.getBoolean('status');
      
      const allowedRoleIds = requiredRole ? [requiredRole.id] : [];
      
      // Update or create the configuration
      await VoiceChannelModel.findOneAndUpdate(
        { serverId: serverID },
        {
          serverId: serverID,
          voiceChannelId: voiceChannel.id,
          managerChannelId: managerChannel.id,
          allowedRoleIds: allowedRoleIds,
          status: status,
          ownerId: guild.ownerId
        },
        { upsert: true, new: true }
      );
      
      // Reload config and update the embeds
      await loadConfig();
      await sendOrUpdateCentralizedEmbed(interaction.client, guild);
      
      const roleText = requiredRole ? `Rôle requis : ${requiredRole.name}` : 'Aucun rôle requis (tous les membres peuvent créer des salons)';
      
      return interaction.reply({
        content: `✅ Les salons vocaux automatiques ont été ${status ? 'activés' : 'désactivés'} !\n\nSalon principal : ${voiceChannel.name}\nSalon de gestion : ${managerChannel.name}\n${roleText}`,
        ephemeral: true
      });
    } else if (subcommand === 'view') {
      const config = await VoiceChannelModel.findOne({ serverId: serverID });
      
      if (!config) {
        return interaction.reply({
          content: 'Aucune configuration de salons vocaux automatiques trouvée pour ce serveur.',
          ephemeral: true
        });
      }
      
      const voiceChannel = guild.channels.cache.get(config.voiceChannelId) || 'Salon introuvable';
      const managerChannel = guild.channels.cache.get(config.managerChannelId) || 'Salon introuvable';
      
      let roleText = 'Aucun (tous les membres peuvent créer des salons)';
      if (config.allowedRoleIds && config.allowedRoleIds.length > 0) {
        const roles = config.allowedRoleIds.map(roleId => {
          const role = guild.roles.cache.get(roleId);
          return role ? role.name : 'Rôle inconnu';
        }).join(', ');
        roleText = roles;
      }
      
      const embed = new EmbedBuilder()
        .setColor('#3498db')
        .setTitle('Configuration des salons vocaux automatiques')
        .addFields(
          { name: 'Statut', value: config.status ? '✅ Activé' : '❌ Désactivé', inline: true },
          { name: 'Salon Vocal Principal', value: typeof voiceChannel === 'string' ? voiceChannel : voiceChannel.name, inline: true },
          { name: 'Salon de Gestion', value: typeof managerChannel === 'string' ? managerChannel : managerChannel.name, inline: true },
          { name: 'Rôle(s) Requis', value: roleText, inline: false }
        )
        .setTimestamp();
      
      return interaction.reply({
        embeds: [embed],
        ephemeral: true
      });
    }
  } else {
    const embed = new EmbedBuilder()
        .setColor('#3498db')
        .setAuthor({ 
            name: "Alerte !", 
            iconURL: cmdIcons.dotIcon,
            url: "https://discord.gg/PxK48bcgfH"
        })
        .setDescription('- Cette commande peut uniquement être utilisée via les commandes slash !\n- Veuillez utiliser `/setup-autovoice`')
        .setTimestamp();

    await interaction.reply({ embeds: [embed] });
}
  }
};