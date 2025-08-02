const { SlashCommandBuilder, EmbedBuilder, PermissionsBitField } = require('discord.js');
const { countingCollection } = require('../../mongodb');
const cmdIcons = require('../../UI/icons/commandicons');
const checkPermissions = require('../../utils/checkPermissions');
module.exports = {
    data: new SlashCommandBuilder()
        .setName('setup-counting')
        .setDescription('Gérez le jeu de comptage pour votre serveur.')
        .setDefaultMemberPermissions(PermissionsBitField.Flags.ManageChannels)

        .addSubcommand(sub =>
            sub.setName('channel')
                .setDescription('Définir un salon de comptage.')
                .addChannelOption(option =>
                    option.setName('channel')
                        .setDescription('Sélectionnez le salon pour le jeu de comptage.')
                        .setRequired(true))
                .addBooleanOption(option =>
                    option.setName('status')
                        .setDescription('Activer ou désactiver le comptage.')
                        .setRequired(true))
        )

        .addSubcommand(sub =>
            sub.setName('view')
                .setDescription('Afficher le nombre actuel.')
        )

        .addSubcommand(sub =>
            sub.setName('edit')
                .setDescription('Modifier le salon de comptage.')
                .addChannelOption(option =>
                    option.setName('channel')
                        .setDescription('Sélectionnez un nouveau salon de comptage.')
                        .setRequired(true))
        )

        .addSubcommand(sub =>
            sub.setName('update')
                .setDescription('Mettre à jour manuellement le compteur.')  
                .addIntegerOption(option =>
                    option.setName('count')
                        .setDescription('Définir la valeur actuelle du compteur.')
                        .setRequired(true))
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
        if (interaction.isCommand && interaction.isCommand()) {
            const guild = interaction.guild;
            const serverId = interaction.guild.id;
            if (!await checkPermissions(interaction)) return;
        const guildId = interaction.guild.id;
        const subcommand = interaction.options.getSubcommand();

        if (subcommand === 'channel') {
            const channel = interaction.options.getChannel('channel');
            const status = interaction.options.getBoolean('status');

            await countingCollection.updateOne(
                { guildId },
                { $set: { channelId: channel.id, status, currentCount: 0 } },
                { upsert: true }
            );

            return interaction.reply(`✅ Le jeu de comptage est maintenant **${status ? 'activé' : 'désactivé'}** dans <#${channel.id}>.`);
        }

        if (subcommand === 'view') {
            const countingData = await countingCollection.findOne({ guildId });

            if (!countingData || !countingData.status) {
                return interaction.reply('ℹ️ Le jeu de comptage n’est pas configuré sur ce serveur.');
            }

            return interaction.reply(`📊 **Compte actuel :** ${countingData.currentCount}`);
        }

        if (subcommand === 'edit') {
            const newChannel = interaction.options.getChannel('channel');

            const countingData = await countingCollection.findOne({ guildId });
            if (!countingData) {
                return interaction.reply('❌ Aucun jeu de comptage configuré. Utilisez d’abord `/setup-counting channel`.');
            }

            await countingCollection.updateOne(
                { guildId },
                { $set: { channelId: newChannel.id } }
            );

            return interaction.reply(`✅ Le salon du jeu de comptage a été modifié pour <#${newChannel.id}>.`);
        }

        if (subcommand === 'update') {
            const newCount = interaction.options.getInteger('count');

            const countingData = await countingCollection.findOne({ guildId });
            if (!countingData) {
                return interaction.reply('❌ Aucun jeu de comptage configuré. Utilisez d’abord `/setup-counting channel`.');
            }

            await countingCollection.updateOne(
                { guildId },
                { $set: { currentCount: newCount } }
            );

            return interaction.reply(`✅ Le compteur du jeu de comptage a été mis à jour à **${newCount}**.`);
        }
    } else {
        const embed = new EmbedBuilder()
            .setColor('#3498db')
            .setAuthor({ 
                name: "Alerte !", 
                iconURL: cmdIcons.dotIcon,
                url: "https://discord.gg/PxK48bcgfH"
            })
            .setDescription('- Cette commande ne peut être utilisée que via les commandes slash !\n- Veuillez utiliser `/setup-counting`')
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });
    }
    }
};