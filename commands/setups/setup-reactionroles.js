const { SlashCommandBuilder } = require('@discordjs/builders');
const { ActionRowBuilder, ButtonBuilder, EmbedBuilder, PermissionsBitField, ButtonStyle, StringSelectMenuBuilder } = require('discord.js');
const { reactionRolesCollection } = require('../../mongodb');
const cmdIcons = require('../../UI/icons/commandicons');
const checkPermissions = require('../../utils/checkPermissions');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('setup-reactionroles')
    .setDescription('Créer, gérer ou afficher des messages à rôles avec réactions')
    .setDefaultMemberPermissions(PermissionsBitField.Flags.ManageChannels)
    // Subcommand to create a reaction role message with interactive setup
    .addSubcommand(sub =>
      sub
        .setName('create')
        .setDescription('Créer un nouveau message à rôles avec réactions')
        .addStringOption(option =>
          option.setName('title')
            .setDescription("Le titre de l'embed")
            .setRequired(true))
        .addStringOption(option =>
          option.setName('description')
            .setDescription("La description de l'embed")
            .setRequired(true))
        .addChannelOption(option =>
          option.setName('channel')
            .setDescription('Le salon dans lequel envoyer le message')
            .setRequired(true))
        .addRoleOption(option =>
          option.setName('role1')
            .setDescription('Premier rôle à ajouter')
            .setRequired(true))
        .addStringOption(option =>
          option.setName('label1')
            .setDescription('Intitulé du premier bouton')
            .setRequired(true))
        .addStringOption(option =>
          option.setName('emoji1')
            .setDescription('Premier emoji (emoji serveur : ":nom:" ou emoji unicode)')
            .setRequired(false))
        .addRoleOption(option =>
          option.setName('role2')
            .setDescription('Deuxième rôle à ajouter')
            .setRequired(false))
        .addStringOption(option =>
          option.setName('label2')
            .setDescription('Intitulé du deuxième bouton')
            .setRequired(false))
        .addStringOption(option =>
          option.setName('emoji2')
            .setDescription('Deuxième emoji (emoji serveur : ":nom:" ou emoji unicode)')
            .setRequired(false))
        .addRoleOption(option =>
          option.setName('role3')
            .setDescription('Troisième rôle à ajouter')
            .setRequired(false))
        .addStringOption(option =>
          option.setName('label3')
            .setDescription('Intitulé du troisième bouton')
            .setRequired(false))
        .addStringOption(option =>
          option.setName('emoji3')
            .setDescription('Troisième emoji (emoji serveur : ":nom:" ou emoji unicode)')
            .setRequired(false))
        .addRoleOption(option =>
          option.setName('role4')
            .setDescription('Quatrième rôle à ajouter')
            .setRequired(false))
        .addStringOption(option =>
          option.setName('label4')
            .setDescription('Intitulé du quatrième bouton')
            .setRequired(false))
        .addStringOption(option =>
          option.setName('emoji4')
            .setDescription('Quatrième emoji (emoji serveur : ":nom:" ou emoji unicode)')
            .setRequired(false))
        .addRoleOption(option =>
          option.setName('role5')
            .setDescription('Cinquième rôle à ajouter')
            .setRequired(false))
        .addStringOption(option =>
          option.setName('label5')
            .setDescription('Intitulé du cinquième bouton')
            .setRequired(false))
        .addStringOption(option =>
          option.setName('emoji5')
            .setDescription('Cinquième emoji (emoji serveur : ":nom:" ou emoji unicode)')
            .setRequired(false))
        .addStringOption(option =>
          option.setName('style')
            .setDescription('Style de bouton pour les rôles à réaction')
            .addChoices(
              { name: '🔵 Principal (Bleu)', value: 'PRIMARY' },
              { name: '🟢 Succès (Vert)', value: 'SUCCESS' },
              { name: '⚠️ Danger (Rouge)', value: 'DANGER' },
              { name: '⚪ Secondaire (Gris)', value: 'SECONDARY' }
            )
            .setRequired(false))
        .addBooleanOption(option =>
          option.setName('use_menu')
            .setDescription('Utiliser un menu déroulant à la place des boutons ? (Pour plus de 5 rôles)')
            .setRequired(false))
    )
    .addSubcommand(sub =>
      sub
        .setName('menu')
        .setDescription('Créer un menu déroulant de rôles (jusqu’à 25 rôles)')
        .addStringOption(option =>
          option.setName('title')
            .setDescription("Le titre de l'embed")
            .setRequired(true))
        .addStringOption(option =>
          option.setName('description')
            .setDescription("La description de l'embed")
            .setRequired(true))
        .addChannelOption(option =>
          option.setName('channel')
            .setDescription('Le salon dans lequel envoyer le message')
            .setRequired(true))
        .addStringOption(option =>
          option.setName('placeholder')
            .setDescription("Texte affiché quand aucune option n’est sélectionnée")
            .setRequired(true))
    )
    .addSubcommand(sub =>
      sub
        .setName('add')
        .setDescription('Ajouter un rôle à un menu de rôles existant')
        .addStringOption(option =>
          option.setName('message_id')
            .setDescription('L’ID du message contenant le menu de rôles')
            .setRequired(true))
        .addChannelOption(option =>
          option.setName('channel')
            .setDescription('Le salon où se trouve le message')
            .setRequired(true))
        .addRoleOption(option =>
          option.setName('role')
            .setDescription('Le rôle à ajouter')
            .setRequired(true))
        .addStringOption(option =>
          option.setName('label')
            .setDescription('L’intitulé pour ce rôle')
            .setRequired(true))
        .addStringOption(option =>
          option.setName('emoji')
            .setDescription('Emoji (emoji serveur : ":nom:" ou emoji unicode)')
            .setRequired(false))
    )
    .addSubcommand(sub =>
      sub
        .setName('remove')
        .setDescription('Supprimer un rôle d’un message de rôles')
        .addStringOption(option =>
          option.setName('message_id')
            .setDescription('L’ID du message de rôles')
            .setRequired(true))
        .addChannelOption(option =>
          option.setName('channel')
            .setDescription('Le salon où se trouve le message de rôles')
            .setRequired(true))
        .addRoleOption(option =>
          option.setName('role')
            .setDescription('Le rôle à supprimer')
            .setRequired(true))
    )
    .addSubcommand(sub =>
      sub
        .setName('view')
        .setDescription('Afficher les configurations de rôles à réaction de ce serveur')
    )
    .addSubcommand(sub =>
      sub
        .setName('delete')
        .setDescription('Supprimer un message de rôles')
        .addStringOption(option =>
          option.setName('message_id')
            .setDescription('L’ID du message de rôles')
            .setRequired(true))
        .addChannelOption(option =>
          option.setName('channel')
            .setDescription('Le salon où se trouve le message de rôles')
            .setRequired(true))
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

    const guild = interaction.guild;
    const serverId = guild.id;
    if (!await checkPermissions(interaction)) return;
    const subcommand = interaction.options.getSubcommand();

  
    const parseEmoji = (emojiInput) => {
      if (!emojiInput) return null;

   
      const customEmojiMatch = emojiInput.match(/<(?:a)?:([a-zA-Z0-9_]+):(\d+)>/);
      if (customEmojiMatch) {
        return {
          name: customEmojiMatch[1],
          id: customEmojiMatch[2],
          animated: emojiInput.startsWith('<a:')
        };
      }

    
      const serverEmojiNameMatch = emojiInput.match(/:([a-zA-Z0-9_]+):/);
      if (serverEmojiNameMatch) {
        const emojiName = serverEmojiNameMatch[1];
        const emoji = guild.emojis.cache.find(e => e.name === emojiName);
        if (emoji) {
          return {
            name: emoji.name,
            id: emoji.id,
            animated: emoji.animated
          };
        }
      }

   
      return {
        name: emojiInput,
        unicode: true
      };
    };

    if (subcommand === 'create') {
      const title = interaction.options.getString('title');
      const description = interaction.options.getString('description');
      const channel = interaction.options.getChannel('channel');
      const buttonStyle = interaction.options.getString('style') || 'PRIMARY';
      const useMenu = interaction.options.getBoolean('use_menu') || false;

      const roles = [];
      const labels = [];
      const emojis = [];

   
      for (let i = 1; i <= 5; i++) {
        const role = interaction.options.getRole(`role${i}`);
        const label = interaction.options.getString(`label${i}`);
        const emojiInput = interaction.options.getString(`emoji${i}`);
        
        if (role && label) {
          roles.push(role);
          labels.push(label);
          
          const emoji = parseEmoji(emojiInput);
          emojis.push(emoji);
        }
      }

      if (roles.length === 0) {
        return interaction.reply({ 
          content: '❌ Vous devez fournir au moins un rôle et une étiquette.',
          ephemeral: true 
        });
      }

    
      const embed = new EmbedBuilder()
        .setTitle(title)
        .setDescription(description)
        .setColor('#6366f1')
        .setFooter({ 
          text: 'Cliquez sur les boutons ci-dessous pour obtenir ou retirer les rôles',
          iconURL: guild.iconURL({ dynamic: true }) 
        })
        .setTimestamp();

        if (!useMenu) {
          console.log('buttonStyle:', buttonStyle);
        
       
          const styleKey = buttonStyle.charAt(0).toUpperCase() + buttonStyle.slice(1).toLowerCase();
          const style = ButtonStyle[styleKey] ?? ButtonStyle.Secondary;
        
          const buttons = roles.map((role, i) => {
            const button = new ButtonBuilder()
              .setCustomId(`reaction_role_${role.id}`)
              .setLabel(labels[i])
              .setStyle(style);
        
          
            if (emojis[i]) {
              const emoji = emojis[i];
              if (emoji.unicode) {
                button.setEmoji(emoji.name);
              } else {
                button.setEmoji(emoji.id);
              }
            }
        
            return button;
          });

        const rows = [];
      
        for (let i = 0; i < buttons.length; i += 5) {
          const row = new ActionRowBuilder().addComponents(buttons.slice(i, i + 5));
          rows.push(row);
        }

    
        const message = await channel.send({ embeds: [embed], components: rows });

   
        for (let i = 0; i < roles.length; i++) {
          const role = roles[i];
          const label = labels[i];
          const emoji = emojis[i];

          await reactionRolesCollection.insertOne({
            serverId: guild.id,
            channelId: channel.id,
            messageId: message.id,
            roleId: role.id,
            roleName: role.name,
            customId: `reaction_role_${role.id}`,
            label,
            emoji: emoji ? {
              name: emoji.name,
              id: emoji.id,
              animated: emoji.animated,
              unicode: emoji.unicode
            } : null,
            style: ButtonStyle[buttonStyle],
            type: 'button'
          });
        }

        return interaction.reply({ 
          content: `✅ Les boutons de rôles à réaction ont été configurés dans <#${channel.id}> !`,
          ephemeral: true 
        });
      } else {
     
        const options = roles.map((role, i) => {
          const option = {
            label: labels[i],
            value: role.id,
            description: `Activer ou désactiver le rôle ${role.name}`
          };
          
          if (emojis[i]) {
            if (emojis[i].unicode) {
              option.emoji = emojis[i].name;
            } else {
              option.emoji = { id: emojis[i].id, name: emojis[i].name };
            }
          }
          
          return option;
        });

        const selectMenu = new StringSelectMenuBuilder()
          .setCustomId(`reaction_menu_${channel.id}`)
          .setPlaceholder('Sélectionnez les rôles à ajouter/retirer')
          .setMinValues(1)
          .setMaxValues(1)
          .addOptions(options);

        const row = new ActionRowBuilder().addComponents(selectMenu);

      
        const message = await channel.send({ embeds: [embed], components: [row] });

  
        for (let i = 0; i < roles.length; i++) {
          const role = roles[i];
          const label = labels[i];
          const emoji = emojis[i];

          await reactionRolesCollection.insertOne({
            serverId: guild.id,
            channelId: channel.id,
            messageId: message.id,
            roleId: role.id,
            roleName: role.name,
            menuId: `reaction_menu_${channel.id}`,
            label,
            emoji: emoji ? {
              name: emoji.name,
              id: emoji.id,
              animated: emoji.animated,
              unicode: emoji.unicode
            } : null,
            type: 'menu'
          });
        }

        return interaction.reply({ 
          content: `✅ Le menu déroulant de rôles à réaction a été configuré dans <#${channel.id}> !`,
          ephemeral: true 
        });
      }
    } else if (subcommand === 'menu') {
      const title = interaction.options.getString('title');
      const description = interaction.options.getString('description');
      const channel = interaction.options.getChannel('channel');
      const placeholder = interaction.options.getString('placeholder');

   
      const embed = new EmbedBuilder()
        .setTitle(title)
        .setDescription(description)
        .setColor('#6366f1')
        .setFooter({ 
          text: 'Utilisez le menu déroulant ci-dessous pour obtenir ou retirer des rôles',
          iconURL: guild.iconURL({ dynamic: true }) 
        })
        .setTimestamp();

   
      const selectMenu = new StringSelectMenuBuilder()
        .setCustomId(`reaction_menu_${channel.id}`)
        .setPlaceholder(placeholder)
        .setMinValues(1)
        .setMaxValues(1);

      const row = new ActionRowBuilder().addComponents(selectMenu);

  
      const message = await channel.send({ embeds: [embed], components: [row] });

   
      await reactionRolesCollection.insertOne({
        serverId: guild.id,
        channelId: channel.id,
        messageId: message.id,
        menuId: `reaction_menu_${channel.id}`,
        placeholder,
        type: 'menu_container',
        roles: []
      });

      return interaction.reply({ 
        content: `✅ Un menu de rôles à réaction vide a été créé dans <#${channel.id}> ! Utilisez \`/reactionroles add\` pour y ajouter des rôles.`, 
        ephemeral: true 
      });
    } else if (subcommand === 'add') {
      const messageId = interaction.options.getString('message_id');
      const channel = interaction.options.getChannel('channel');
      const role = interaction.options.getRole('role');
      const label = interaction.options.getString('label');
      const emojiInput = interaction.options.getString('emoji');
      
      const emoji = parseEmoji(emojiInput);
      
      try {
  
        const message = await channel.messages.fetch(messageId);
        if (!message) {
          return interaction.reply({ 
            content: '❌ Impossible de trouver le message spécifié.', 
            ephemeral: true 
          });
        }

       
        const existingSetup = await reactionRolesCollection.findOne({ 
          messageId,
          type: { $in: ['menu_container', 'menu'] }  
        });

        if (!existingSetup) {
       
          const buttonSetup = await reactionRolesCollection.findOne({
            messageId,
            type: 'button'
          });

          if (buttonSetup) {
         
            const buttonStyle = buttonSetup.style || ButtonStyle.Secondary;
            
      
            const button = new ButtonBuilder()
              .setCustomId(`reaction_role_${role.id}`)
              .setLabel(label)
              .setStyle(buttonStyle);
            
         
            if (emoji) {
              if (emoji.unicode) {
                button.setEmoji(emoji.name);
              } else {
                button.setEmoji(emoji.id);
              }
            }
            
          
            const components = message.components;
            
        
            let totalButtons = 0;
            components.forEach(row => totalButtons += row.components.length);
            
            if (totalButtons >= 25) {
              return interaction.reply({ 
                content: '❌ Limite maximale de boutons atteinte (25). Pensez à utiliser un menu déroulant à la place.', 
                ephemeral: true 
              });
            }
            
          
            let targetRow;
            for (const row of components) {
              if (row.components.length < 5) {
                targetRow = row;
                break;
              }
            }
            
            if (!targetRow) {
              if (components.length >= 5) {
                return interaction.reply({ 
                  content: '❌ Plus de lignes disponibles. Limite maximale de 5 lignes atteinte.',
                  ephemeral: true 
                });
              }
              
          
              targetRow = new ActionRowBuilder();
              components.push(targetRow);
            }
            
          
            const actionRows = components.map(row => {
              const actionRow = new ActionRowBuilder();
              actionRow.addComponents(row.components.map(c => 
                ButtonBuilder.from(c)
              ));
              return actionRow;
            });
            
           
            if (targetRow.components && targetRow.components.length > 0) {
              actionRows[components.indexOf(targetRow)].addComponents(button);
            } else {
              actionRows.push(new ActionRowBuilder().addComponents(button));
            }
            
        
            await message.edit({ components: actionRows });
            
        
            await reactionRolesCollection.insertOne({
              serverId: guild.id,
              channelId: channel.id,
              messageId: message.id,
              roleId: role.id,
              roleName: role.name,
              customId: `reaction_role_${role.id}`,
              label,
              emoji: emoji ? {
                name: emoji.name,
                id: emoji.id,
                animated: emoji.animated,
                unicode: emoji.unicode
              } : null,
              style: buttonStyle,
              type: 'button'
            });
            
            return interaction.reply({ 
              content: `✅ Le rôle ${role.name} a été ajouté au message de rôles à réaction.`, 
              ephemeral: true 
            });
          }
          
          return interaction.reply({ 
            content: '❌ Ce message n’est pas configuré comme un menu de rôles à réaction.', 
            ephemeral: true 
          });
        }

      
        if (existingSetup.type === 'menu_container' || existingSetup.type === 'menu') {
     
          const menuRoles = await reactionRolesCollection.find({ 
            messageId,
            type: 'menu'
          }).toArray();
          
       
          if (menuRoles.length >= 25) {
            return interaction.reply({ 
              content: '❌ Limite maximale de 25 options par menu déroulant atteinte.', 
              ephemeral: true 
            });
          }
          
          // Check if this role is already in the menu
          const roleExists = menuRoles.some(r => r.roleId === role.id);
          if (roleExists) {
            return interaction.reply({ 
              content: `❌ Le rôle ${role.name} est déjà présent dans ce menu de rôles à réaction.`,
              ephemeral: true 
            });
          }
          
          // Create all options from existing menu roles plus the new one
          const options = [...menuRoles, {
            roleId: role.id,
            roleName: role.name,
            label,
            emoji
          }].map(role => {
            const option = {
              label: role.label || role.roleName,
              value: role.roleId,
              description: `Activer ou désactiver le rôle ${role.roleName}`
            };
            
            if (role.emoji) {
              if (role.emoji.unicode) {
                option.emoji = role.emoji.name;
              } else {
                option.emoji = { id: role.emoji.id, name: role.emoji.name };
              }
            }
            
            return option;
          });
          
          // Create the updated select menu
          const menuId = existingSetup.menuId || `reaction_menu_${channel.id}`;
          const selectMenu = new StringSelectMenuBuilder()
            .setCustomId(menuId)
            .setPlaceholder(existingSetup.placeholder || 'Sélectionnez un rôle')
            .setMinValues(1)
            .setMaxValues(1)
            .addOptions(options);
          
          const row = new ActionRowBuilder().addComponents(selectMenu);
          
          // Update the message
          await message.edit({ components: [row] });
          
          // Save the new reaction role
          await reactionRolesCollection.insertOne({
            serverId: guild.id,
            channelId: channel.id,
            messageId: message.id,
            roleId: role.id,
            roleName: role.name,
            menuId,
            label,
            emoji: emoji ? {
              name: emoji.name,
              id: emoji.id,
              animated: emoji.animated,
              unicode: emoji.unicode
            } : null,
            type: 'menu'
          });
          
          return interaction.reply({ 
            content: `✅ Le rôle ${role.name} a été ajouté au menu de rôles à réaction.`,
            ephemeral: true 
          });
        }
      } catch (error) {
        console.error('Error adding role to reaction message:', error);
        return interaction.reply({ 
          content: '❌ Une erreur est survenue lors de l’ajout du rôle | Les doublons de rôles ou d’IDs ne sont pas autorisés',
          ephemeral: true 
        });
      }
    } else if (subcommand === 'remove') {
      const messageId = interaction.options.getString('message_id');
      const channel = interaction.options.getChannel('channel');
      const role = interaction.options.getRole('role');
      
      try {
        // Fetch the message
        const message = await channel.messages.fetch(messageId);
        if (!message) {
          return interaction.reply({ 
            content: '❌ Impossible de trouver le message spécifié.', 
            ephemeral: true 
          });
        }
        
        // Find the reaction role configuration for this role
        const reactionRole = await reactionRolesCollection.findOne({ 
          messageId, 
          roleId: role.id 
        });
        
        if (!reactionRole) {
          return interaction.reply({ 
            content: `❌ Le rôle ${role.name} n’a pas été trouvé dans ce message de rôles à réaction.`,
            ephemeral: true 
          });
        }
        
        // Remove from database
        await reactionRolesCollection.deleteOne({ 
          messageId, 
          roleId: role.id 
        });
        
        if (reactionRole.type === 'button') {
          // Update buttons in the message
          const components = message.components;
          let roleRemoved = false;
          
          const updatedRows = [];
          for (const row of components) {
            const updatedComponents = [];
            
            for (const component of row.components) {
              if (component.customId !== `reaction_role_${role.id}`) {
                updatedComponents.push(component);
              } else {
                roleRemoved = true;
              }
            }
            
            if (updatedComponents.length > 0) {
              const actionRow = new ActionRowBuilder();
              actionRow.addComponents(updatedComponents.map(c => ButtonBuilder.from(c)));
              updatedRows.push(actionRow);
            }
          }
          
          if (updatedRows.length > 0) {
            await message.edit({ components: updatedRows });
          } else {
            await message.edit({ components: [] });
          }
          
          return interaction.reply({ 
            content: `✅ Le rôle ${role.name} a été supprimé du message de rôles à réaction.`, 
            ephemeral: true 
          });
        } else if (reactionRole.type === 'menu') {
          // Get all remaining roles for this menu
          const menuRoles = await reactionRolesCollection.find({ 
            messageId, 
            type: 'menu',
            roleId: { $ne: role.id }
          }).toArray();
          
          if (menuRoles.length > 0) {
            // Create options from remaining roles
            const options = menuRoles.map(role => {
              const option = {
                label: role.label || role.roleName,
                value: role.roleId,
                description: `Activer ou désactiver le rôle ${role.roleName}`
              };
              
              if (role.emoji) {
                if (role.emoji.unicode) {
                  option.emoji = role.emoji.name;
                } else {
                  option.emoji = { id: role.emoji.id, name: role.emoji.name };
                }
              }
              
              return option;
            });
            
            // Create updated select menu
            const menuId = reactionRole.menuId;
            const menuContainer = await reactionRolesCollection.findOne({ 
              messageId, 
              type: 'menu_container' 
            });
            
            const selectMenu = new StringSelectMenuBuilder()
              .setCustomId(menuId)
              .setPlaceholder(menuContainer?.placeholder || 'Sélectionnez un rôle')
              .setMinValues(1)
              .setMaxValues(1)
              .addOptions(options);
            
            const row = new ActionRowBuilder().addComponents(selectMenu);
            
            // Update the message
            await message.edit({ components: [row] });
          } else {
            // No roles left, remove the menu
            await message.edit({ components: [] });
            
            // Remove the menu container as well
            await reactionRolesCollection.deleteOne({ 
              messageId, 
              type: 'menu_container' 
            });
          }
          
          return interaction.reply({ 
            content: `✅ Le rôle ${role.name} a été supprimé du menu de rôles à réaction.`,
            ephemeral: true 
          });
        }
      } catch (error) {
        console.error('Error removing role from reaction message:', error);
        return interaction.reply({ 
          content: '❌ Une erreur est survenue lors de la suppression du rôle.',
          ephemeral: true 
        });
      }
    } else if (subcommand === 'view') {
      // Fetch all reaction role configurations for this server
      const allReactionRoles = await reactionRolesCollection.find({ 
        serverId: guild.id 
      }).toArray();
      
      if (allReactionRoles.length === 0) {
        return interaction.reply({ 
          content: '📝 Aucune configuration de rôles à réaction trouvée pour ce serveur.',
          ephemeral: true 
        });
      }
      
      // Group by message ID
      const groupedByMessage = {};
      for (const rr of allReactionRoles) {
        if (!groupedByMessage[rr.messageId]) {
          groupedByMessage[rr.messageId] = [];
        }
        groupedByMessage[rr.messageId].push(rr);
      }
      
      // Build embeds for each message
      const embeds = [];
      for (const messageId in groupedByMessage) {
        const entries = groupedByMessage[messageId];
        const channelId = entries[0].channelId;
        const channel = guild.channels.cache.get(channelId);
        
        if (!channel) continue;
        
        let description = `**Salon :** <#${channelId}>\n`;
        description += `**ID du message :** ${messageId}\n`;
        description += `**Type :** ${entries[0].type === 'button' ? 'Boutons' : 'Menu déroulant'}\n\n`;
        description += '**Rôles :**\n';
        
        for (const entry of entries) {
          if (entry.type === 'menu_container') continue;
          
          description += `• <@&${entry.roleId}> - ${entry.label}`;
          if (entry.emoji) {
            if (entry.emoji.unicode) {
              description += ` (${entry.emoji.name})`;
            } else {
              description += ` (<:${entry.emoji.name}:${entry.emoji.id}>)`;
            }
          }
          description += '\n';
        }
        
        // Create embed
        const embed = new EmbedBuilder()
          .setColor('#6366f1')
          .setTitle('Configuration des rôles à réaction')
          .setDescription(description);
          
        embeds.push(embed);
      }
      
      // Send the embeds (max 10 per message)
      for (let i = 0; i < embeds.length; i += 10) {
        const embedsChunk = embeds.slice(i, i + 10);
        if (i === 0) {
          await interaction.reply({ 
            embeds: embedsChunk, 
            ephemeral: true 
          });
        } else {
          await interaction.followUp({ 
            embeds: embedsChunk, 
            ephemeral: true 
          });
        }
      }
    } else if (subcommand === 'delete') {
      const messageId = interaction.options.getString('message_id');
      const channel = interaction.options.getChannel('channel');
      
      try {
        // Check if the message exists in the reaction roles collection
        const reactionRoles = await reactionRolesCollection.find({ 
          messageId 
        }).toArray();
        
        if (reactionRoles.length === 0) {
          return interaction.reply({ 
            content: '❌ Aucune configuration de rôles à réaction trouvée pour ce message.',
            ephemeral: true 
          });
        }
        
        // Try to delete the message
        try {
          const message = await channel.messages.fetch(messageId);
          await message.delete();
        } catch (error) {
          // Message might not exist anymore, just continue with database cleanup
        }
        
        // Remove all entries for this message from the database
        await reactionRolesCollection.deleteMany({ messageId });
        
        return interaction.reply({ 
          content: `✅ La configuration de rôles à réaction pour le message ID ${messageId} a été supprimée.`,
          ephemeral: true 
        });
      } catch (error) {
        console.error('Error deleting reaction role setup:', error);
        return interaction.reply({ 
          content: '❌ Une erreur est survenue lors de la suppression de la configuration des rôles à réaction.',
          ephemeral: true 
        });
      }
    }
  } else {
    const embed = new EmbedBuilder()
    .setColor('#3498db')
    .setAuthor({ 
        name: "Alerte !", 
        iconURL: cmdIcons.dotIcon ,
        url: "https://discord.gg/PxK48bcgfH"
    })
    .setDescription('- Cette commande ne peut être utilisée que via une commande slash !\n- Veuillez utiliser `/setup-reactionroles`')
    .setTimestamp();

    await interaction.reply({ embeds: [embed] });

    }  
  }
};