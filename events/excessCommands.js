    const { hentaiCommandCollection, serverConfigCollection } = require('../mongodb');
    const { EmbedBuilder } = require('discord.js');
    const fs = require('fs');
    const path = require('path');
    const config = require('../config.json');
    const DisabledCommand = require('../models/commands/DisabledCommands');

    module.exports = {
        name: 'messageCreate',
        async execute(message, client) {
            if (message.author.bot) return;

            if (!message.guild) return;
            const hentaiSettings = await hentaiCommandCollection.findOne({ serverId: message.guild.id });

            
            let serverConfig;
            try {
                serverConfig = await serverConfigCollection.findOne({ serverId: message.guild.id });
            } catch (err) {
                console.error('Error fetching server configuration from MongoDB:', err);
            }

            const prefix = serverConfig?.prefix || config.prefix;

            if (!message.content.startsWith(prefix)) return;

            const args = message.content.slice(prefix.length).trim().split(/ +/);
            const commandName = args.shift().toLowerCase();

       
            const excessCommandsPath = path.join(__dirname, '..', 'excesscommands');
            let command;

            try {
             
                const commandFolders = fs.readdirSync(excessCommandsPath, { withFileTypes: true })
                    .filter(dirent => dirent.isDirectory())
                    .map(dirent => dirent.name);

            
                for (const folder of commandFolders) {
                    const commandPath = path.join(excessCommandsPath, folder, `${commandName}.js`);
                    
                    if (fs.existsSync(commandPath)) {
                        if (folder === 'hentai') {
                            if (!hentaiSettings?.status) {
                                return message.reply('Les commandes hentai sont actuellement désactivées.');
                            }
                        }
                    
                        if (config.excessCommands &&
                            (folder === 'hentai' || config.excessCommands[folder])) {
                            command = require(commandPath);
                    
                         
                            const isDisabled = await DisabledCommand.findOne({
                                guildId: message.guild.id,
                                commandName
                            });
                    
                            if (isDisabled) {
                                return message.reply(`❌ La commande \`${prefix}${commandName}\` est désactivée sur ce serveur.`);
                            }
                    
                            break;
                        }
                    }
                    
                }
            } catch (error) {
                console.error('Error loading commands:', error);
                return message.reply('Une erreur est survenue lors du chargement des commandes.');
            }

            if (!command) return;

            try {
                await command.execute(message, args, client);
            } catch (error) {
                console.error(error);
                const errorEmbed = new EmbedBuilder()
                    .setColor('#ff0000')
                    .setTitle('Erreur de commande')
                    .setDescription(`Une erreur est survenue lors de l’exécution de la commande \`${commandName}\``)
                    .addFields({ name: 'Détails de l’erreur :', value: error.message });

                message.reply({ embeds: [errorEmbed] });
            }
        }
    };