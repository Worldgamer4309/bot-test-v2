const { SlashCommandBuilder, EmbedBuilder, PermissionsBitField } = require('discord.js');
const { VoiceChannelModel, ServerConfigModel } = require('../../models/autoVoice/schema');
const { loadConfig, sendOrUpdateCentralizedEmbed } = require('../../events/voiceChannelHandler');
const checkPermissions = require('../../utils/checkPermissions');
const cmdIcons = require('../../UI/icons/commandicons');
module.exports = {
  data: new SlashCommandBuilder()
    .setName('manage-autovoice')
    .setDescription('Gérer les paramètres des salons vocaux automatiques')
    .setDefaultMemberPermissions(PermissionsBitField.Flags.ManageChannels)
    .addSubcommand(sub =>
      sub.setName('add-role')
        .setDescription('Ajouter un rôle autorisé à créer des salons vocaux')
        .addRoleOption(option =>
          option.setName('role')
            .setDescription('Rôle à ajouter')
            .setRequired(true)))
    .addSubcommand(sub =>
      sub.setName('remove-role')
        .setDescription('Retirer un rôle autorisé à créer des salons vocaux')
        .addRoleOption(option =>
          option.setName('role')
            .setDescription('Rôle à retirer')
            .setRequired(true)))
    .addSubcommand(sub =>
      sub.setName('list-roles')
        .setDescription('Lister tous les rôles autorisés à créer des salons vocaux'))
    .addSubcommand(sub =>
      sub.setName('clear-roles')
        .setDescription('Réinitialiser tous les rôles (autorise tout le monde à créer des salons)')),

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
    const serverID = interaction.guild.id;
    
   
    if (!await checkPermissions(interaction)) return;
    
   
    const config = await VoiceChannelModel.findOne({ serverId: serverID });
    if (!config) {
      return interaction.reply({
        content: '❌ Aucune configuration de salon vocal automatique trouvée pour ce serveur. Veuillez d’abord utiliser `/setup-autovoice set`.',
        ephemeral: true
      });
    }
    
    const subcommand = interaction.options.getSubcommand();
    
    switch (subcommand) {
      case 'add-role': {
        const role = interaction.options.getRole('role');
        const allowedRoleIds = config.allowedRoleIds || [];
        
        if (allowedRoleIds.includes(role.id)) {
          return interaction.reply({
            content: `Le rôle ${role.name} est déjà autorisé à créer des salons vocaux.`,
            ephemeral: true
          });
        }
        
        allowedRoleIds.push(role.id);
        
        await VoiceChannelModel.updateOne(
          { serverId: serverID },
          { $set: { allowedRoleIds: allowedRoleIds } }
        );
        
        await loadConfig();
        
        return interaction.reply({
          content: `✅ Le rôle ${role.name} peut désormais créer des salons vocaux.`,
          ephemeral: true
        });
      }
      
      case 'remove-role': {
        const role = interaction.options.getRole('role');
        const allowedRoleIds = config.allowedRoleIds || [];
        
        if (!allowedRoleIds.includes(role.id)) {
          return interaction.reply({
            content: `Le rôle ${role.name} ne fait pas partie de la liste des rôles autorisés.`,
            ephemeral: true
          });
        }
        
        const updatedRoles = allowedRoleIds.filter(id => id !== role.id);
        
        await VoiceChannelModel.updateOne(
          { serverId: serverID },
          { $set: { allowedRoleIds: updatedRoles } }
        );
        
        await loadConfig();
        
        return interaction.reply({
          content: `✅ Le rôle ${role.name} a été retiré de la liste des rôles autorisés.`,
          ephemeral: true
        });
      }
      
      case 'list-roles': {
        const allowedRoleIds = config.allowedRoleIds || [];
        
        if (allowedRoleIds.length === 0) {
          return interaction.reply({
            content: 'Aucun rôle spécifique n’est requis — tout membre peut créer des salons vocaux.',
            ephemeral: true
          });
        }
        
        const rolesList = allowedRoleIds.map(roleId => {
          const role = guild.roles.cache.get(roleId);
          return role ? `- ${role.name}` : `- Rôle inconnu (${roleId})`;
        }).join('\n');
        
        const embed = new EmbedBuilder()
          .setColor('#3498db')
          .setTitle('Rôles autorisés à créer des salons vocaux')
          .setDescription(rolesList)
          .setTimestamp();
        
        return interaction.reply({
          embeds: [embed],
          ephemeral: true
        });
      }
      
      case 'clear-roles': {
        await VoiceChannelModel.updateOne(
          { serverId: serverID },
          { $set: { allowedRoleIds: [] } }
        );
        
        await loadConfig();
        
        return interaction.reply({
          content: '✅ Toutes les restrictions de rôle ont été supprimées. Tout le monde peut désormais créer des salons vocaux.',
          ephemeral: true
        });
      }
    }
  } else {
    const embed = new EmbedBuilder()
        .setColor('#3498db')
        .setAuthor({ 
            name: "Alerte !", 
            iconURL: cmdIcons.dotIcon,
            url: "https://discord.gg/PxK48bcgfH"
        })
        .setDescription('- Cette commande peut uniquement être utilisée via les commandes slash !\n- Veuillez utiliser `/manage-autovoice`')
        .setTimestamp();

    await interaction.reply({ embeds: [embed] });
}
  }
};