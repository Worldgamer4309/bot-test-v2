const {
    SlashCommandBuilder,
    PermissionsBitField,
    EmbedBuilder,
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle
} = require('discord.js');
const VerificationConfig = require('../../models/gateVerification/verificationConfig');
const checkPermissions = require('../../utils/checkPermissions');
const cmdIcons = require('../../UI/icons/commandicons');
const { verificationBanner } = require('../../UI/banners/SetupBanners');
module.exports = {
    data: new SlashCommandBuilder()
        .setName('setup-verification')
        .setDescription('Configurer ou gérer le système de vérification.')
        .setDefaultMemberPermissions(PermissionsBitField.Flags.ManageGuild)
        .addSubcommand(sub =>
            sub.setName('enable')
                .setDescription('Activer le système de vérification.')
                .addRoleOption(opt =>
                    opt.setName('unverified_role')
                        .setDescription('Utiliser un rôle existant pour les membres non vérifiés')
                        .setRequired(false))
                .addRoleOption(opt =>
                    opt.setName('verified_role')
                        .setDescription('Utiliser un rôle existant pour les membres vérifiés')
                        .setRequired(false))
        )
        .addSubcommand(sub =>
            sub.setName('disable')
                .setDescription('Désactiver le système de vérification et supprimer le canal de vérification.')
        )
        .addSubcommand(sub =>
            sub.setName('view')
                .setDescription('Afficher la configuration actuelle du système de vérification.')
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
        await interaction.deferReply({ ephemeral: true });
        if (!await checkPermissions(interaction)) return;
        const { guild } = interaction;
        const guildId = guild.id;
        const sub = interaction.options.getSubcommand();
        let config = await VerificationConfig.findOne({ guildId });
        if (sub === 'enable') {
            // Reuse existing config or init new
            if (config?.verificationEnabled) {
                const existingChannel = guild.channels.cache.get(config.verificationChannelId);
        
                // If channel exists, stop setup
                if (existingChannel) {
                    return interaction.editReply({ content: '⚠️ Le système de vérification est déjà activé pour ce serveur.' });
                }
        
                // Channel is missing — auto-cleanup
                console.log(`[ Vérification ] Salon manquant pour le serveur ${guild.name}, réinitialisation...`);
                config.verificationEnabled = false;
                config.verificationChannelId = null;
                await config.save();
            }
        
            const unverifiedRole = interaction.options.getRole('unverified_role') ||
                guild.roles.cache.get(config?.unverifiedRoleId) ||
                await guild.roles.create({ name: 'Non vérifié', color: '#ff4c4c', permissions: [] });
        
            const verifiedRole = interaction.options.getRole('verified_role') ||
                guild.roles.cache.get(config?.verifiedRoleId) ||
                await guild.roles.create({ name: 'Vérifié', color: '#4caf50', permissions: [] });
        
            // Fix: Check if channel is a text/guild channel before updating permissions
            for (const channel of guild.channels.cache.values()) {
                try {
                    // Only update permissions for channels that support permission overwrites
                    if (channel.permissionOverwrites && typeof channel.permissionOverwrites.edit === 'function') {
                        await channel.permissionOverwrites.edit(unverifiedRole, { ViewChannel: false });
                    }
                } catch (error) {
                    console.error(`Failed to update permissions for channel: ${channel.name}`, error);
                    // Continue with other channels if one fails
                }
            }
        
            const verificationChannel = await guild.channels.create({
                name: '🚨┇vérification',
                type: 0,
                permissionOverwrites: [
                    { id: guild.id, deny: ['ViewChannel'] },
                    { id: unverifiedRole.id, allow: ['ViewChannel', 'SendMessages', 'ReadMessageHistory'] },
                    { id: '1379214240329760868', allow: ['ViewChannel', 'SendMessages', 'ReadMessageHistory'] }
                ]
            });
        
            const embed = new EmbedBuilder()
                .setTitle('Système de Vérification')
                .setDescription('- Cliquez sur le bouton ci-dessous pour vous vérifier.\n- N’oubliez pas de vérifier vos messages privés pour le message de vérification !')
                .setImage(verificationBanner)
                .setColor('#0099ff');
        
            const button = new ButtonBuilder()
                .setCustomId('verify_button')
                .setLabel('Se Vérifier')
                .setStyle(ButtonStyle.Primary);
        
            const row = new ActionRowBuilder().addComponents(button);
            await verificationChannel.send({ embeds: [embed], components: [row] });
        
            await VerificationConfig.findOneAndUpdate(
                { guildId },
                {
                    guildId,
                    verificationEnabled: true,
                    unverifiedRoleId: unverifiedRole.id,
                    verifiedRoleId: verifiedRole.id,
                    verificationChannelId: verificationChannel.id
                },
                { upsert: true }
            );
        
            return interaction.editReply({ content: '✅ Le système de vérification a été activé avec succès !' });
        }
        

        if (sub === 'disable') {
            if (!config?.verificationEnabled) {
                return interaction.editReply({ content: '⚠️ Le système de vérification n’est pas actuellement activé.' });
            }

            const channel = guild.channels.cache.get(config.verificationChannelId);
            if (channel) await channel.delete().catch(() => {});

            config.verificationEnabled = false;
            config.verificationChannelId = null;
            await config.save();

            return interaction.editReply({ content: '✅ Système de vérification désactivé. Le salon a été supprimé, les rôles sont conservés.' });
        }

        if (sub === 'view') {
            if (!config?.verificationEnabled) {
                return interaction.editReply({ content: 'ℹ️ Le système de vérification est actuellement désactivé.' });
            }

            const embed = new EmbedBuilder()
                .setTitle('🔍 Configuration de la vérification')
                .setColor('#0099ff')
                .addFields(
                    { name: 'Statut', value: '✅ Activé', inline: true },
                    { name: 'Rôle vérifié', value: `<@&${config.verifiedRoleId}>`, inline: true },
                    { name: 'Rôle non vérifié', value: `<@&${config.unverifiedRoleId}>`, inline: true },
                    { name: 'Salon de vérification', value: `<#${config.verificationChannelId}>`, inline: false }
                )
                .setFooter({ text: 'Utilisez /setup-verification disable pour réinitialiser les paramètres.' })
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
            .setDescription('- Cette commande ne peut être utilisée que via les commandes slash !\n- Veuillez utiliser `/setup-verification`')
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });
    }

    }
};