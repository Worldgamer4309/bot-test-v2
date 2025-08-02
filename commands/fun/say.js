const {
    SlashCommandBuilder,
    EmbedBuilder,
    PermissionFlagsBits
} = require('discord.js');

const blockedWords = [
    'merde', 'putain', 'salope', 'connard', 'conne', 'pédé', 'attardé', 'nègre', 'prostituée',
    'porno', 'sexe', 'nu', 'nsfw', 'trainée', 'bite', 'chatte'
];

module.exports = {
    data: new SlashCommandBuilder()
        .setName('say')
        .setDescription('Faites dire quelque chose au bot en toute sécurité.')
        .addStringOption(option =>
            option.setName('message')
                .setDescription('Le contenu du message')
                .setRequired(true)
        )
        .addBooleanOption(option =>
            option.setName('embed')
                .setDescription('Envoyer sous forme d\'embed')
        )
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages),

        // ✅ PROPRIÉTÉ AJOUTÉE
        // Mettez ceci à 'true' si la commande ou l'une de ses sous-commandes
        // ne doit fonctionner que sur un serveur.
        // Pour /bot, 'false' est correct car tout peut fonctionner en MP.
        guildOnly: false,

        // ✅ PROPRIÉTÉ AJOUTÉE
        // Votre handler 'interactionCreate' utilise les catégories, il est donc bon de la définir.
        category: 'bot',

    async execute(interaction) {
        const input = interaction.options.getString('message');
        const useEmbed = interaction.options.getBoolean('embed') ?? false;

        const lowerInput = input.toLowerCase();

        // Check against unsafe patterns
        const unsafePatterns = [
            /@everyone/, /@here/, /<@&\d+>/, /discord\.gg\/\w+/i, // mentions & invites
            /(https?:\/\/)?(www\.)?\S+\.\S+/i,                    // links
            /[A-Z]{8,}/                                           // caps spam
        ];

        const hasBadPattern = unsafePatterns.some(pattern => pattern.test(input));
        const hasBlockedWord = blockedWords.some(w => lowerInput.includes(w));

        if (hasBadPattern || hasBlockedWord) {
            return interaction.reply({
                content: '❌ Votre message a été bloqué en raison d’un contenu non autorisé (mention, lien, invitation, majuscules ou langage inapproprié).',
                ephemeral: true
            });
        }

        await interaction.reply({ content: '✅ Message envoyé !', ephemeral: true });

        if (useEmbed) {
            const embed = new EmbedBuilder()
                .setDescription(input)
                .setColor('#00ccff');
            await interaction.channel.send({ embeds: [embed] });
        } else {
            await interaction.channel.send({ content: input });
        }
    }
};

