const { getApplication } = require('../models/applications');
const {
    ModalBuilder, TextInputBuilder, ActionRowBuilder, TextInputStyle,
    EmbedBuilder, ButtonBuilder, ButtonStyle
} = require('discord.js');

module.exports = (client) => {
    client.on('interactionCreate', async (interaction) => {
        const guildId = interaction.guild?.id;
        if (!guildId) return;

        if (interaction.isButton() && interaction.customId.startsWith('open_application_modal_')) {
            const appName = interaction.customId.replace('open_application_modal_', '');

            // ✅ Timeout rapide (2.5s max) pour éviter expiration interaction
            let app;
            try {
                app = await Promise.race([
                    getApplication(guildId, appName),
                    new Promise((_, reject) => setTimeout(() => reject(new Error("Timeout")), 2500))
                ]);
            } catch (error) {
                return await interaction.reply({
                    content: '⚠️ Erreur ou lenteur lors de la récupération du formulaire.',
                    ephemeral: true
                });
            }

            if (!app) return await interaction.reply({ content: '❌ Formulaire introuvable.', ephemeral: true });
            if (!app.isActive) return await interaction.reply({ content: '❌ Ce formulaire n\'est pas actif pour le moment.', ephemeral: true });

            if (app.questions.length > 5) {
                return await interaction.reply({
                    content: '❌ Ce formulaire contient trop de questions (maximum 5 autorisées).',
                    ephemeral: true
                });
            }

            const modal = new ModalBuilder().setCustomId(`application_form_${appName}`).setTitle(`Postuler : ${appName}`);

            app.questions.forEach((question, i) => {
                modal.addComponents(new ActionRowBuilder().addComponents(
                    new TextInputBuilder()
                        .setCustomId(`question_${i}`)
                        .setLabel(question.slice(0, 45)) // max 45 caractères
                        .setStyle(TextInputStyle.Short)
                ));
            });

            // ✅ Show le modal le plus vite possible
            await interaction.showModal(modal);
        }

        else if (interaction.isModalSubmit() && interaction.customId.startsWith('application_form_')) {
            await interaction.deferReply({ ephemeral: true });
            const appName = interaction.customId.replace('application_form_', '');
            // Get the specific application by name
            const app = await getApplication(guildId, appName);
            if (!app) return await interaction.reply({ content: '❌ Formulaire introuvable.', ephemeral: true });
            if (!app.isActive) return await interaction.reply({ content: '❌ Ce formulaire n\'est pas actif pour le moment.', ephemeral: true });

            const answers = app.questions.map((_, i) => interaction.fields.getTextInputValue(`question_${i}`));
            const responseChannel = interaction.guild.channels.cache.get(app.responseChannel);
            if (!responseChannel) return interaction.reply({ content: '❌ Salon de réception des candidatures introuvable.', ephemeral: true });

            const embed = new EmbedBuilder()
                .setTitle(`📥 Candidature - ${appName}`)
                .setColor('Blue')
                .setFooter({ text: `🧾 De : ${interaction.user.tag} (${interaction.user.id})` })
                .setDescription(
                [
                    `📝 __**Réponses à la candidature :**__`,
                    ...app.questions.map((q, i) =>
                    `**${i + 1}. ${q}**\n\`${answers[i] || 'Aucune réponse'}\``
                    )
                ].join('\n\n')
                )

            const row = new ActionRowBuilder().addComponents(
                new ButtonBuilder().setCustomId(`accept_application_${interaction.user.id}`).setLabel('✅ Accepter').setStyle(ButtonStyle.Success),
                new ButtonBuilder().setCustomId(`deny_application_${interaction.user.id}`).setLabel('❌ Refuser').setStyle(ButtonStyle.Danger)
            );

            await responseChannel.send({ embeds: [embed], components: [row] });
            await interaction.editReply({ content: '✅ Ta candidature a été soumise avec succès !' });
        }

        else if (interaction.isButton() &&
            (interaction.customId.startsWith('accept_application_') || interaction.customId.startsWith('deny_application_'))) {

            // ID du rôle autorisé à accepter/refuser
            const allowedRoleIds = ['1390981390996078622', '1390982138173587548'];

            const hasPermission = allowedRoleIds.some(roleId =>
                interaction.member.roles.cache.has(roleId)
            );

            if (!hasPermission) {
                return interaction.reply({
                    content: '❌ Tu n’as pas la permission de traiter cette candidature.',
                    ephemeral: true
                });
            }

            await interaction.deferReply({ ephemeral: true });

            const embed = interaction.message.embeds[0];
            const userId = interaction.customId.split('_').pop();
            const status = interaction.customId.includes('accept') ? 'acceptée' : 'refusée';
            const color = status === 'acceptée' ? 'Green' : 'Red';

            const statusLabel = status === 'acceptée' ? '✅ ACCEPTÉE' : '❌ REFUSÉE';

            const updatedEmbed = EmbedBuilder.from(embed)
            .setColor(color)
            .setTitle(`${embed.title} - ${statusLabel}`);
            const disabledRow = new ActionRowBuilder().addComponents(
                new ButtonBuilder().setCustomId('done_accept').setLabel('✅ Acceptée').setDisabled(true).setStyle(ButtonStyle.Success),
                new ButtonBuilder().setCustomId('done_deny').setLabel('❌ Refusée').setDisabled(true).setStyle(ButtonStyle.Danger)
            );

            await interaction.message.edit({ embeds: [updatedEmbed], components: [disabledRow] });

            try {
                const user = await client.users.fetch(userId);
                const dm = new EmbedBuilder()
                    .setTitle(`🎉 Candidature ${status.toUpperCase()}`)
                    .setDescription(`Ta candidature sur **${interaction.guild.name}** a été **${status}**.`)
                    .setColor(color);
                await user.send({ embeds: [dm] });
                interaction.followUp({ content: '📬 L\'utilisateur a été notifié par message privé.', ephemeral: true });
            } catch {
                interaction.followUp({ content: '⚠️ Impossible d\'envoyer un message privé à l\'utilisateur.', ephemeral: true });
            }
        }
    });
};