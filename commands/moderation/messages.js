const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits, PermissionsBitField } = require('discord.js');
const cmdIcons = require('../../UI/icons/commandicons');
module.exports = {
    data: new SlashCommandBuilder()
        .setName('messages')
        .setDescription('Supprimer des types spécifiques de messages du salon.')
        .setDefaultMemberPermissions(PermissionsBitField.Flags.ManageGuild)
        .addSubcommand(subcommand =>
            subcommand
                .setName('usermessages')
                .setDescription('Supprimer tous les messages d’utilisateurs dans le salon.')
                .addIntegerOption(option =>
                    option.setName('count')
                        .setDescription('Nombre de messages à supprimer (1-100).')
                        .setRequired(true)))
        .addSubcommand(subcommand =>
            subcommand
                .setName('specificuser')
                .setDescription('Supprimer les messages d’un utilisateur spécifique.')
                .addUserOption(option =>
                    option.setName('user')
                        .setDescription('Utilisateur dont les messages seront supprimés.')
                        .setRequired(true))
                .addIntegerOption(option =>
                    option.setName('count')
                        .setDescription('Nombre de messages à supprimer (1-100).')
                        .setRequired(true)))
        .addSubcommand(subcommand =>
            subcommand
                .setName('botmessages')
                .setDescription('Supprimer tous les messages de bots dans le salon.')
                .addIntegerOption(option =>
                    option.setName('count')
                        .setDescription('Nombre de messages à supprimer (1-100).')
                        .setRequired(true)))
        .addSubcommand(subcommand =>
            subcommand
                .setName('embeds')
                .setDescription('Supprimer les messages contenant des intégrations (embeds).')
                .addIntegerOption(option =>
                    option.setName('count')
                        .setDescription('Nombre de messages à supprimer (1-100).')
                        .setRequired(true)))
        .addSubcommand(subcommand =>
            subcommand
                .setName('links')
                .setDescription('Supprimer les messages contenant des liens.')
                .addIntegerOption(option =>
                    option.setName('count')
                        .setDescription('Nombre de messages à supprimer (1-100).')
                        .setRequired(true)))
        .addSubcommand(subcommand =>
            subcommand
                .setName('emojis')
                .setDescription('Supprimer les messages contenant des émojis.')
                .addIntegerOption(option =>
                    option.setName('count')
                        .setDescription('Nombre de messages à supprimer (1-100).')
                        .setRequired(true))),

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
        if (!interaction.member.permissions.has(PermissionFlagsBits.ManageMessages)) {
            return interaction.reply({ content: '❌ Vous n’avez pas la permission de gérer les messages.', ephemeral: true });
        }

        await interaction.deferReply({  ephemeral: true });

        const subcommand = interaction.options.getSubcommand();
        const count = interaction.options.getInteger('count');
        const channel = interaction.channel;

        // Validate count
        if (count < 1 || count > 100) {
            return interaction.editReply({ content: '⚠️ Veuillez fournir un nombre entre **1 et 100**.', ephemeral: true });
        }

        try {
            const messages = await channel.messages.fetch({ limit: 100 });

            let filteredMessages;

            if (subcommand === 'usermessages') {
                filteredMessages = messages.filter(msg => !msg.author.bot).first(count);

            } else if (subcommand === 'specificuser') {
                const user = interaction.options.getUser('user');
                filteredMessages = messages.filter(msg => msg.author.id === user.id).first(count);

            } else if (subcommand === 'botmessages') {
                filteredMessages = messages.filter(msg => msg.author.bot).first(count);

            } else if (subcommand === 'embeds') {
                filteredMessages = messages.filter(msg => msg.embeds.length > 0).first(count);

            } else if (subcommand === 'links') {
                const urlRegex = /(https?:\/\/[^\s]+)/gi;
                filteredMessages = messages.filter(msg => urlRegex.test(msg.content)).first(count);

            } else if (subcommand === 'emojis') {
                const emojiRegex = /(\p{Emoji_Presentation}|\p{Extended_Pictographic})/gu;
                filteredMessages = messages.filter(msg => emojiRegex.test(msg.content)).first(count);
            }

            // **Delete the filtered messages**
            if (filteredMessages.length === 0) {
                return interaction.editReply({ content: '⚠️ Aucun message correspondant aux critères n’a été trouvé.', ephemeral: true });
            }

            await channel.bulkDelete(filteredMessages, true);

            const embed = new EmbedBuilder()
                .setColor('#00ff00')
                .setDescription(`✅ **${filteredMessages.length}** messages ont été supprimés.`);

            await interaction.editReply({ embeds: [embed] });

        } catch (error) {
            console.error('Error deleting messages:', error);

            let errorMessage = '❌ Une erreur est survenue lors de la suppression des messages.';
            if (error.code === 50013) {
                errorMessage = '❌ Je n’ai pas la permission de supprimer des messages.';
            } else if (error.code === 50034) {
                errorMessage = '⚠️ Impossible de supprimer des messages datant de plus de 14 jours.';
            }

            return interaction.editReply({ content: errorMessage,  ephemeral: true });
        }
    } else {
        const embed = new EmbedBuilder()
            .setColor('#3498db')
            .setAuthor({ 
                name: "Alerte !", 
                iconURL: cmdIcons.dotIcon,
                url: "https://discord.gg/PxK48bcgfH"
            })
            .setDescription('- Cette commande ne peut être utilisée que via les commandes slash !\n- Veuillez utiliser `/messages`')
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });
    }
    }
};