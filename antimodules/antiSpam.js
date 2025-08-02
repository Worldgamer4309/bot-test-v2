const { PermissionsBitField, EmbedBuilder } = require('discord.js');
const { antisetupCollection, anticonfigcollection } = require('../mongodb');

const antiSpam = (client) => {
    const spamMap = new Map();
    console.log('\x1b[36m[ SECURITY ]\x1b[0m', '\x1b[32mAnti - Spam System Active ✅\x1b[0m');

    client.on('messageCreate', async (message) => {
        if (!message.guild) return;

        const { author, content, channel, guild } = message;
        if (author.bot) return;

        try {
            const guildConfig = await antisetupCollection.findOne({ serverId: guild.id });
            const antiSpamSettings = guildConfig?.antiSpam;
            if (!antiSpamSettings?.enabled) return;

            const antiConfig = await anticonfigcollection.findOne({ serverId: guild.id });
            const whitelistedChannels = antiConfig?.whitelisted_antiSpam_channels || [];
            const blockedWords = antiConfig?.blocked_words || [];
            const { ownerIds = [], adminIds = [] } = guildConfig || {};

         
            if (ownerIds.includes(author.id) || adminIds.includes(author.id) || whitelistedChannels.includes(channel.id)) return;

            const currentTime = Date.now();
            const userSpamData = spamMap.get(author.id) || { lastMessage: currentTime, messageCount: 0, blockedWordCount: 0 };

      
            const lowerCaseContent = content.toLowerCase();
            const containsBlockedWords = blockedWords.some(word => lowerCaseContent.includes(word.toLowerCase()));

            if (containsBlockedWords) {
                await message.delete();
                await channel.send(`${author},  l'utilisation de mots interdits n'est pas autorisée !`);

                userSpamData.blockedWordCount += 1;

                if (userSpamData.blockedWordCount >= 3) {
                    const member = message.guild.members.cache.get(author.id);
                    if (member) {
                        await member.timeout(antiSpamSettings.duration, 'Utilisation de mots interdits');
                        const embed = new EmbedBuilder()
                            .setColor('#ff0000')
                            .setTitle('Anti-Spam : Mise en sourdine')
                            .setDescription(`L'utilisateur ${author.tag} a été mis en sourdine pour avoir utilisé des mots interdits.`)
                            .addFields(
                                { name: 'Utilisateur', value: `${author.tag} (${author.id})`, inline: true },
                                { name: 'Mots interdits utilisés', value: `${userSpamData.blockedWordCount}`, inline: true },
                                { name: 'Durée de la mise en sourdine', value: `${antiSpamSettings.duration / 1000} secondes`, inline: true },
                                { name: 'Heure de la mise en sourdine', value: new Date(currentTime).toLocaleString(), inline: false }
                            )
                            .setTimestamp();

                        const logChannel = message.guild.channels.cache.get(guildConfig.logChannelId);
                        if (logChannel) {
                            await logChannel.send({ embeds: [embed] });
                        } else {
                            //console.error('Log channel not found or bot lacks permissions.');
                        }
                    }

                    spamMap.delete(author.id);
                }
                return;
            }

            if (currentTime - userSpamData.lastMessage < antiSpamSettings.timeWindow) {
                userSpamData.messageCount += 1;
            } else {
                userSpamData.messageCount = 1;
            }

            userSpamData.lastMessage = currentTime;
            spamMap.set(author.id, userSpamData);

          
            if (userSpamData.messageCount > antiSpamSettings.messageCount) {
                if (antiSpamSettings.action === 'warn') {
                    await channel.send(`${author}, merci d'arrêter de spammer !`);
                    logSpamWarning(guildConfig, author, userSpamData.messageCount, currentTime);
                } else if (antiSpamSettings.action === 'timeout') {
                    const member = message.guild.members.cache.get(author.id);
                    if (member) {
                        await member.timeout(antiSpamSettings.duration, 'Spam');
                        logSpamTimeout(guildConfig, author, userSpamData.messageCount, currentTime, antiSpamSettings.duration);
                    }
                }

                spamMap.delete(author.id);
            }
        } catch (error) {
            //console.error('Error fetching server configuration or processing data:', error);
        }
    });

    const logSpamWarning = async (guildConfig, author, messageCount, currentTime) => {
        const embed = new EmbedBuilder()
            .setColor('#ff0000')
            .setTitle('Anti-Spam : Avertissement')
            .setDescription(`L'utilisateur ${author.tag} a reçu un avertissement pour avoir spammé.`)
            .addFields(
                { name: 'Utilisateur', value: `${author.tag} (${author.id})`, inline: true },
                { name: 'Messages envoyés', value: `${messageCount}`, inline: true },
                { name: 'Heure de l\'avertissement', value: new Date(currentTime).toLocaleString(), inline: false }
            )
            .setTimestamp();

        const logChannel = client.channels.cache.get(guildConfig.logChannelId);
        if (logChannel) {
            try {
                await logChannel.send({ embeds: [embed] });
            } catch (error) {
                console.error('Failed to send log message:', error);
            }
        } else {
            //console.error('Log channel not found or bot lacks permissions.');
        }
    };

    const logSpamTimeout = async (guildConfig, author, messageCount, currentTime, duration) => {
        const embed = new EmbedBuilder()
            .setColor('#ff0000')
            .setTitle('Anti-Spam : Mise en sourdine')
            .setDescription(`L'utilisateur ${author.tag} a été mis en sourdine pour spam.`)
            .addFields(
                { name: 'Utilisateur', value: `${author.tag} (${author.id})`, inline: true },
                { name: 'Messages envoyés', value: `${messageCount}`, inline: true },
                { name: 'Durée de la mise en sourdine', value: `${duration / 1000} secondes`, inline: true },
                { name: 'Heure de la mise en sourdine', value: new Date(currentTime).toLocaleString(), inline: false }
            )
            .setTimestamp();

        const logChannel = client.channels.cache.get(guildConfig.logChannelId);
        if (logChannel) {
            try {
                await logChannel.send({ embeds: [embed] });
            } catch (error) {
                //console.error('Failed to send log message:', error);
            }
        } else {
            //console.error('Log channel not found or bot lacks permissions.');
        }
    };
};

module.exports = antiSpam;
