const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require("discord.js");
const InviteSettings = require("../../models/inviteTracker/inviteSettings");
const checkPermissions = require('../../utils/checkPermissions');
const cmdIcons = require('../../UI/icons/commandicons');
module.exports = {
    data: new SlashCommandBuilder()
        .setName("setup-invitetracker")
        .setDescription("Configurer ou afficher les logs de suivi des invitations.")
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)

        // Set subcommand
        .addSubcommand(sub =>
            sub.setName("set")
                .setDescription("Définir le salon des logs des invitations et son statut.")
                .addChannelOption(option =>
                    option.setName("channel")
                        .setDescription("Salon pour les logs d'invitations")
                        .setRequired(true)
                )
                .addBooleanOption(option =>
                    option.setName("status")
                        .setDescription("Activer ou désactiver le suivi des invitations")
                        .setRequired(true)
                )
        )

        // View subcommand
        .addSubcommand(sub =>
            sub.setName("view")
                .setDescription("Afficher la configuration actuelle du suivi des invitations.")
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
        const subcommand = interaction.options.getSubcommand();
        const guildId = interaction.guild.id;
        if (!await checkPermissions(interaction)) return;
        if (subcommand === "set") {
            const channel = interaction.options.getChannel("channel");
            const status = interaction.options.getBoolean("status");

            await InviteSettings.findOneAndUpdate(
                { guildId },
                {
                    inviteLogChannelId: channel.id,
                    status
                },
                { upsert: true }
            );

            return interaction.reply(`📩 Le suivi des invitations est maintenant **${status ? 'activé' : 'désactivé'}** dans ${channel}.`);
        }

        if (subcommand === "view") {
            const config = await InviteSettings.findOne({ guildId });

            if (!config) {
                return interaction.reply({
                    content: '⚠ Aucune configuration du suivi des invitations trouvée pour ce serveur.',
                    ephemeral: true
                });
            }

            const embed = new EmbedBuilder()
                .setColor("#3498db")
                .setTitle("📋 Configuration du Suivi des Invitations")
                .addFields(
                    { name: "ID du Serveur", value: config.guildId, inline: true },
                    { name: "Salon de Logs", value: config.inviteLogChannelId ? `<#${config.inviteLogChannelId}>` : "Non défini", inline: true },
                    { name: "Statut", value: config.status ? "✅ Activé" : "❌ Désactivé", inline: true }
                )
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
            .setDescription('- Cette commande ne peut être utilisée que via les commandes slash !\n- Veuillez utiliser `/setup-invitetracker`')
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });
    }
    }
};
