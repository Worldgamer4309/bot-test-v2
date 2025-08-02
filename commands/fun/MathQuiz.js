const { SlashCommandBuilder } = require('@discordjs/builders');
const { EmbedBuilder, MessageCollector } = require('discord.js');

let activeQuizzes = new Map();
let lastPermissionMessage = null;

function generateQuestion() {
    let num1 = Math.floor(Math.random() * 100) + 1;
    let num2 = Math.floor(Math.random() * 100) + 1;
    const operations = ['+', '-'];
    const operation = operations[Math.floor(Math.random() * operations.length)];

    let question, answer;

    switch (operation) {
        case '+':
            question = `${num1} + ${num2}`;
            answer = num1 + num2;
            break;
        case '-':
            if (num1 < num2) {
                [num1, num2] = [num2, num1];
            }
            question = `${num1} - ${num2}`;
            answer = num1 - num2;
            break;
    }

    return { question, answer };
}

async function deleteQuizMessages(quizData) {
    if (quizData.messages) {
        for (const msg of quizData.messages) {
            try {
                await msg.delete();
            } catch (err) {
                if (err.code !== 10008) {
                    console.error('Failed to delete message:', err);
                }
            }
        }
    }
    if (lastPermissionMessage) {
        try {
            await lastPermissionMessage.delete();
            lastPermissionMessage = null;
        } catch (err) {
            if (err.code !== 10008) {
                console.error('Failed to delete last permission message:', err);
            }
        }
    }
}

async function endQuiz(interaction, channelId, reason) {
    const quizData = activeQuizzes.get(channelId);

    if (quizData) {
        if (quizData.collector) {
            quizData.collector.stop();
        }
        await deleteQuizMessages(quizData);
        activeQuizzes.delete(channelId);

        const channel = await interaction.client.channels.fetch(channelId);
        if (channel) {
            const endEmbed = new EmbedBuilder()
                .setTitle('📚 Fin du quiz de maths ! 🧠')
                .setDescription(reason)
                .setColor(0xff0000);

            await channel.send({ embeds: [endEmbed] });
        }
    } else {
        await interaction.reply({ content: 'Aucun quiz actif à terminer.', ephemeral: true });
    }
}

module.exports = {
    data: new SlashCommandBuilder()
        .setName('mathquiz')
        .setDescription('Lancer un quiz de maths.')
        .addSubcommand(subcommand =>
            subcommand
                .setName('start')
                .setDescription('Lancer un quiz de maths dans ce salon.')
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
        try {
            const subcommand = interaction.options.getSubcommand();
            const channelId = interaction.channel.id;
            const userId = interaction.user.id;
            await interaction.deferReply({ ephemeral: true });

            if (subcommand === 'start') {
                if (activeQuizzes.has(channelId)) {
                    await interaction.reply({ content: 'Il y a déjà un quiz actif dans ce salon.', ephemeral: true });
                    return;
                }

                const quizData = {
                    commandUser: userId,
                    questions: Array.from({ length: 5 }, generateQuestion),
                    currentQuestionIndex: 0,
                    correctAnswers: 0,
                    timeoutCount: 0,
                    collector: null,
                    messages: [],
                };
                activeQuizzes.set(channelId, quizData);

                const startNextQuestion = async () => {
                    if (quizData.currentQuestionIndex >= quizData.questions.length) {
                        await endQuiz(interaction, channelId, `🎉 Quiz terminé ! Vous avez obtenu ${quizData.correctAnswers}/${quizData.questions.length}.`);
                        return;
                    }

                    const { question, answer } = quizData.questions[quizData.currentQuestionIndex];

                    const quizEmbed = new EmbedBuilder()
                        .setTitle('🧠 Question du Quiz de Maths')
                        .setDescription(`**Question ${quizData.currentQuestionIndex + 1}/5 :** Quelle est la réponse à ${question} ? Répondez avec \`!<votre réponse>\``)
                        .setColor(0x0099ff)
                        .setFooter({ text: '⏳ Vous avez 30 secondes pour répondre à cette question.' });

                    if (quizData.messages.length > 0) {
                        await deleteQuizMessages(quizData);
                        quizData.messages = [];
                    }

                    const message = await interaction.channel.send({ embeds: [quizEmbed] });
                    quizData.messages.push(message);

                    const filter = response => response.content.startsWith('!') && response.channel.id === channelId;
                    quizData.collector = new MessageCollector(interaction.channel, { filter, time: 30000 });

                    quizData.collector.on('collect', async response => {
                        const userAnswer = parseInt(response.content.slice(1).trim(), 10);
                        const correctAnswer = quizData.questions[quizData.currentQuestionIndex].answer;

                        if (response.author.id !== quizData.commandUser) {
                            await response.delete();
                            if (lastPermissionMessage) {
                                await lastPermissionMessage.delete();
                            }
                            lastPermissionMessage = await response.channel.send({ content: `❌ ${response.author} n'a pas la permission de soumettre des réponses. Veuillez répondre uniquement dans votre propre quiz.`, ephemeral: true });
                            return;
                        }

                        clearTimeout(quizData.questionTimer);

                        if (userAnswer === correctAnswer) {
                            quizData.correctAnswers++;
                            await response.reply({ content: '✅ Correct !', ephemeral: true });
                        } else {
                            await response.reply({ content: `❌ Incorrect ! La bonne réponse était ${correctAnswer}.`, ephemeral: true });
                        }

                        quizData.currentQuestionIndex++;
                        quizData.collector.stop();
                        startNextQuestion();
                    });

                    quizData.collector.on('end', async collected => {
                        if (collected.size === 0) {
                            quizData.timeoutCount++;

                            if (quizData.timeoutCount >= 3) {
                                await endQuiz(interaction, channelId, `🛑 Le quiz s'est terminé en raison de l'inactivité après 3 expirations.`); 
                                return;
                            } else {
                                const timeoutMessage = await interaction.channel.send(`⏳ Le temps est écoulé ! Passage à la question ${quizData.currentQuestionIndex + 1}/5. ⏭️`);
                                quizData.messages.push(timeoutMessage);
                                quizData.currentQuestionIndex++;
                                startNextQuestion();
                            }
                        }
                    });
                };

                await interaction.editReply({ content: '🎉 Le quiz de mathématiques a commencé ! Répondez aux questions avec `!<votre réponse>`.' });
                startNextQuestion();
            }
        } catch (error) {
            console.error('Error executing math quiz command:', error);
            if (interaction.deferred || interaction.replied) {
                await interaction.followUp({ content: 'Une erreur est survenue lors de l\'exécution de la commande.', ephemeral: true });
            } else {
                await interaction.reply({ content: 'Une erreur est survenue lors de l\'exécution de la commande.', ephemeral: true });
            }
        }
    },
};