
const { SlashCommandBuilder, PermissionsBitField, ChannelType, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const TruthOrDareConfig = require('../../models/truthordare/TruthOrDareConfig');
const checkPermissions = require('../../utils/checkPermissions');
const cmdIcons = require('../../UI/icons/commandicons');
module.exports = {
    data: new SlashCommandBuilder()
        .setName('setup-truthordare')
        .setDescription('Configurer le salon Action ou Vérité et afficher les paramètres')
        .setDefaultMemberPermissions(PermissionsBitField.Flags.ManageChannels)
        .addSubcommand(sub =>
            sub.setName('set')
                .setDescription('Définir le salon d’interaction pour Action ou Vérité')
                .addChannelOption(opt =>
                    opt.setName('channel')
                        .setDescription('Salon dans lequel l’embed Action ou Vérité sera envoyé')
                        .addChannelTypes(ChannelType.GuildText)
                        .setRequired(true))
        )
        .addSubcommand(sub =>
            sub.setName('view')
                .setDescription('Afficher la configuration actuelle d’Action ou Vérité')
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
        if (!await checkPermissions(interaction)) return;
        const { options, guild, user } = interaction;
        const sub = options.getSubcommand();
        const serverId = guild.id;

        if (sub === 'set') {
            const targetChannel = options.getChannel('channel');

            await TruthOrDareConfig.findOneAndUpdate(
                { serverId },
                { serverId, channelId: targetChannel.id },
                { upsert: true }
            );

            const embed = new EmbedBuilder()
                .setTitle('🎭 Action ou Vérité')
                .setDescription('Clique sur un bouton ci-dessous pour recevoir une **Action**, une **Vérité**, ou laisse le destin choisir avec **Aléatoire** ! 🎲')
                .setColor('#ff66cc')
                .setFooter({ text: 'C’est l’heure du jeu !' })
                .setTimestamp();

            const row = new ActionRowBuilder().addComponents(
                new ButtonBuilder().setCustomId('tod_truth').setLabel('Vérité').setStyle(ButtonStyle.Primary),
                new ButtonBuilder().setCustomId('tod_dare').setLabel('Action').setStyle(ButtonStyle.Danger),
                new ButtonBuilder().setCustomId('tod_random').setLabel('Aléatoire').setStyle(ButtonStyle.Secondary)
            );

            await targetChannel.send({ embeds: [embed], components: [row] });

            return interaction.reply({
                content: `✅ Le système Action ou Vérité est désormais actif dans ${targetChannel}.`,
                ephemeral: true
            });
        }

        if (sub === 'view') {
            const config = await TruthOrDareConfig.findOne({ serverId });
            if (!config) {
                return interaction.reply({ content: '❌ Aucun salon Action ou Vérité n’a encore été défini.', ephemeral: true });
            }

            const embed = new EmbedBuilder()
                .setTitle('📋 Configuration Action ou Vérité')
                .addFields({ name: 'Salon', value: `<#${config.channelId}>` })
                .setColor('#3498db')
                .setFooter({ text: 'Paramètres Action ou Vérité' })
                .setTimestamp();

            return interaction.reply({ embeds: [embed], ephemeral: true });
        }
    } else {
        const embed = new EmbedBuilder()
            .setColor('#3498db')
            .setAuthor({ 
                name: "Alerte !", 
                iconURL: cmdIcons.dotIcon,
                url: "https://discord.gg/PxK48bcgfH"
            })
            .setDescription('- Cette commande ne peut être utilisée que via les commandes slash !\n- Veuillez utiliser `/setup-truthordare`')
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });
    }
    }
};
