const { SlashCommandBuilder } = require('@discordjs/builders');
const {
    EmbedBuilder,
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle,
    ChannelType,
} = require('discord.js');
const lang = require('../../events/loadLanguage');
const cmdIcons = require('../../UI/icons/commandicons');

function chunkArray(arr, size) {
    return Array.from({ length: Math.ceil(arr.length / size) }, (_, i) =>
        arr.slice(i * size, i * size + size)
    );
}

module.exports = {
    data: new SlashCommandBuilder()
        .setName('server')
        .setDescription(lang.serverInfoDescription)
        .addSubcommand(subcommand =>
            subcommand.setName('info').setDescription('Afficher des informations détaillées sur le serveur avec pagination.')
        )
        .addSubcommand(subcommand =>
            subcommand.setName('icon').setDescription('Afficher l\'icône du serveur.')
        )
        .addSubcommand(subcommand =>
            subcommand.setName('banner').setDescription('Afficher la bannière du serveur.')
        )
    ,

    // ✅ PROPRIÉTÉ AJOUTÉE
    // Mettez ceci à 'true' si la commande ou l'une de ses sous-commandes
    // ne doit fonctionner que sur un serveur.
    // Pour /bot, 'false' est correct car tout peut fonctionner en MP.
    guildOnly: true,

    // ✅ PROPRIÉTÉ AJOUTÉE
    // Votre handler 'interactionCreate' utilise les catégories, il est donc bon de la définir.
    category: 'bot',

    async execute(interaction) {
        try {
            if (!interaction.isChatInputCommand()) {
                const embed = new EmbedBuilder()
                    .setColor('#3498db')
                    .setAuthor({
                        name: "Alerte !",
                        iconURL: cmdIcons.dotIcon,
                        url: "https://discord.gg/PxK48bcgfH"
                    })
                    .setDescription('- Cette commande ne peut être utilisée que via une commande slash !\n- Veuillez utiliser `/server`')
                    .setTimestamp();

                return await interaction.reply({ embeds: [embed], ephemeral: true });
            }

            await interaction.deferReply();

            const server = interaction.guild;
            if (!server) return interaction.editReply(lang.serverInfoError);

            const subcommand = interaction.options.getSubcommand();

            if (subcommand === 'info') {
                const owner = await server.fetchOwner();
                const emojis = server.emojis.cache.toJSON();
                const roles = server.roles.cache.filter(role => role.id !== server.id).toJSON();
                const channels = server.channels.cache;

                const textChannels = channels.filter(c => c.type === ChannelType.GuildText).size;
                const voiceChannels = channels.filter(c => c.type === ChannelType.GuildVoice).size;
                const categories = channels.filter(c => c.type === ChannelType.GuildCategory).size;
                const stageChannels = channels.filter(c => c.type === ChannelType.GuildStageVoice).size;

                const boostCount = server.premiumSubscriptionCount || 0;
                const boostLevel = server.premiumTier || 0;

                const baseEmbed = new EmbedBuilder()
                    .setColor('#FFFFFF')
                    .setAuthor({
                        name: 'Informations du serveur',
                        iconURL: server.iconURL({ dynamic: true }) || undefined,
                    })
                    .setThumbnail(server.iconURL({ dynamic: true, size: 1024 }) || null)
                    .addFields([
                        { name: '📛 Nom du serveur', value: `\`${server.name}\``, inline: true },
                        { name: '👑 Propriétaire', value: `<@${owner.id}>`, inline: true },
                        { name: '🆔 ID du serveur', value: `\`${server.id}\``, inline: true },
                        { name: '👥 Membres', value: `\`${server.memberCount}\``, inline: true },
                        { name: '🤖 Bots', value: `\`${server.members.cache.filter(m => m.user.bot).size}\``, inline: true },
                        { name: '🚀 Boosts', value: `\`${boostCount} (Niveau ${boostLevel})\``, inline: true },
                        { name: '📂 Catégories', value: `\`${categories}\``, inline: true },
                        { name: '💬 Textuels', value: `\`${textChannels}\``, inline: true },
                        { name: '🔊 Vocaux', value: `\`${voiceChannels}\``, inline: true },
                        { name: '🎭 Rôles', value: `\`${roles.length}\``, inline: true },
                        { name: '😀 Émojis', value: `\`${emojis.length}\``, inline: true },
                        { name: '🆕 Créé le', value: `<t:${Math.floor(server.createdTimestamp / 1000)}:F>`, inline: false },
                    ])
                    .setTimestamp();

                const roleEmbed = new EmbedBuilder()
                    .setColor('#FFFFFF')
                    .setTitle('🎭 Rôles')
                    .setDescription(roles.length > 0 ? roles.map(r => `<@&${r.id}>`).join(', ') : 'Aucun rôle disponible.');

                const emojiChunks = chunkArray(emojis.map(e => e.toString()), 25);
                const emojiEmbeds = emojiChunks.map((chunk, i) =>
                    new EmbedBuilder()
                        .setColor('#FFFFFF')
                        .setTitle(`😀 Émojis (Page ${i + 1})`)
                        .setDescription(chunk.join(' '))
                );

                const embeds = [baseEmbed, roleEmbed, ...emojiEmbeds];

                const row = new ActionRowBuilder().addComponents(
                    new ButtonBuilder().setCustomId('previous').setLabel('⬅️').setStyle(ButtonStyle.Secondary).setDisabled(true),
                    new ButtonBuilder().setCustomId('next').setLabel('➡️').setStyle(ButtonStyle.Secondary)
                );

                let currentPage = 0;
                await interaction.editReply({ embeds: [embeds[currentPage]], components: [row] });

                const filter = i => ['previous', 'next'].includes(i.customId) && i.user.id === interaction.user.id;
                const collector = interaction.channel?.createMessageComponentCollector({ filter, time: 60000 });

                if (!collector) return;

                collector.on('collect', async i => {
                    if (i.customId === 'previous') currentPage--;
                    if (i.customId === 'next') currentPage++;

                    row.components[0].setDisabled(currentPage === 0);
                    row.components[1].setDisabled(currentPage === embeds.length - 1);

                    await i.update({ embeds: [embeds[currentPage]], components: [row] });
                });

                collector.on('end', async () => {
                    try {
                        await interaction.editReply({ components: [] });
                    } catch (err) {
                        console.error('Erreur à la fin du collector :', err);
                    }
                });
            }

            else if (subcommand === 'icon') {
                const iconURL = server.iconURL({ dynamic: true, size: 1024 });
                const embed = new EmbedBuilder()
                    .setColor('#FFFFFF')
                    .setTitle(lang.serverIconTitle)
                    .setImage(iconURL || null)
                    .setTimestamp();

                await interaction.editReply({ embeds: [embed] });
            }

            else if (subcommand === 'banner') {
                const bannerURL = server.bannerURL({ dynamic: true, size: 1024 });

                if (!bannerURL) {
                    const embed = new EmbedBuilder()
                        .setColor('#FF0000')
                        .setDescription(lang.serverNoBanner);
                    return await interaction.editReply({ embeds: [embed] });
                }

                const embed = new EmbedBuilder()
                    .setColor('#FFFFFF')
                    .setTitle(lang.serverBannerTitle)
                    .setImage(bannerURL)
                    .setTimestamp();

                await interaction.editReply({ embeds: [embed] });
            }
        } catch (error) {
            console.error('Erreur dans la commande /server :', error);
            await interaction.editReply({ content: '❌ Une erreur est survenue lors de l’exécution de la commande.' });
        }
    },
};
