const cmdIcons = require('../../UI/icons/commandicons');
const { SlashCommandBuilder } = require('@discordjs/builders');
const { EmbedBuilder } = require('discord.js');
const lang = require('../../events/loadLanguage');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('user')
    .setDescription(lang.userinfoDescription || 'Obtenir des informations sur un utilisateur.')
    // Subcommand: info (detailed information)
    .addSubcommand(subcommand =>
      subcommand
        .setName('info')
        .setDescription(lang.userinfoInfoDescription || 'Afficher des informations détaillées sur un utilisateur.')
        .addUserOption(option =>
          option
            .setName('target')
            .setDescription(lang.userinfoTargetDescription || 'Sélectionnez un utilisateur')
            .setRequired(false)
        )
    )
    // Subcommand: avatar (display the avatar)
    .addSubcommand(subcommand =>
      subcommand
        .setName('avatar')
        .setDescription(lang.userinfoAvatarDescription || 'Afficher l\'avatar de l\'utilisateur.')
        .addUserOption(option =>
          option
            .setName('target')
            .setDescription(lang.userinfoTargetDescription || 'Sélectionnez un utilisateur')
            .setRequired(false)
        )
    )
    // Subcommand: banner (display the banner)
    .addSubcommand(subcommand =>
      subcommand
        .setName('banner')
        .setDescription(lang.userinfoBannerDescription || 'Afficher la bannière de l\'utilisateur.')
        .addUserOption(option =>
          option
            .setName('target')
            .setDescription(lang.userinfoTargetDescription || 'Sélectionnez un utilisateur')
            .setRequired(false)
        )
    ),

    // ✅ PROPRIÉTÉ AJOUTÉE
    // Mettez ceci à 'true' si la commande ou l'une de ses sous-commandes
    // ne doit fonctionner que sur un serveur.
    // Pour /bot, 'false' est correct car tout peut fonctionner en MP.
    guildOnly: false,


    // ✅ PROPRIÉTÉ AJOUTÉE
    // Votre handler 'interactionCreate' utilise les catégories, il est donc bon de la définir.
    category: 'bot',

  async execute(interaction) {
    if (interaction.isCommand && interaction.isCommand()) {

    const subcommand = interaction.options.getSubcommand();


    let targetUser = interaction.options.getUser('target') || interaction.user;
    

    if (subcommand === 'banner') {
      try {
        targetUser = await interaction.client.users.fetch(targetUser.id, { force: true });
      } catch (error) {
        console.error('Failed to fetch user for banner:', error);
      }
    }

    if (subcommand === 'info') {
      // Vérifie si la commande est utilisée dans un serveur
      if (!interaction.guild) {
        const embed = new EmbedBuilder()
          .setColor('#FF0000')
          .setDescription(lang.userinfoNoDM || 'La sous-commande `/user info` ne peut être utilisée qu\'en serveur.');
        return await interaction.reply({ embeds: [embed], ephemeral: true });
      }
      // Fetch the member for guild-specific info
      const member = await interaction.guild.members.fetch(targetUser.id);
      const roles = member.roles.cache.filter(role => role.name !== '@everyone');
      const highestRole = member.roles.highest;
  
      const embed = new EmbedBuilder()
        .setColor('#00FF00')
        .setTitle(lang.userinfoTitle || 'Informations de l\'utilisateur')
        .setThumbnail(targetUser.displayAvatarURL({ format: 'png', dynamic: true, size: 1024 }))
        .setDescription(`
**${lang.userinfoUsername || 'Nom d\'utilisateur'}:** ${targetUser.tag}
**${lang.userinfoUserID || 'ID d\'utilisateur'}:** ${targetUser.id}
**${lang.userinfoJoinedDiscord || 'A rejoint Discord'}:** ${targetUser.createdAt.toUTCString()}
**${lang.userinfoJoinedServer || 'A rejoint le serveur'}:** ${member.joinedAt.toUTCString()}
**${lang.userinfoRoles || 'Rôles'}:** ${roles.map(role => role.name).join(', ') || lang.userinfoNone || 'Aucun'}
**${lang.userinfoHighestRole || 'Rôle le plus élevé'}:** ${highestRole.name}
**${lang.userinfoIsBot || 'Bot'}:** ${targetUser.bot ? lang.userinfoYes || 'Oui' : lang.userinfoNo || 'Non'}
        `)
        .setTimestamp();
  
      await interaction.reply({ embeds: [embed] });
    } 
    else if (subcommand === 'avatar') {
    
      const avatarURL = targetUser.displayAvatarURL({ format: 'png', dynamic: true, size: 1024 });
      const embed = new EmbedBuilder()
        .setColor('#00FF00')
        .setTitle(lang.userinfoAvatarTitle || `Avatar de ${targetUser.tag}`)
        .setImage(avatarURL)
        .setTimestamp();
  
      await interaction.reply({ embeds: [embed] });
    } 
    else if (subcommand === 'banner') {
      // On a déjà fait le fetch forcé plus haut
      // Correction : vérifie explicitement la propriété banner
      if (!('banner' in targetUser) || !targetUser.banner) {
        const embed = new EmbedBuilder()
          .setColor('#FF0000')
          .setDescription(lang.userinfoNoBanner || 'Cet utilisateur n\'a pas défini de bannière.');
        return await interaction.reply({ embeds: [embed] });
      }

      const bannerURL = targetUser.bannerURL({ format: 'png', dynamic: true, size: 1024 });
      const embed = new EmbedBuilder()
        .setColor('#00FF00')
        .setTitle(lang.userinfoBannerTitle || `Bannière de ${targetUser.tag}`)
        .setImage(bannerURL)
        .setTimestamp();

      await interaction.reply({ embeds: [embed] });
    }
  } else {
    const embed = new EmbedBuilder()
        .setColor('#3498db')
        .setAuthor({ 
            name: "Alerte !", 
            iconURL: cmdIcons.dotIcon,
            url: "https://discord.gg/PxK48bcgfH"
        })
        .setDescription('- Cette commande ne peut être utilisée que via une commande slash !\n- Veuillez utiliser `/user`')
        .setTimestamp();
  
    await interaction.reply({ embeds: [embed] });
  } 
  }
};