const fs = require('fs');
const path = require('path');
const { categories } = require('../config.json');
const lang = require('./loadLanguage');
const client = require('../main');
const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, ModalBuilder, TextInputBuilder, TextInputStyle } = require('discord.js');
const VerificationConfig = require('../models/gateVerification/verificationConfig');
const verificationCodes = new Map();
const SuggestionVote = require('../models/suggestions/SuggestionVote');
const truths = require('../data/truthordare/truth.json');
const dares = require('../data/truthordare/dare.json');
const DisabledCommand = require('../models/commands/DisabledCommands');
const { customCommandsCollection } = require('../mongodb');

module.exports = {
    name: 'interactionCreate',
    async execute(interaction, client) {
        // 🟣 Logique pour les boutons
        if (interaction.isButton()) {
            const { customId, user } = interaction;

            // Bouton de vérification
            if (interaction.customId === 'verify_button') {
                const verificationCode = Math.random().toString(36).slice(2, 8).toUpperCase();
                verificationCodes.set(interaction.user.id, verificationCode);

                const modal = new ModalBuilder()
                    .setCustomId('verify_modal')
                    .setTitle('Vérification');

                const input = new TextInputBuilder()
                    .setCustomId('verify_input')
                    .setLabel(`Entrez ce code : ${verificationCode}`)
                    .setStyle(TextInputStyle.Short)
                    .setRequired(true);

                const row = new ActionRowBuilder().addComponents(input);
                modal.addComponents(row);

                await interaction.showModal(modal);
            }

            // Boutons pour Action ou Vérité
            if (customId.startsWith('tod_')) {
                await interaction.deferUpdate();

                let result;

                if (customId === 'tod_truth') {
                    result = `🧠 **Vérité :** ${truths[Math.floor(Math.random() * truths.length)]}`;
                } else if (customId === 'tod_dare') {
                    result = `🔥 **Action :** ${dares[Math.floor(Math.random() * dares.length)]}`;
                } else if (customId === 'tod_random') {
                    const pool = Math.random() < 0.5 ? truths : dares;
                    const label = pool === truths ? '🧠 **Vérité :**' : '🔥 **Action :**';
                    result = `${label} ${pool[Math.floor(Math.random() * pool.length)]}`;
                }

                const embed = new EmbedBuilder()
                    .setTitle('🎲 Ton Action ou Vérité !')
                    .setDescription(result)
                    .setColor('#00ccff')
                    .setFooter({ text: `${user.username} a fait ce choix`, iconURL: user.displayAvatarURL() })
                    .setTimestamp();

                const buttons = new ActionRowBuilder().addComponents(
                    new ButtonBuilder().setCustomId('tod_truth').setLabel('Vérité 🧠').setStyle(ButtonStyle.Primary),
                    new ButtonBuilder().setCustomId('tod_dare').setLabel('Action 🔥').setStyle(ButtonStyle.Danger),
                    new ButtonBuilder().setCustomId('tod_random').setLabel('Aléatoire 🎲').setStyle(ButtonStyle.Secondary)
                );

                return interaction.channel.send({ embeds: [embed], components: [buttons] });
            }

            // Boutons pour les suggestions
            if (['suggestion_yes', 'suggestion_no'].includes(customId)) {
                const messageId = interaction.message.id;
                const voteType = customId === 'suggestion_yes' ? 'yes' : 'no';

                try {
                    await SuggestionVote.findOneAndUpdate(
                        { messageId, userId: user.id },
                        { vote: voteType, votedAt: new Date() },
                        { upsert: true }
                    );

                    const allVotes = await SuggestionVote.find({ messageId });
                    const yesVotes = allVotes.filter(v => v.vote === 'yes').length;
                    const noVotes = allVotes.filter(v => v.vote === 'no').length;

                    const embed = EmbedBuilder.from(interaction.message.embeds[0])
                        .setFields(
                            { name: 'Soumis par', value: interaction.message.embeds[0].fields[0].value, inline: true },
                            { name: '👍 Votes Pour', value: `${yesVotes}`, inline: true },
                            { name: '👎 Votes Contre', value: `${noVotes}`, inline: true }
                        );

                    await interaction.update({ embeds: [embed] });

                } catch (err) {
                    console.error('❌ Error handling suggestion vote:', err);
                    await interaction.reply({ content: '⚠️ Impossible d’enregistrer votre vote. Veuillez réessayer plus tard.', ephemeral: true });
                }
            }
        }

        // 🟣 Logique pour les modales
        if (interaction.isModalSubmit() && interaction.customId === 'verify_modal') {
            const userId = interaction.user.id;
            const userInput = interaction.fields.getTextInputValue('verify_input');
            const correctCode = verificationCodes.get(userId);

            if (!correctCode) {
                return interaction.reply({ content: '⏳ La vérification a expiré ! Cliquez à nouveau sur Vérifier.', ephemeral: true });
            }

            if (userInput !== correctCode) {
                return interaction.reply({ content: '❌ Vérification échouée ! Réessayez.', ephemeral: true });
            }

            await interaction.deferReply({ ephemeral: true });

            try {
                const config = await VerificationConfig.findOne({ guildId: interaction.guild.id });
                if (!config) {
                    return interaction.editReply({ content: '⚠️ Configuration de vérification introuvable.' });
                }

                const member = interaction.guild.members.cache.get(userId);
                const unverifiedRole = interaction.guild.roles.cache.get(config.unverifiedRoleId);
                const verifiedRole = interaction.guild.roles.cache.get(config.verifiedRoleId);

                if (!verifiedRole) {
                    return interaction.editReply({ content: '⚠️ Le rôle vérifié est introuvable.' });
                }

                if (unverifiedRole) {
                    await member.roles.remove(unverifiedRole);
                }
                await member.roles.add(verifiedRole);
                verificationCodes.delete(userId);

                try {
                    await member.send('🎉 Vous êtes désormais vérifié(e) et avez accès au serveur !');
                } catch (dmError) {
                    console.warn('Impossible d’envoyer un DM :', dmError);
                }

                await interaction.editReply({ content: '✅ Vérification réussie ! Vous avez maintenant accès au serveur.' });

            } catch (error) {
                console.error('Erreur de vérification :', error);
                await interaction.editReply({ content: '❌ Une erreur est survenue. Veuillez réessayer plus tard.' });
            }
        }

        // 🟡 Logique pour les commandes Slash
        if (!interaction.isCommand()) return;

        const command = client.commands.get(interaction.commandName);

        if (!command) {
            const customCmd = await customCommandsCollection.findOne({ commandName: interaction.commandName });
            if (customCmd) {
                return interaction.reply({ content: customCmd.response });
            } else {
                return;
            }
        }

        // ==================================================================
        // NOUVEAU : VÉRIFICATION POUR LES COMMANDES 'GUILDONLY'
        // ==================================================================
        if (command.guildOnly && !interaction.inGuild()) {
            const embed = new EmbedBuilder()
                .setColor('#FFC107')
                .setTitle('🚫 Commande non disponible en message privé')
                .setDescription('Cette commande est conçue pour être utilisée uniquement sur un serveur.\n\nVeuillez rejoindre un serveur où je me trouve pour utiliser cette commande !');
            
            return interaction.reply({ embeds: [embed], ephemeral: true });
        }
        // ==================================================================
        // FIN DE LA MODIFICATION
        // ==================================================================

        if (interaction.inGuild()) {
            const subcommandName = interaction.options.getSubcommand(false);
            const isDisabled = await DisabledCommand.findOne({
                guildId: interaction.guild.id,
                commandName: interaction.commandName,
                ...(subcommandName ? { subcommandName } : {})
            });

            if (isDisabled) {
                try {
                    await interaction.reply({
                        content: `❌ Cette commande${subcommandName ? ` (${interaction.commandName} ${subcommandName})` : ''} est désactivée sur ce serveur.`,
                        ephemeral: true
                    });
                } catch (replyError) {
                    console.error('Error sending disabled command reply:', replyError);
                }
                return;
            }
        }

        const category = command.category || 'undefined';
        if (!categories[category]) {
            console.warn(`La commande dans la catégorie '${category}' est désactivée.`);
            try {
                await interaction.reply({
                    content: lang.commandDisabled,
                    ephemeral: true
                });
            } catch (replyError) {
                console.error('Error when sending command disabled reply:', replyError);
            }
            return;
        }

        try {
            await command.execute(interaction, client);
        } catch (error) {
            if (error.code === 10062) return;

            if (error.message.includes('Interaction has already been acknowledged') ||
                error.message.includes('Unknown Message')) {
                console.warn('Interaction already replied or deferred error suppressed');
                return;
            }

            console.error(error);

            try {
                if (!interaction.replied && !interaction.deferred) {
                    await interaction.reply({ content: lang.error, ephemeral: true });
                }
            } catch (replyError) {
                if (replyError.message.includes('Interaction has already been acknowledged') ||
                    replyError.message.includes('Unknown interaction')) return;

                console.error('Error when sending error reply:', replyError);
            }
        }
    },
};

// --- Le chargement de vos commandes reste identique ---
const commandsPath = path.join(__dirname, '../commands');
const commandFiles = fs.readdirSync(commandsPath).reduce((files, folder) => {
    const folderPath = path.join(commandsPath, folder);
    const fileNames = fs.readdirSync(folderPath);
    fileNames.forEach(file => {
        const filePath = path.join(folderPath, file);
        if (file.endsWith('.js')) {
            const command = require(filePath);
            command.category = folder;
            files.set(command.name, command);
        }
    });
    return files;
}, new Map());

client.commands = commandFiles;
