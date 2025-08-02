const { SlashCommandBuilder, EmbedBuilder, PermissionsBitField } = require('discord.js');
const { stickyMessageCollection } = require('../../mongodb');
const cmdIcons = require('../../UI/icons/commandicons');
const checkPermissions = require('../../utils/checkPermissions');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('setup-stickymessage')
        .setDescription('Gérer les messages persistants dans un salon.')
        .setDefaultMemberPermissions(PermissionsBitField.Flags.ManageChannels)

        .addSubcommand(sub =>
            sub.setName('add')
                .setDescription('Définir un message persistant dans un salon.')
                .addBooleanOption(option =>
                    option.setName('active')
                        .setDescription('Activer le message persistant ? (true/false)')
                        .setRequired(true))
                .addChannelOption(option =>
                    option.setName('channel')
                        .setDescription('Choisissez le salon pour le message persistant')
                        .setRequired(true))
                .addStringOption(option =>
                    option.setName('content')
                        .setDescription('Contenu textuel du message persistant (optionnel)')
                        .setRequired(false))
                .addStringOption(option =>
                    option.setName('title')
                        .setDescription('Titre de l’embed (optionnel)')
                        .setRequired(false))
                .addStringOption(option =>
                    option.setName('description')
                        .setDescription('Description de l’embed (optionnel)')
                        .setRequired(false))
                .addStringOption(option =>
                    option.setName('footer')
                        .setDescription('Texte du pied de page de l’embed (optionnel)')
                        .setRequired(false))
                .addStringOption(option =>
                    option.setName('image')
                        .setDescription('URL d’une image pour l’embed (optionnel)')
                        .setRequired(false))
                .addStringOption(option =>
                    option.setName('thumbnail')
                        .setDescription('URL d’une miniature pour l’embed (optionnel)')
                        .setRequired(false))
        )

        .addSubcommand(sub =>
            sub.setName('view')
                .setDescription('Voir tous les messages persistants configurés sur ce serveur.')
        )

        .addSubcommand(sub =>
            sub.setName('delete')
                .setDescription('Supprimer un message persistant via son index.')
                .addIntegerOption(option =>
                    option.setName('index')
                        .setDescription('Index du message persistant à supprimer')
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
        const guildId = interaction.guild.id;
        if (!await checkPermissions(interaction)) return;
        const subcommand = interaction.options.getSubcommand();

        if (subcommand === 'add') {
            const channel = interaction.options.getChannel('channel');
            const content = interaction.options.getString('content') || '';
            const title = interaction.options.getString('title') || '';
            const description = interaction.options.getString('description') || '';
            const footer = interaction.options.getString('footer') || '';
            const image = interaction.options.getString('image') || '';
            const thumbnail = interaction.options.getString('thumbnail') || '';
            const active = interaction.options.getBoolean('active');

            const embed = new EmbedBuilder();
            if (title) embed.setTitle(title);
            if (description) embed.setDescription(description);
            if (footer) embed.setFooter({ text: footer });
            if (image) embed.setImage(image);
            if (thumbnail) embed.setThumbnail(thumbnail);
            embed.setColor('#00e5ff');

            await stickyMessageCollection.insertOne({
                guildId,
                channelId: channel.id,
                content,
                embed: title || description || footer || image || thumbnail ? embed.toJSON() : null,
                active
            });

            return interaction.reply({
                content: `✅ Message persistant défini pour <#${channel.id}>.`,
                ephemeral: true
            });
        }

        if (subcommand === 'view') {
            const messages = await stickyMessageCollection.find({ guildId }).toArray();
            if (messages.length === 0) {
              return interaction.reply({ content: 'ℹ️ Aucun message persistant n’a été défini.', ephemeral: true });
            }
      
            // Build a description that includes the channel, status, and (if set) the embed title.
            const description = messages.map((msg, index) => {
              let line = `**${index + 1}.** <#${msg.channelId}> - ${msg.active ? '✅ Actif' : '❌ Inactif'}`;
              if (msg.embed && msg.embed.title) {
                line += ` | Titre de l’embed : \`${msg.embed.title}\``;
              }
              return line;
            }).join('\n');
      
            const embed = new EmbedBuilder()
              .setTitle('📌 Messages persistants')
              .setColor('#00e5ff')
              .setDescription(description)
              .setTimestamp();
      
            return interaction.reply({ embeds: [embed], ephemeral: true });
          }

        if (subcommand === 'delete') {
            const index = interaction.options.getInteger('index') - 1;
            const messages = await stickyMessageCollection.find({ guildId }).toArray();

            if (!messages[index]) {
                return interaction.reply({ content: '❌ Index invalide.', ephemeral: true });
            }

            await stickyMessageCollection.deleteOne({ _id: messages[index]._id });

            return interaction.reply({ content: `🗑️ Message persistant **#${index + 1}** supprimé.`, ephemeral: true });
        }
    } else {
        const embed = new EmbedBuilder()
            .setColor('#3498db')
            .setAuthor({ 
                name: "Alerte !", 
                iconURL: cmdIcons.dotIcon,
                url: "https://discord.gg/PxK48bcgfH"
            })
            .setDescription('- Cette commande ne peut être utilisée que via les commandes slash !\n- Veuillez utiliser `/setup-stickymessage`')
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });
    }
    }
};