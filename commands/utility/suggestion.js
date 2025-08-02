const {
    SlashCommandBuilder,
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle,
    EmbedBuilder
} = require('discord.js');

const SuggestionConfig = require('../../models/suggestions/SuggestionConfig');
const Suggestion = require('../../models/suggestions/Suggestion');
const SuggestionVote = require('../../models/suggestions/SuggestionVote');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('suggestion')
        .setDescription('Gérer les suggestions')
        .addSubcommand(sub =>
            sub.setName('add')
                .setDescription('Soumettre une suggestion')
                .addStringOption(opt =>
                    opt.setName('title').setDescription('Titre de la suggestion').setRequired(true))
                .addStringOption(opt =>
                    opt.setName('description').setDescription('Détails de la suggestion').setRequired(true))
        )
        .addSubcommand(sub =>
            sub.setName('status')
                .setDescription('Mettre à jour le statut d’une suggestion')
                .addStringOption(opt =>
                    opt.setName('message_id').setDescription('ID du message de la suggestion').setRequired(true))
                .addStringOption(opt =>
                    opt.setName('status')
                        .setDescription('Nouveau statut')
                        .addChoices(
                            { name: '✅ Approuvée', value: 'approved' },
                            { name: '❌ Refusée', value: 'denied' },
                            { name: '⏳ En cours d’examen', value: 'review' }
                        )
                        .setRequired(true))
        )
        .addSubcommand(sub =>
            sub.setName('delete')
                .setDescription('Supprimer une suggestion')
                .addStringOption(opt =>
                    opt.setName('message_id').setDescription('ID du message de la suggestion').setRequired(true))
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
        const sub = interaction.options.getSubcommand();
        await interaction.deferReply({ ephemeral: true });

        const guildId = interaction.guild.id;

        if (sub === 'add') {
            const config = await SuggestionConfig.findOne({ guildId });
            if (!config || !config.suggestionChannelId) {
                return interaction.editReply({ content: '❌ Les suggestions ne sont pas configurées sur ce serveur.' });
            }

            const allowedRoleId = config.allowedRoleId;
            if (allowedRoleId && !interaction.member.roles.cache.has(allowedRoleId)) {
                return interaction.editReply({ content: '❌ Vous n’avez pas la permission de soumettre des suggestions.' });
            }

            const title = interaction.options.getString('title');
            const description = interaction.options.getString('description');
            const suggestionChannel = interaction.guild.channels.cache.get(config.suggestionChannelId);

            if (!suggestionChannel) {
                return interaction.editReply({ content: '⚠️ Le salon de suggestions configuré n’existe plus.' });
            }

            const embed = new EmbedBuilder()
                .setTitle(`💡 ${title}`)
                .setDescription(description)
                .setColor('#00AAFF')
                .addFields({ name: 'Soumise par', value: `<@${interaction.user.id}>`, inline: true })
                .setTimestamp();

            const row = new ActionRowBuilder().addComponents(
                new ButtonBuilder().setCustomId('suggestion_yes').setLabel('👍 Oui').setStyle(ButtonStyle.Success),
                new ButtonBuilder().setCustomId('suggestion_no').setLabel('👎 Non').setStyle(ButtonStyle.Danger),
            );

            const msg = await suggestionChannel.send({ embeds: [embed], components: [row] });

            await Suggestion.create({
                guildId,
                userId: interaction.user.id,
                messageId: msg.id,
                title,
                description
            });

            return interaction.editReply({ content: '✅ Suggestion soumise avec succès !' });
        }

        if (sub === 'status') {
            const messageId = interaction.options.getString('message_id');
            const newStatus = interaction.options.getString('status');
            const suggestion = await Suggestion.findOne({ messageId });

            if (!suggestion) {
                return interaction.editReply({ content: '❌ Aucune suggestion trouvée avec cet ID.' });
            }

            if (!interaction.member.permissions.has('ManageMessages')) {
                return interaction.editReply({ content: '❌ Vous n’avez pas la permission de modifier le statut des suggestions.' });
            }

            suggestion.status = newStatus;
            await suggestion.save();

            const channel = interaction.guild.channels.cache.get(suggestion.suggestionChannelId || suggestion.channelId);
            if (channel) {
                try {
                    const msg = await channel.messages.fetch(messageId);
                    const embed = EmbedBuilder.from(msg.embeds[0])
                        .setFooter({ text: `Statut : ${newStatus.toUpperCase()}` });

                    await msg.edit({ embeds: [embed] });
                } catch (err) {
                    console.error('⚠ Failed to update embed:', err);
                }
            }

            return interaction.editReply({ content: `✅ Statut mis à jour : **${newStatus}**.` });
        }

        if (sub === 'delete') {
            const messageId = interaction.options.getString('message_id');
            const suggestion = await Suggestion.findOne({ messageId });

            if (!suggestion) {
                return interaction.editReply({ content: '❌ Aucune suggestion trouvée avec cet ID.' });
            }

            const isOwner = suggestion.userId === interaction.user.id;
            const isMod = interaction.member.permissions.has('ManageMessages');

            if (!isOwner && !isMod) {
                return interaction.editReply({ content: '❌ Vous ne pouvez supprimer que vos propres suggestions.' });
            }

            try {
                const channel = interaction.guild.channels.cache.get(suggestion.suggestionChannelId || suggestion.channelId);
                if (channel) {
                    const msg = await channel.messages.fetch(messageId);
                    await msg.delete().catch(() => {});
                }

                await Suggestion.deleteOne({ messageId });
                await SuggestionVote.deleteMany({ messageId });

                return interaction.editReply({ content: '🗑️ Suggestion supprimée avec succès.' });
            } catch (err) {
                console.error('⚠ Error deleting suggestion:', err);
                return interaction.editReply({ content: '❌ Échec de la suppression de la suggestion.' });
            }
        }
    }
};
