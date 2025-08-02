const { SlashCommandBuilder } = require('@discordjs/builders');
const { EmbedBuilder } = require('discord.js');
const cmdIcons = require('../../UI/icons/commandicons');
const activeGames = {};

module.exports = {
    data: new SlashCommandBuilder()
        .setName('getnumber20')
        .setDescription('Un jeu où tu dois atteindre le nombre 20 avant ton adversaire !')
        .addStringOption(option =>
            option.setName('mode')
                .setDescription('Mode de jeu')
                .setRequired(true)
                .addChoices(
                    { name: 'Contre le bot', value: 'vsbot' },
                    { name: 'Contre un utilisateur', value: 'vsuser' }
                )
        )
        .addUserOption(option =>
            option.setName('opponent')
                .setDescription('L’utilisateur contre qui tu souhaites jouer.')
                .setRequired(false)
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
        const serverId = interaction.guild.id;
        const mode = interaction.options.getString('mode');
        const opponent = interaction.options.getUser('opponent') || interaction.client.user;
        const targetScore = 20;

        if (mode === 'vsbot' && opponent.id !== interaction.client.user.id) {
            return interaction.reply({ content: '🚫 Tu ne peux pas mentionner un adversaire lorsque tu joues contre le bot.', ephemeral: true });
        }

        if (mode === 'vsuser' && opponent.id === interaction.client.user.id) {
            return interaction.reply({ content: '🚫 Tu ne peux pas jouer contre le bot en mode "Contre un utilisateur". Merci de choisir un autre adversaire.', ephemeral: true });
        }

        if (activeGames[serverId]) {
            return interaction.reply({
                content: '🚫 Une partie est déjà en cours sur ce serveur ! Merci d’attendre la fin de la partie avant d’en lancer une nouvelle.',
                ephemeral: true
            });
        }

        const startingUserId = mode === 'vsbot' ? interaction.user.id : Math.random() < 0.5 ? interaction.user.id : opponent.id;

        activeGames[serverId] = {
            gameEnded: false,
            currentTurnUserId: startingUserId,
            score: 0,
            lastMoveTime: Date.now(),
            inactivityTimer: null,
            interaction: interaction,
            opponent: opponent,
            mode: mode
        };

        await interaction.deferReply();

        const gameInstructionsEmbed = new EmbedBuilder()
            .setTitle('🎮 Instructions du jeu')
            .setDescription(
                `**Objectif :**\nAtteindre le nombre **${targetScore}** avant ton adversaire.\n\n` +
                `**Comment jouer :**\n- À ton tour, ajoute **1** ou **2** au score actuel.\n` +
                `- Le jeu alterne les tours entre toi et ton adversaire.\n` +
                `- Le premier à atteindre **${targetScore}** gagne !\n\n` +
                `**Règles du jeu :**\n- Tu peux seulement ajouter **1** ou **2** au score à chaque tour.\n` +
                `- Si tu fais un coup invalide ou si ce n’est pas ton tour, un message t’expliquera le problème.\n` +
                `- En cas d’inactivité pendant 5 minutes, la partie se termine automatiquement.\n\n` +
                `**Exemple de tour :**\n` +
                `- Si le score actuel est **5**, tu peux choisir **6** ou **7** comme prochain chiffre.\n` +
                `- Si tu choisis **6**, le nouveau score sera **6** et ce sera au tour de ton adversaire.\n` +
                `- Continue d’ajouter **1** ou **2** jusqu’à ce que quelqu’un atteigne **${targetScore}** !\n\n` +
                `Bonne chance et amuse-toi bien ! 🎉`
            )
            .setColor('#00FF00')
            .setFooter({ text: 'Tape un nombre pour commencer à jouer !' })
            .setTimestamp();

        const gameStartEmbed = new EmbedBuilder()
            .setTitle('🎮 Partie lancée')
            .setDescription(
                `${interaction.user.username} vs ${mode === 'vsbot' ? 'Bot' : opponent.username}\n` +
                `Le premier à atteindre ${targetScore} gagne !\n\n` +
                `🔄 C’est au tour de <@${activeGames[serverId].currentTurnUserId}> !`
            )
            .setColor('#00FF00')
            .setFooter({ text: 'Tape un nombre pour jouer !' })
            .setTimestamp();

        await interaction.editReply({ embeds: [gameInstructionsEmbed, gameStartEmbed] });

        const filter = m => [interaction.user.id, opponent.id].includes(m.author.id) && !isNaN(m.content) && m.content.trim() !== '';
        const collector = interaction.channel.createMessageCollector({ filter, time: 300000 });

        const resetInactivityTimer = () => {
            if (!activeGames[serverId] || activeGames[serverId].gameEnded) return;

            clearTimeout(activeGames[serverId].inactivityTimer);
            activeGames[serverId].inactivityTimer = setTimeout(async () => {
                if (!activeGames[serverId] || activeGames[serverId].gameEnded) return;

                activeGames[serverId].gameEnded = true;

                const endEmbed = new EmbedBuilder()
                    .setTitle('⏳ Partie terminée')
                    .setDescription('La partie s’est terminée par inactivité. Personne n’a répondu pendant 5 minutes.')
                    .setColor('#FF0000')
                    .setFooter({ text: 'Réessaie plus tard !' })
                    .setTimestamp();

                await interaction.followUp({ embeds: [endEmbed] });
                delete activeGames[serverId];
            }, 300000);
        };

        const makeBotMove = () => {
            let botChoice = activeGames[serverId].score + (Math.random() < 0.5 ? 1 : 2);
            if (botChoice > targetScore) botChoice = targetScore;
            return botChoice;
        };

        const takeBotTurn = async () => {
            if (!activeGames[serverId] || activeGames[serverId].gameEnded) return;

            const botChoice = makeBotMove();
            activeGames[serverId].score = botChoice;

            await interaction.channel.send({ content: `Le bot choisit ${botChoice}` });

            if (activeGames[serverId].score >= targetScore) {
                activeGames[serverId].gameEnded = true;
                collector.stop();

                const winEmbed = new EmbedBuilder()
                    .setTitle('🏆 Le bot a gagné !')
                    .setDescription(`Félicitations ! 🎉 Le bot a atteint ${targetScore} en premier !\n\nScore final : ${activeGames[serverId].score}`)
                    .setColor('#FFD700')
                    .setTimestamp();

                await interaction.followUp({ content: `<@${interaction.client.user.id}>`, embeds: [winEmbed] });
                delete activeGames[serverId];
            } else {
                activeGames[serverId].currentTurnUserId = interaction.user.id;

                const turnEmbed = new EmbedBuilder()
                    .setTitle('🔄 Tour suivant')
                    .setDescription(`C’est au tour de <@${activeGames[serverId].currentTurnUserId}> ! Score actuel : ${activeGames[serverId].score}`)
                    .setColor('#00FF00')
                    .setFooter({ text: 'Tape un nombre pour jouer !' })
                    .setTimestamp();

                await interaction.followUp({ content: `<@${activeGames[serverId].currentTurnUserId}>`, embeds: [turnEmbed] });

                resetInactivityTimer();
            }
        };

        const handleUserTurn = async (m) => {
            if (!activeGames[serverId] || activeGames[serverId].gameEnded) return;

            const userId = m.author.id;
            let userChoice = parseInt(m.content);
            const minNumber = activeGames[serverId].score + 1;
            const maxNumber = activeGames[serverId].score + 2;

            if (userId !== activeGames[serverId].currentTurnUserId) {
                const replyMessage = await m.reply({ content: `🚫 Ce n’est pas ton tour ! Merci d’attendre le tour de <@${activeGames[serverId].currentTurnUserId}>.`, ephemeral: true });
                setTimeout(() => replyMessage.delete(), 10000);
                return;
            }

            if (userChoice < minNumber || userChoice > maxNumber) {
                const replyMessage = await m.reply({ content: `🚫 Tu peux seulement ajouter 1 ou 2 au score actuel. Merci de choisir un nombre valide entre ${minNumber} et ${maxNumber}.`, ephemeral: true });
                setTimeout(() => replyMessage.delete(), 10000);
                return;
            }

            activeGames[serverId].score = userChoice;
            activeGames[serverId].lastMoveTime = Date.now();

            if (activeGames[serverId].score >= targetScore) {
                activeGames[serverId].gameEnded = true;
                collector.stop();

                const winEmbed = new EmbedBuilder()
                    .setTitle('🏆 Félicitations !')
                    .setDescription(`🎉 ${m.author.username} a atteint ${targetScore} en premier et a gagné la partie !\n\nScore final : ${activeGames[serverId].score}`)
                    .setColor('#FFD700')
                    .setTimestamp();

                await interaction.followUp({ embeds: [winEmbed] });
                delete activeGames[serverId];
            } else {
                activeGames[serverId].currentTurnUserId = activeGames[serverId].currentTurnUserId === interaction.user.id ? opponent.id : interaction.user.id;

                const turnEmbed = new EmbedBuilder()
                    .setTitle('🔄 Tour suivant')
                    .setDescription(`C’est au tour de <@${activeGames[serverId].currentTurnUserId}> ! Score actuel : ${activeGames[serverId].score}`)
                    .setColor('#00FF00')
                    .setFooter({ text: 'Tape un nombre pour jouer !' })
                    .setTimestamp();

                await interaction.followUp({ content: `<@${activeGames[serverId].currentTurnUserId}>`, embeds: [turnEmbed] });

                resetInactivityTimer();

                if (activeGames[serverId].mode === 'vsbot' && activeGames[serverId].currentTurnUserId === interaction.client.user.id) {
                    await takeBotTurn();
                }
            }
        };

        collector.on('collect', handleUserTurn);
        collector.on('end', (collected, reason) => {
            if (reason === 'time') {
                if (!activeGames[serverId] || activeGames[serverId].gameEnded) return;

                activeGames[serverId].gameEnded = true;

                const endEmbed = new EmbedBuilder()
                    .setTitle('⏳ Partie terminée')
                    .setDescription('La partie s’est terminée à cause de l’inactivité. Personne n’a répondu pendant 5 minutes.')
                    .setColor('#FF0000')
                    .setFooter({ text: 'Réessaie plus tard !' })
                    .setTimestamp();

                interaction.followUp({ embeds: [endEmbed] });
                delete activeGames[serverId];
            }
        });

        resetInactivityTimer();
    } else {
        const embed = new EmbedBuilder()
            .setColor('#3498db')
            .setAuthor({ 
                name: "Alerte !", 
                iconURL: cmdIcons.dotIcon,
                url: "https://discord.gg/PxK48bcgfH"
            })
            .setDescription('- Cette commande ne peut être utilisée qu’en commande slash !\n- Merci d’utiliser `/getnumber20`')
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });
    }
    },
};