const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, StringSelectMenuBuilder } = require('discord.js');
const fs = require('fs');
const path = require('path');
const config = require('../../config.json');
const cmdIcons = require('../../UI/icons/commandicons');
const { helpBanner } = require('../../UI/banners/SetupBanners');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('help')
        .setDescription('Affiche la liste des commandes et les informations du bot'),

        // ✅ PROPRIÉTÉ AJOUTÉE
        // Mettez ceci à 'true' si la commande ou l'une de ses sous-commandes
        // ne doit fonctionner que sur un serveur.
        // Pour /bot, 'false' est correct car tout peut fonctionner en MP.
        guildOnly: false,

        // ✅ PROPRIÉTÉ AJOUTÉE
        // Votre handler 'interactionCreate' utilise les catégories, il est donc bon de la définir.
        category: 'bot',

    async execute(interaction) {
      
        await interaction.deferReply();
        
        if (interaction.isCommand && interaction.isCommand()) {
     
            const BOT_ICON = "https://cdn.discordapp.com/emojis/1394085078765932574.png";
            const EMBED_COLOR = "#5865F2"; 
            const FOOTER_TEXT = "Laww | Le bot multifonctions officiel de laww_off !";
            const COMMANDS_DIR = path.join(__dirname, '../../commands');
            const EXCESS_COMMANDS_DIR = path.join(__dirname, '../../excesscommands');

         
            const CATEGORY_ICONS = {
                utility: "🛠️",
                moderation: "🛡️",
                fun: "🎮",
                music: "🎵",
                economy: "💰",
                admin: "⚙️",
                info: "ℹ️",
                games: "🎲",
                settings: "🔧",
                misc: "📦"
                // Add more category-specific icons as needed
            };
        
            const getEnabledCategories = (configSet) =>
                Object.entries(configSet)
                    .filter(([_, enabled]) => enabled)
                    .map(([name]) => name);

        
            const readCommands = (basePath, categories) => {
                const commandData = {};
                for (const [category, enabled] of Object.entries(categories)) {
                    if (!enabled) continue;
                    const categoryPath = path.join(basePath, category);

                    try {
                        if (!fs.existsSync(categoryPath)) {
                            continue;
                        }

                        const commands = fs.readdirSync(categoryPath)
                            .filter(file => file.endsWith('.js'))
                            .map(file => {
                                try {
                                    const cmd = require(path.join(categoryPath, file));
                                  
                                    let subcommands = [];
                                    if (cmd.data?.toJSON) {
                                        const dataJSON = cmd.data.toJSON();
                                        if (dataJSON.options && Array.isArray(dataJSON.options)) {
                                            for (const option of dataJSON.options) {
                                               
                                                if (option.type === 1) {
                                                    subcommands.push(option.name);
                                                } else if (option.type === 2 && option.options) {
                                                    const groupSubs = option.options
                                                        .filter(opt => opt.type === 1)
                                                        .map(opt => opt.name);
                                                    subcommands.push(`${option.name}: ${groupSubs.join(', ')}`);
                                                }
                                            }
                                        }
                                    }
                                    return {
                                        name: cmd.data?.name || cmd.name || 'unnamed-command',
                                        description: cmd.data?.description || cmd.description || 'Aucune description fournie',
                                        subcommands: subcommands
                                    };
                                } catch (error) {
                                    console.error(`Error loading command ${file} in ${category}:`, error);
                                    return null;
                                }
                            })
                            .filter(cmd => cmd !== null);

                        if (commands.length > 0) {
                            commandData[category] = commands;
                        }
                    } catch (error) {
                        console.error(`Error loading ${category} commands:`, error);
                    }
                }
                return commandData;
            };

          
            const createPages = (commandSet, type) => {
                const pages = [];
                const prefixCount = Object.values(prefixCommands).reduce((acc, cmds) => acc + cmds.length, 0);
                const totalCommandsLoaded = Object.values(commandSet).reduce((acc, cmds) => acc + cmds.length, 0);
                let masterCount = 0;
                let subCount = 0;
                for (const category in commandSet) {
                    const cmds = commandSet[category];
                    masterCount += cmds.length;
                    for (const cmd of cmds) {
                        subCount += (cmd.subcommands ? cmd.subcommands.length : 0);
                    }
                }
                const totalCount = masterCount + subCount + prefixCount;

                
                pages.push({
                    title: '✨ Laww',
                    description: [
                        '### LE BOT MULTIFONCTIONS OFFICIEL DE LAWW_OFF !',
                        '',
                        '> Le bot Discord ultime pour tous vos besoins sur le serveur',
                        '',
                        '**STATISTIQUES DU BOT**',
                        `\`🧠\` **Version:** 1.2.2`,
                        `\`🛠️\` **Commandes totales :** ${totalCount}`,
                        `\`⚙️\` **Commandes chargées :** ${totalCommandsLoaded}`,
                        `\`📌\` **Commandes principales :** ${masterCount}`,
                        `\`📎\` **Sous-commandes :** ${subCount}`,
                        `\`💻\` **Commandes avec préfixe :** ${Object.values(config.excessCommands).some(v => v) ? '`Activé`' : '`Désactivé`'}`,
                        '',
                    ].join('\n'),
                    author: { name: 'LAWW • CENTRE DE COMMANDES' },
                    icon: '📚'
                });

              
                for (const [category, commands] of Object.entries(commandSet)) {
                    if (commands.length === 0) continue;

                
                    const totalSubcommands = commands.reduce((acc, cmd) => {
                        return acc + (cmd.subcommands ? cmd.subcommands.length : 0);
                    }, 0);
                    const totalNoOfCommands = commands.length + totalSubcommands;
                    
                
                    const categoryIcon = CATEGORY_ICONS[category.toLowerCase()] || "📁";
                    
                    const commandLines = commands.map(cmd => {
                        let line = `\`${cmd.name}\` • ${cmd.description}`;
                        if (cmd.subcommands && cmd.subcommands.length > 0) {
                          
                            line += `\n> **Sous-commandes (${cmd.subcommands.length}):**\n`;
                            cmd.subcommands.forEach(subcmd => {
                                line += `> • \`${subcmd}\`\n`;
                            });
                        }
                        return line;
                    });

                    pages.push({
                        title: `${categoryIcon} Commandes ${category.charAt(0).toUpperCase() + category.slice(1)}`,
                        description: [
                            `### ${category.toUpperCase()} MODULE DE COMMANDES`,
                            '',
                            '**STATISTIQUES DU MODULE**',
                            `\`📊\` **Commandes totales :** ${totalNoOfCommands}`,
                            `\`🔍\` **Commandes principales :** ${commands.length}`,
                            `\`🔗\` **Sous-commandes intégrées :** ${totalSubcommands}`,
                            `\`⌨️\` **Type d'utilisation :** ${type === 'slash' ? '`Commandes Slash`' : `\`Préfixe : ${config.prefix}\``}`,
                            ''
                        ].join('\n'),
                        commands: commandLines,
                        author: { name: `${category.toUpperCase()} • MODULE DE COMMANDES` },
                        icon: categoryIcon 
                    });
                }

                return pages;
            };

            const slashCommands = readCommands(COMMANDS_DIR, config.categories);
            const prefixCommands = readCommands(EXCESS_COMMANDS_DIR, config.excessCommands);

            const slashPages = createPages(slashCommands, 'slash');
            const prefixPages = createPages(prefixCommands, 'prefix');

          
            let currentPage = 0;
            let currentSet = slashPages;
            let isPrefix = false;

            const createEmbed = () => {
                const page = currentSet[currentPage];
                const embed = new EmbedBuilder()
                    .setColor(EMBED_COLOR)
                    .setTitle(page.title)
                    .setDescription(page.description)
                    .setAuthor({
                        name: page.author.name,
                        iconURL: BOT_ICON,
                        url: "https://discord.gg/PxK48bcgfH"
                    })
                    .setImage(helpBanner)
                    .setFooter({ text: `${FOOTER_TEXT} • Page ${currentPage + 1}/${currentSet.length}` })
                    .setTimestamp();

        
                if (page.commands && page.commands.length > 0) {
                    const joinedCommands = page.commands.join('\n\n');
                    if (joinedCommands.length > 1024) {
                        const fields = [];
                        let fieldValue = '';
                        let fieldCount = 1;

                        for (const line of page.commands) {
                  
                            if (fieldValue.length + line.length + 2 > 1024) {
                                fields.push({ 
                                    name: `Liste des commandes (Partie ${fieldCount})`, 
                                    value: fieldValue.trim() 
                                });
                                fieldCount++;
                                fieldValue = line + '\n\n';
                            } else {
                                fieldValue += line + '\n\n';
                            }
                        }
                        if (fieldValue) {
                            fields.push({ 
                                name: `Liste des commandes ${fieldCount > 1 ? `(Partie ${fieldCount})` : ''}`, 
                                value: fieldValue.trim() 
                            });
                        }
                        embed.setFields(fields);
                    } else {
                        embed.setFields([{ name: '💎 Commandes disponibles', value: joinedCommands }]);
                    }
                }
                return embed;
            };

           
            const createComponents = () => {
              
                const row1 = new ActionRowBuilder().addComponents(
                    new StringSelectMenuBuilder()
                        .setCustomId('pageSelect')
                        .setPlaceholder('📋 Sélectionnez une catégorie...')
                        .addOptions(currentSet.map((page, i) => {
                            return {
                                label: page.title.replace(/^[^\w\s]\s*/, ''), 
                                value: i.toString(),
                                description: `Voir la section ${page.title.replace(/^[^\w\s]\s*/, '')}`,
                                emoji: page.icon 
                            };
                        }))
                );

              
                const row2 = new ActionRowBuilder().addComponents(
                    new ButtonBuilder()
                        .setCustomId('previous')
                        .setLabel('Précédent')
                        .setEmoji('⬅️')
                        .setStyle(ButtonStyle.Secondary)
                        .setDisabled(currentPage === 0),
                    new ButtonBuilder()
                        .setCustomId('next')
                        .setLabel('Suivant')
                        .setEmoji('➡️')
                        .setStyle(ButtonStyle.Secondary)
                        .setDisabled(currentPage === currentSet.length - 1),
                    new ButtonBuilder()
                        .setCustomId('switchMode')
                        .setLabel(isPrefix ? 'Commandes Slash' : 'Commandes avec Préfixe')
                        .setEmoji('🔄')
                        .setStyle(ButtonStyle.Primary)
                );

                return [row1, row2];
            };

        
            const reply = await interaction.editReply({
                embeds: [createEmbed()],
                components: createComponents(),
                fetchReply: true
            });

        
            const collector = reply.createMessageComponentCollector({ time: 180000 }); 

            collector.on('collect', async (i) => {
                try {
                    if (i.user.id !== interaction.user.id) {
                        await i.reply({ 
                            content: `⚠️ Seul(e) ${interaction.user.tag} peut interagir avec ces contrôles.`, 
                            ephemeral: true 
                        });
                        return;
                    }

                
                    await i.deferUpdate();

                    if (i.isStringSelectMenu()) {
                        currentPage = parseInt(i.values[0]);
                    } else if (i.isButton()) {
                        switch (i.customId) {
                            case 'previous':
                                currentPage = Math.max(0, currentPage - 1);
                                break;
                            case 'next':
                                currentPage = Math.min(currentSet.length - 1, currentPage + 1);
                                break;
                            case 'switchMode':
                                isPrefix = !isPrefix;
                                currentSet = isPrefix ? prefixPages : slashPages;
                                currentPage = 0;
                                break;
                        }
                    }

                    await i.editReply({
                        embeds: [createEmbed()],
                        components: createComponents()
                    });
                } catch (error) {
                    //console.error('Error handling interaction:', error);
                 
                    try {
                        const errorMethod = i.replied || i.deferred ? i.editReply : i.reply;
                        await errorMethod.call(i, {
                            content: '⚠️ Une erreur est survenue lors du traitement de votre interaction. Veuillez réessayer.',
                            ephemeral: true
                        });
                    } catch (secondaryError) {
                        //console.error('Failed to send error response:', secondaryError);
                    }
                }
            });

            collector.on('end', () => {
                try {
                
                    const disabledComponents = createComponents().map(row => {
                        const updatedRow = new ActionRowBuilder();
                        row.components.forEach(component => {
                            if (component.data.type === 2) {
                                updatedRow.addComponents(
                                    ButtonBuilder.from(component.data).setDisabled(true)
                                );
                            } else if (component.data.type === 3) {
                                updatedRow.addComponents(
                                    StringSelectMenuBuilder.from(component.data).setDisabled(true)
                                );
                            }
                        });
                        return updatedRow;
                    });
                    
                    interaction.editReply({
                        content: "⏱️ La session de commande d'aide a expiré. Utilisez `/help` à nouveau pour redémarrer."
                    }).catch((error) => {
                        //console.error('Failed to update expired components:', error);
                    });
                } catch (error) {
                    //console.error('Error in collector end handler:', error);
                }
            });
        } else {
            const embed = new EmbedBuilder()
                .setColor('#ff3860')
                .setAuthor({
                    name: "Erreur de commande",
                    iconURL: cmdIcons.dotIcon,
                    url: "https://discord.gg/PxK48bcgfH"
                })
                .setDescription('> ⚠️ Cette commande ne peut être utilisée que comme une commande slash !\n> Veuillez utiliser `/help` à la place.')
                .setFooter({ text: 'Laww • Erreur' })
                .setTimestamp();

          
            await interaction.editReply({ embeds: [embed], ephemeral: true });
        }
    }
};