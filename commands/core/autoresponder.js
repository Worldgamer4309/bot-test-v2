const { 
    SlashCommandBuilder, 
    EmbedBuilder, 
    PermissionsBitField, 
    ActionRowBuilder, 
    ButtonBuilder, 
    ButtonStyle 
} = require('discord.js');
const checkPermissions = require('../../utils/checkPermissions');
const { 
    createOrUpdateAutoResponder, 
    deleteAutoResponder, 
    getUserAutoResponders 
} = require('../../models/autoResponders');
const { autoResponderCollection } = require('../../mongodb');
const cmdIcons = require('../../UI/icons/commandicons');
module.exports = {
    data: new SlashCommandBuilder()
        .setName('autoresponder')
        .setDescription('🤖 Gérer les AutoRépondeurs.')
        .setDefaultMemberPermissions(PermissionsBitField.Flags.ManageGuild)
        .addSubcommand(subcommand =>
            subcommand
                .setName('set')
                .setDescription('Configurer un nouvel AutoRépondeur.')
                .addStringOption(option =>
                    option.setName('trigger')
                        .setDescription('Le mot ou la phrase déclencheur.')
                        .setRequired(true))
                .addStringOption(option =>
                    option.setName('channels')
                        .setDescription('Salon(s) (ID séparés par des virgules ou "all").')
                        .setRequired(true))        
                .addStringOption(option =>
                    option.setName('match')
                        .setDescription('Type de correspondance')
                        .setRequired(true)
                        .addChoices(
                            { name: 'Correspondance exacte', value: 'exact' },
                            { name: 'Correspondance partielle', value: 'partial' },
                            { name: 'Ligne entière', value: 'whole' }
                        ))        
                .addStringOption(option =>
                    option.setName('text_response')
                        .setDescription('Réponse texte non-embed (optionnel).')
                        .setRequired(false))
                .addBooleanOption(option =>
                    option.setName('use_embed')
                        .setDescription('Utiliser une réponse embed ? (true = embed, false = texte)'))
                .addStringOption(option =>
                    option.setName('embed_title')
                        .setDescription('Titre de l’embed (requis pour l\'embed).')
                        .setRequired(false))
                .addStringOption(option =>
                    option.setName('embed_color')
                        .setDescription('Couleur de l’embed (code Hex, requis pour l\'embed).')
                        .setRequired(false))
                .addStringOption(option =>
                    option.setName('embed_description')
                        .setDescription('Description de l’embed (requis pour l\'embed).')
                        .setRequired(false))
                .addStringOption(option =>
                    option.setName('embed_footer')
                        .setDescription('Texte de pied de page de l’embed (optionnel).')
                        .setRequired(false))
                .addStringOption(option =>
                    option.setName('embed_image')
                        .setDescription('URL de l’image de l’embed (optionnel).')
                        .setRequired(false))
                .addStringOption(option =>
                    option.setName('embed_thumbnail')
                        .setDescription('URL de la miniature de l’embed (optionnel).')
                        .setRequired(false))
                .addBooleanOption(option =>
                    option.setName('status')
                        .setDescription('Activer ou désactiver l’AutoRépondeur.')))

        .addSubcommand(subcommand =>
            subcommand
                .setName('delete')
                .setDescription('Supprimer un Autoépondeur par son index.')
                .addIntegerOption(option =>
                    option.setName('index')
                        .setDescription('Le numéro d’index de l’AutoRépondeur.')
                        .setRequired(true)))

        .addSubcommand(subcommand =>
            subcommand
                .setName('view')
                .setDescription('Afficher tous les AutoRépondeurs que vous avez créés.')),
    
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
        await interaction.deferReply();
        const subcommand = interaction.options.getSubcommand();
        const userId = interaction.user.id;
        const guildId = interaction.guild.id;

        if (subcommand === 'set') {
            const trigger = interaction.options.getString('trigger').toLowerCase();
            const textResponse = interaction.options.getString('text_response') || null;
            const useEmbed = interaction.options.getBoolean('use_embed') || false;
            const matchType = interaction.options.getString('match');
            const channelInput = interaction.options.getString('channels');
            const status = interaction.options.getBoolean('status') || false;

            let channels = [];
            if (channelInput === 'all') {
                channels = ['all'];
            } else {
                channels = channelInput.split(',').map(id => id.trim()).filter(id => id.length > 0);
            }

            let embedData = null;
            if (useEmbed) {
                const embedTitle = interaction.options.getString('embed_title');
                const embedColor = interaction.options.getString('embed_color');
                const embedDescription = interaction.options.getString('embed_description');
                const embedFooter = interaction.options.getString('embed_footer') || null;
                const embedImage = interaction.options.getString('embed_image') || null;
                const embedThumbnail = interaction.options.getString('embed_thumbnail') || null;

                if (!embedTitle || !embedColor || !embedDescription) {
                    return interaction.editReply('⚠️ **Les embeds doivent obligatoirement avoir un `titre`, une `couleur` et une `description` !**');
                }

                embedData = {
                    title: embedTitle,
                    color: embedColor,
                    description: embedDescription,
                    footer: embedFooter,
                    image: embedImage,
                    thumbnail: embedThumbnail
                };
            }

            await createOrUpdateAutoResponder(userId, guildId, trigger, textResponse, embedData, matchType, channels, status);
            return interaction.editReply(`✅ AutoRépondeur pour **"${trigger}"** a été enregistré.`);
        }

        else if (subcommand === 'delete') {
            const index = interaction.options.getInteger('index') - 1;
            const wasDeleted = await deleteAutoResponder(userId, index);

            if (!wasDeleted) {
                return interaction.editReply(`❌ Index invalide ou vous n'avez pas l'autorisation.`);
            }
            return interaction.editReply(`🗑️ AutoRépondeur **#${index + 1}** a été supprimé.`);
        }

        else if (subcommand === 'view') {
            const autoResponders = await getUserAutoResponders(userId);
            if (autoResponders.length === 0) {
                return interaction.editReply(`❌ Vous n'avez aucun AutoRépondeur.`);
            }

            const list = autoResponders
                .map((res, i) => `**#${i + 1}** | Déclencheur : \`${res.trigger}\` | Salons : ${res.channels.join(', ')} | Statut : ${res.status ? '✅ Activé' : '❌ Désactivé'}`)
                .join('\n');

            const embed = new EmbedBuilder()
                .setColor('#00FF00')
                .setTitle('🤖 Vos Autoépondeurs')
                .setDescription(list)
                .setTimestamp();

            return interaction.editReply({ embeds: [embed] });
        }
    } else {
        const embed = new EmbedBuilder()
            .setColor('#3498db')
            .setAuthor({ 
                name: "Alerte !", 
                iconURL: cmdIcons.dotIcon,
                url: "https://discord.gg/PxK48bcgfH"
            })
            .setDescription('- Cette commande ne peut être utilisée que via les commandes slash !\n- Veuillez utiliser `/autoresponder`')
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });
    }
    }
};