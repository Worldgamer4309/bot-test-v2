const { SlashCommandBuilder, EmbedBuilder, PermissionsBitField } = require('discord.js');
const { antisetupCollection } = require('../../mongodb');
const cmdIcons = require('../../UI/icons/commandicons');
const checkPermissions = require('../../utils/checkPermissions');
module.exports = {
    data: new SlashCommandBuilder()
        .setName('setup-antimodules')
        .setDescription('Configurer les paramètres de protection automatique')
        .setDefaultMemberPermissions(PermissionsBitField.Flags.ManageChannels)
        .addSubcommand(subcommand =>
            subcommand
                .setName('initial')
                .setDescription('Configuration initiale des paramètres de protection')
                .addStringOption(option => option.setName('serverid').setDescription('ID du serveur').setRequired(true))
                .addBooleanOption(option => option.setName('antispam').setDescription('Activer ou désactiver le module anti-spam').setRequired(true))
                .addBooleanOption(option => option.setName('antilink').setDescription('Activer ou désactiver le module anti-lien').setRequired(true))
                .addBooleanOption(option => option.setName('antinuke').setDescription('Activer ou désactiver le module anti-nuke').setRequired(true))
                .addBooleanOption(option => option.setName('antiraid').setDescription('Activer ou désactiver le module anti-raid').setRequired(true))
                .addStringOption(option => option.setName('logchannelid').setDescription('ID du salon de logs').setRequired(true))
                .addStringOption(option => option.setName('ownerid1').setDescription('ID du premier propriétaire').setRequired(true))
                .addStringOption(option => option.setName('ownerid2').setDescription('ID du second propriétaire').setRequired(true))
                .addStringOption(option => option.setName('adminid1').setDescription('ID du premier administrateur').setRequired(true))
                .addStringOption(option => option.setName('adminid2').setDescription('ID du second administrateur').setRequired(true)))
        .addSubcommand(subcommand =>
            subcommand
                .setName('spam')
                .setDescription('Configurer les paramètres anti-spam')
                .addBooleanOption(option => option.setName('enabled').setDescription('Activer/désactiver l\'anti-spam'))
                .addIntegerOption(option => option.setName('messagecount').setDescription('Nombre maximum de messages autorisés dans la fenêtre temporelle'))
                .addIntegerOption(option => option.setName('timewindow').setDescription('Fenêtre temporelle en millisecondes'))
                .addStringOption(option => option.setName('action').setDescription('Action à effectuer (warn/timeout)'))
                .addIntegerOption(option => option.setName('duration').setDescription('Durée du timeout en millisecondes si timeout')))
        .addSubcommand(subcommand =>
            subcommand
                .setName('link')
                .setDescription('Configurer les paramètres anti-lien')
                .addBooleanOption(option => option.setName('enabled').setDescription('Activer/désactiver l\'anti-lien'))
                .addStringOption(option => option.setName('mode').setDescription('Mode (partiel/complet)'))
                .addIntegerOption(option => option.setName('linkinterval').setDescription('Intervalle pour le mode partiel (en ms)')))
        .addSubcommand(subcommand =>
            subcommand
                .setName('nuke')
                .setDescription('Configurer les paramètres anti-nuke')
                .addBooleanOption(option => option.setName('enabled').setDescription('Activer/désactiver l\'anti-nuke'))
                .addIntegerOption(option => option.setName('channeldeletelimit').setDescription('Suppression maximale de salons autorisée'))
                .addIntegerOption(option => option.setName('channeldeletetime').setDescription('Fenêtre temporelle pour suppressions de salons (en ms)'))
                .addIntegerOption(option => option.setName('memberkicklimit').setDescription('Nombre maximal d\'expulsions de membres autorisées'))
                .addIntegerOption(option => option.setName('memberbanlimit').setDescription('Nombre maximal de bannissements de membres autorisés')))
        .addSubcommand(subcommand =>
            subcommand
                .setName('raid')
                .setDescription('Configurer les paramètres anti-raid')
                .addBooleanOption(option => option.setName('enabled').setDescription('Activer/désactiver l\'anti-raid'))
                .addIntegerOption(option => option.setName('joinlimit').setDescription('Nombre maximum d\'arrivées autorisées dans la fenêtre temporelle'))
                .addIntegerOption(option => option.setName('timewindow').setDescription('Fenêtre temporelle pour les arrivées (en ms)'))
                .addStringOption(option => option.setName('action').setDescription('Action à effectuer (kick/ban)'))),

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
   
        const subcommand = interaction.options.getSubcommand(); 
        const memberId = interaction.user.id;

   
        let guildConfig = await antisetupCollection.findOne({ serverId });

        if (subcommand === 'initial') {
          
            const antiSpam = interaction.options.getBoolean('antispam');
            const antiLink = interaction.options.getBoolean('antilink');
            const antiNuke = interaction.options.getBoolean('antinuke');
            const antiRaid = interaction.options.getBoolean('antiraid');
            const logChannelId = interaction.options.getString('logchannelid');
            const ownerIds = [
                interaction.options.getString('ownerid1'),
                interaction.options.getString('ownerid2')
            ];
            const adminIds = [
                interaction.options.getString('adminid1'),
                interaction.options.getString('adminid2')
            ];

            if (ownerIds.includes(memberId) || adminIds.includes(memberId)) {
                const config = {
                    serverId,
                    logChannelId,
                    owners: ownerIds,
                    admins: adminIds,
                    antiSpam: {
                        enabled: antiSpam,
                        messageCount: 5,
                        timeWindow: 5000,
                        action: "timeout",
                        duration: 60000
                    },
                    antiLink: {
                        enabled: antiLink,
                        mode: "full",
                        linkInterval: 60000
                    },
                    antiNuke: {
                        enabled: antiNuke,
                        channelDeleteLimit: 2,
                        channelDeleteTime: 10000,
                        memberKickLimit: 2,
                        memberBanLimit: 2
                    },
                    antiRaid: {
                        enabled: antiRaid,
                        joinLimit: 5,
                        timeWindow: 60000,
                        action: "kick"
                    }
                };

                try {
                    await antisetupCollection.updateOne(
                        { serverId },
                        { $set: config },
                        { upsert: true }
                    );
                    interaction.reply({ content: `Les modules de protection, le salon de logs, les propriétaires et les administrateurs ont été mis à jour avec succès pour le serveur ayant l'ID ${serverId}.`, ephemeral: true });
                } catch (err) {
                    console.error('Error updating MongoDB:', err);
                    interaction.reply({ content: 'Une erreur est survenue lors de la mise à jour de la base de données.', ephemeral: true });
                }
            } else {
                interaction.reply({ content: 'Vous n\'avez pas la permission d\'utiliser cette commande. Seuls les propriétaires ou les administrateurs peuvent configurer les modules de protection.', ephemeral: true });
            }
        } else {
          
            if (!guildConfig) {
                return interaction.reply({ content: 'Ce serveur n\'est pas encore configuré. Veuillez d\'abord exécuter la configuration initiale.', ephemeral: true });
            }

            if (!guildConfig.owners.includes(memberId) && !guildConfig.admins.includes(memberId)) {
                return interaction.reply({ content: 'Vous n\'avez pas la permission d\'utiliser cette commande.', ephemeral: true });
            }

           
            switch (subcommand) {
                case 'spam':
                    guildConfig.antiSpam = {
                        enabled: interaction.options.getBoolean('enabled'),
                        messageCount: interaction.options.getInteger('messagecount'),
                        timeWindow: interaction.options.getInteger('timewindow'),
                        action: interaction.options.getString('action'),
                        duration: interaction.options.getInteger('duration')
                    };
                    break;
                case 'link':
                    guildConfig.antiLink = {
                        enabled: interaction.options.getBoolean('enabled'),
                        mode: interaction.options.getString('mode'),
                        linkInterval: interaction.options.getInteger('linkinterval')
                    };
                    break;
                case 'nuke':
                    guildConfig.antiNuke = {
                        enabled: interaction.options.getBoolean('enabled'),
                        channelDeleteLimit: interaction.options.getInteger('channeldeletelimit'),
                        channelDeleteTime: interaction.options.getInteger('channeldeletetime'),
                        memberKickLimit: interaction.options.getInteger('memberkicklimit'),
                        memberBanLimit: interaction.options.getInteger('memberbanlimit')
                    };
                    break;
                case 'raid':
                    guildConfig.antiRaid = {
                        enabled: interaction.options.getBoolean('enabled'),
                        joinLimit: interaction.options.getInteger('joinlimit'),
                        timeWindow: interaction.options.getInteger('timewindow'),
                        action: interaction.options.getString('action')
                    };
                    break;
                default:
                    break;
            }

            try {
                await antisetupCollection.updateOne(
                    { serverId },
                    { $set: guildConfig },
                    { upsert: true }
                );
                interaction.reply({ content: 'Les paramètres de protection ont été mis à jour avec succès !', ephemeral: true });
            } catch (err) {
                console.error('Error updating MongoDB:', err);
                interaction.reply({ content: 'Une erreur est survenue lors de la mise à jour de la base de données.', ephemeral: true });
            }
        }

    } else {
        const embed = new EmbedBuilder()
        .setColor('#3498db')
        .setAuthor({ 
            name: "Alerte !", 
            iconURL: cmdIcons.dotIcon ,
            url: "https://discord.gg/PxK48bcgfH"
        })
        .setDescription('- Cette commande ne peut être utilisée que via les commandes slash !\n- Veuillez utiliser `/setup-antimodules`')
        .setTimestamp();
    
        await interaction.reply({ embeds: [embed] });
    
        }  
    }
};