const { SlashCommandBuilder } = require('@discordjs/builders');
const { CommandInteraction, EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const cmdIcons = require('../../UI/icons/commandicons');
const lang = require('../../events/loadLanguage');
const checkPermissions = require('../../utils/checkPermissions');
module.exports = {
    data: new SlashCommandBuilder()
        .setName('createpoll')
        .setDescription(lang.pollDescription)
        .addStringOption(option =>
            option.setName('question')
                .setDescription('La question du sondage')
                .setRequired(true))
        .addIntegerOption(option =>
            option.setName('options')
                .setDescription('Nombre d’options (1 à 6)')
                .setRequired(true))
        .addChannelOption(option =>
            option.setName('channel')
                .setDescription('Le salon où envoyer le sondage')
                .setRequired(true))
        .addStringOption(option =>
            option.setName('option1')
                .setDescription('Première option')
                .setRequired(false))
        .addStringOption(option =>
            option.setName('option2')
                .setDescription('Deuxième option')
                .setRequired(false))
        .addStringOption(option =>
            option.setName('option3')
                .setDescription('Troisième option')
                .setRequired(false))
        .addStringOption(option =>
            option.setName('option4')
                .setDescription('Quatrième option')
                .setRequired(false))
        .addStringOption(option =>
            option.setName('option5')
                .setDescription('Cinquième option')
                .setRequired(false))
        .addStringOption(option =>
            option.setName('option6')
                .setDescription('Sixième option')
                .setRequired(false)),

    /**
     * @param {CommandInteraction} interaction
     */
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
            if (!await checkPermissions(interaction)) return;
            if (!interaction.member.permissions.has(PermissionFlagsBits.ManageChannels)) {
                return interaction.reply({ content: '❌ Vous n’avez pas la permission de gérer les salons.', ephemeral: true });
            }

            const question = interaction.options.getString('question');
            const numOptions = interaction.options.getInteger('options');
            const options = [];
            for (let i = 1; i <= numOptions; i++) {
                const option = interaction.options.getString(`option${i}`);
                if (option) {
                    options.push(option);
                }
            }
            const channel = interaction.options.getChannel('channel');

            if (options.length === 0) {
                options.push('Oui', 'Non');
            }

            const embed = new EmbedBuilder()
                .setTitle(question)
                .setDescription(options.map((option, index) => `${index + 1}. ${option}`).join('\n'))
                .setColor('#FF00FF');

            try {
                try {
                    if (!interaction.replied && !interaction.deferred) {
                        await interaction.deferReply({ ephemeral: true });
                    }
                } catch (err) {
                    console.error('❌ Erreur lors du deferReply :', err);
                    return; // Stoppe l'exécution si l'interaction a expiré
                }

                const pollMessage = await channel.send({ embeds: [embed] });

                // Ajoute les réactions
                for (let i = 0; i < options.length; i++) {
                    await pollMessage.react(`${i + 1}️⃣`);
                }

                // Crée un collecteur pour limiter à une seule réaction par utilisateur
                const filter = (reaction, user) => !user.bot;
                const collector = pollMessage.createReactionCollector({ filter });

                collector.on('collect', async (reaction, user) => {
                    try {
                        const userReactions = pollMessage.reactions.cache.filter(r => 
                            r.users.cache.has(user.id) && r.emoji.name !== reaction.emoji.name
                        );

                        for (const r of userReactions.values()) {
                            await r.users.remove(user.id); // Supprime les autres réactions
                        }
                    } catch (error) {
                        console.error('Erreur lors de la gestion des réactions :', error);
                    }
                });

                try {
                    await interaction.editReply({ content: lang.pollCreated });
                } catch (err) {
                    console.error('❌ Erreur lors du editReply :', err);
                }
            } catch (error) {
                console.error(error);
                try {
                    if (!interaction.replied && !interaction.deferred) {
                        await interaction.reply({ content: lang.pollError, ephemeral: true });
                    } else {
                        await interaction.editReply({ content: lang.pollError });
                    }
                } catch (err) {
                    console.error('❌ Impossible de répondre à l’interaction après une erreur :', err);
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
                .setDescription(lang.pollCommandOnly)
                .setTimestamp();

            await interaction.reply({ embeds: [embed] });
        }
    },
};