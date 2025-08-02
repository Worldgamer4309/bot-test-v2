const { SlashCommandBuilder, EmbedBuilder, PermissionsBitField } = require('discord.js');
const afkHandler = require('../../events/afkHandler');
const cmdIcons = require('../../UI/icons/commandicons');
module.exports = {
    data: new SlashCommandBuilder()
        .setName('afk')
        .setDescription('Gérer les statuts AFK.')
        .addSubcommand(subcommand =>
            subcommand
                .setName('set')
                .setDescription('Définir votre statut AFK.')
                .addStringOption(option =>
                    option.setName('reason')
                        .setDescription('Raison de votre absence.')
                        .setRequired(true))
                .addStringOption(option =>
                    option.setName('duration')
                        .setDescription('Durée de l\'AFK (ex : 10m, 1h).')
                        .setRequired(false)))
        .addSubcommand(subcommand =>
            subcommand
                .setName('list')
                .setDescription('Afficher la liste des utilisateurs AFK sur le serveur.'))
        .addSubcommand(subcommand =>
            subcommand
                .setName('remove')
                .setDescription('Supprimer votre statut AFK.')),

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


            const subcommand = interaction.options.getSubcommand();

            if (subcommand === 'set') {
                // Handle setting AFK
                const { setAFK } = afkHandler(interaction.client);
                const reason = interaction.options.getString('reason');
                const durationStr = interaction.options.getString('duration');
                let duration = null;

                if (durationStr) {
                    const match = durationStr.match(/^(\d+)([smhd])$/);
                    if (!match) {
                        return interaction.reply({
                            content: 'Format de durée invalide. Utilisez s, m, h ou d (ex : 10m, 1h).',
                            ephemeral: true
                        });
                    }

                    const value = parseInt(match[1], 10);
                    const multiplier = { s: 1000, m: 60000, h: 3600000, d: 86400000 }[match[2]];
                    duration = value * multiplier;
                }

                await setAFK(interaction.user.id, interaction.guild.id, reason, duration);

                const embed = new EmbedBuilder()
                    .setTitle('AFK Activé')
                    .setDescription(`Raison : ${reason}\n${duration ? `Durée : ${durationStr}` : 'Aucune expiration définie.'}`)
                    .setColor(0x00ff00);

                await interaction.reply({ embeds: [embed], ephemeral: true });
                await interaction.user.send(`Vous êtes maintenant AFK : ${reason}${duration ? ` pendant ${durationStr}` : ''}`).catch(console.error);

            } else if (subcommand === 'list') {
                if (!interaction.member.permissions.has(PermissionsBitField.Flags.ManageChannels)) {
                    const embed = new EmbedBuilder()
                        .setColor('#ff0000')
                        .setDescription('❌ Vous n’avez pas la permission d’utiliser cette commande.');
                    return interaction.reply({ embeds: [embed], ephemeral: true });
                }
                const { getAllAFKs } = afkHandler(interaction.client);
                const afks = await getAllAFKs(interaction.guild.id);

                if (!afks.length) {
                    return interaction.reply({ content: 'Aucun utilisateur n’est actuellement AFK.', ephemeral: true });
                }

                const chunkSize = 25;
                const afkChunks = [];
                for (let i = 0; i < afks.length; i += chunkSize) {
                    afkChunks.push(afks.slice(i, i + chunkSize));
                }

                const embeds = [];
                for (const chunk of afkChunks) {
                    const embed = new EmbedBuilder()
                        .setTitle('Utilisateurs AFK')
                        .setColor(0xffcc00)
                        .setTimestamp();

                    for (const afk of chunk) {
                        const user = await interaction.guild.members.fetch(afk.userId).catch(() => null);
                        const userName = user ? user.displayName : `Utilisateur inconnu (${afk.userId})`;

                        embed.addFields({
                            name: userName,
                            value: `**Raison :** ${afk.reason}\n${afk.expiresAt ? `**Expire :** <t:${Math.floor(afk.expiresAt.getTime() / 1000)}:R>` : '**Pas d’expiration**'}`,
                        });
                    }

                    embeds.push(embed);
                }

                await interaction.reply({ embeds });
            } else if (subcommand === 'remove') {
                // Handle removing AFK status
                const { removeAFK, getAFK } = afkHandler(interaction.client);
                const afk = await getAFK(interaction.user.id, interaction.guild.id);

                if (!afk) {
                    return interaction.reply({ content: 'Vous n’êtes pas actuellement en AFK.', ephemeral: true });
                }

                await removeAFK(interaction.user.id, interaction.guild.id);

                await interaction.reply({ content: 'Votre statut AFK a été supprimé.', ephemeral: true });
                await interaction.user.send('Votre statut AFK a été supprimé.').catch(console.error);
            }
        } else {
            const embed = new EmbedBuilder()
                .setColor('#3498db')
                .setAuthor({
                    name: "Alerte !",
                    iconURL: cmdIcons.dotIcon,
                    url: "https://discord.gg/PxK48bcgfH"
                })
                .setDescription('- Cette commande ne peut être utilisée que via une commande slash !\n- Veuillez utiliser `/afk`')
                .setTimestamp();

            await interaction.reply({ embeds: [embed] });

        }
    }
};