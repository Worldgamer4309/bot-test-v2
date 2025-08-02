const { 
    SlashCommandBuilder, 
    EmbedBuilder, 
    PermissionsBitField, 
    ActionRowBuilder, 
    ButtonBuilder, 
    ButtonStyle, 
} = require('discord.js');
const checkPermissions = require('../../utils/checkPermissions');
const { 
    createApplication, 
    deleteApplication, 
    activateApplication, 
    getApplication, 
    addQuestion, 
    removeQuestion
} = require('../../models/applications');
const { applicationCollection } = require('../../mongodb');
const cmdIcons = require('../../UI/icons/commandicons');
module.exports = {
    data: new SlashCommandBuilder()
        .setName('applications')
        .setDescription('📋 Gérer les candidatures.')
        .setDefaultMemberPermissions(PermissionsBitField.Flags.ManageGuild)
        .addSubcommand(subcommand =>
            subcommand
                .setName('create')
                .setDescription('Créer une nouvelle candidature.')
                .addStringOption(option =>
                    option.setName('name')
                        .setDescription('Le nom de la candidature.')
                        .setRequired(true)
                        .setMaxLength(30)))
        .addSubcommand(subcommand =>
            subcommand
                .setName('delete')
                .setDescription('Supprimer une candidature.')
                .addStringOption(option =>
                    option.setName('name')
                        .setDescription('Le nom de la candidature.')
                        .setRequired(true)))
        .addSubcommand(subcommand =>
            subcommand
                .setName('activate')
                .setDescription('Activer une candidature.')
                .addStringOption(option =>
                    option.setName('name')
                        .setDescription('Le nom de la candidature.')
                        .setRequired(true)))
        .addSubcommand(subcommand =>
            subcommand
                .setName('addquestion')
                .setDescription('Ajouter une question à une candidature.')
                .addStringOption(option =>
                    option.setName('appname')
                        .setDescription('Le nom de la candidature.')
                        .setRequired(true))
                .addStringOption(option =>
                    option.setName('question')
                        .setDescription('La question à ajouter (max. 45 caractères).')
                        .setRequired(true)
                        .setMaxLength(45)))
        .addSubcommand(subcommand =>
            subcommand
                .setName('removequestion')
                .setDescription('Supprimer une question d’une candidature.')
                .addStringOption(option =>
                    option.setName('appname')
                        .setDescription('Le nom de la candidature.')
                        .setRequired(true))
                .addIntegerOption(option =>
                    option.setName('index')
                        .setDescription('L\'index de la question à supprimer.')
                        .setRequired(true)))
        .addSubcommand(subcommand =>
            subcommand
                .setName('setmainchannel')
                .setDescription('Définir le salon principal pour une candidature.')
                .addStringOption(option =>
                    option.setName('appname')
                        .setDescription('Le nom de la candidature.')
                        .setRequired(true))
                .addChannelOption(option =>
                    option.setName('channel')
                        .setDescription('Le salon principal pour les candidatures.')
                        .setRequired(true)))
        .addSubcommand(subcommand =>
            subcommand
                .setName('setresponsechannel')
                .setDescription('Définir le salon de réponse pour les évaluations de candidatures.')
                .addStringOption(option =>
                    option.setName('appname')
                        .setDescription('Le nom de la candidature.')
                        .setRequired(true))
                .addChannelOption(option =>
                    option.setName('channel')
                        .setDescription('Le salon de réponse pour les candidatures.')
                        .setRequired(true)))
        .addSubcommand(subcommand =>
            subcommand
                .setName('help')
                .setDescription('Obtenir de l’aide pour configurer les candidatures.'))
        .addSubcommand(subcommand =>
            subcommand
                .setName('show')
                .setDescription('Afficher toutes les candidatures et leurs détails.')),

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
        const guildId = interaction.guild.id;

        if (subcommand === 'create') {
            const name = interaction.options.getString('name');
            await createApplication(guildId, name);
            return interaction.editReply(`✅ La candidature **${name}** a été créée avec succès.`);

        } else if (subcommand === 'delete') {
            const name = interaction.options.getString('name');
            
           
            const appExists = await getApplication(guildId, name);
            if (!appExists) {
                return interaction.editReply(`❌ La candidature **${name}** est introuvable.`);
            }
            
           
            const deleted = await deleteApplication(guildId, name);
            
            if (deleted) {
                return interaction.editReply(`🗑️ La candidature **${name}** a été supprimée.`);
            } else {
                return interaction.editReply(`❌ Échec de la suppression de la candidature **${name}**. Veuillez réessayer.`);
            }

        }  else if (subcommand === 'activate') {
            const name = interaction.options.getString('name');
            const app = await getApplication(guildId, name);

            if (!app) return interaction.editReply(`❌ La candidature **${name}** est introuvable.`);
            if (!app.mainChannel || !app.responseChannel) {
                return interaction.editReply(`⚠️ Veuillez d'abord définir les salons principal et de réponse.`);
            }

            await activateApplication(guildId, name, app.mainChannel, app.responseChannel);

            const embed = new EmbedBuilder()
            .setDescription(`Candidature : **${name}**\n\n- Cliquez sur le bouton ci-dessous pour remplir le formulaire de candidature.\n- Assurez-vous de fournir des informations exactes.\n- Vos réponses seront examinées par les modérateurs.\n\n- Pour toute question, veuillez contacter le support.`)
    .setColor('Blue')
    .setAuthor({ name: 'Bienvenue dans notre système de candidature', iconURL: 'https://cdn.discordapp.com/emojis/1052751247582699621.gif' })
    .setFooter({ text: 'Merci pour votre intérêt !', iconURL: 'https://cdn.discordapp.com/emojis/798605720626003968.gif' });

        const button = new ActionRowBuilder().addComponents(
            new ButtonBuilder()
                .setCustomId(`open_application_modal_${name}`)
                .setLabel('Postuler maintenant')
                .setStyle(ButtonStyle.Primary)
        );
            const mainChannel = interaction.guild.channels.cache.get(app.mainChannel);
            if (mainChannel) {
                mainChannel.send({ embeds: [embed], components: [button] });
            }

            return interaction.editReply(`✅ La candidature **${name}** est maintenant active.`);

        } else if (subcommand === 'addquestion') {
            const name = interaction.options.getString('appname');
            const question = interaction.options.getString('question');

            const app = await getApplication(guildId, name);
            if (!app) return interaction.editReply(`❌ La candidature **${name}** est introuvable.`);
            if (app.questions.length >= 5) return interaction.editReply(`⚠️ Vous ne pouvez pas ajouter plus de 5 questions.`);

            await addQuestion(guildId, name, question);
            return interaction.editReply(`✅ Question ajoutée à **${name}**.`);

        } else if (subcommand === 'removequestion') {
            const name = interaction.options.getString('appname');
            const index = interaction.options.getInteger('index');

            const app = await getApplication(guildId, name);
            if (!app) return interaction.editReply(`❌ La candidature **${name}** est introuvable.`);

            await removeQuestion(guildId, name, index);
            return interaction.editReply(`🗑️ La question **#${index}** a été supprimée de **${name}**.`);

        } else if (subcommand === 'setmainchannel') {
            const name = interaction.options.getString('appname');
            const channel = interaction.options.getChannel('channel');

            const app = await getApplication(guildId, name);
            if (!app) return interaction.editReply(`❌ La candidature **${name}** est introuvable.`);

            await activateApplication(guildId, name, channel.id, app.responseChannel);
            return interaction.editReply(`📢 Le salon principal pour **${name}** a été défini sur ${channel}.`);

        } else if (subcommand === 'setresponsechannel') {
            const name = interaction.options.getString('appname');
            const channel = interaction.options.getChannel('channel');

            const app = await getApplication(guildId, name);
            if (!app) return interaction.editReply(`❌ La candidature **${name}** est introuvable.`);

            await activateApplication(guildId, name, app.mainChannel, channel.id);
            return interaction.editReply(`📥 Le salon de réponse pour **${name}** a été défini sur ${channel}.`);

        } else if (subcommand === 'help') {
            const helpEmbed = new EmbedBuilder()
                .setColor(0x1E90FF)
                .setTitle('📋 Guide de Configuration du Système de Candidatures')
                .setDescription('Suivez ces étapes pour configurer un système de candidatures :')
                .addFields(
                    { name: '1️⃣ Créer une candidature', value: '`/applications create name:<nom-de-la-candidature>`\n*Crée une nouvelle candidature avec le nom spécifié.*' },
                    { name: '2️⃣ Ajouter des questions', value: '`/applications addquestion appname:<nom-de-la-candidature> question:<texte-de-la-question>`\n*Ajoute des questions à votre candidature (maximum 5 questions).*' },
                    { name: '3️⃣ Définir le salon principal', value: '`/applications setmainchannel appname:<nom-de-la-candidature> channel:<salon>`\n*Définit le salon où les utilisateurs peuvent voir et postuler.*' },
                    { name: '4️⃣ Définir le salon de réponses', value: '`/applications setresponsechannel appname:<nom-de-la-candidature> channel:<salon>`\n*Définit le salon où le staff examinera les candidatures.*' },
                    { name: '5️⃣ Activer la candidature', value: '`/applications activate name:<nom-de-la-candidature>`\n*Active la candidature et publie le formulaire dans le salon principal.*' }
                )
                .addFields(
                    { name: '📝 Gérer les candidatures', value: '`/applications show` - Voir toutes les candidatures\n`/applications removequestion appname:<nom> index:<numéro>` - Supprimer une question\n`/applications delete name:<nom-de-la-candidature>` - Supprimer une candidature' }
                )
                .setFooter({ text: 'Les candidatures doivent avoir des salons définis et au moins une question avant d’être activées.' })
                .setTimestamp();

            return interaction.editReply({ embeds: [helpEmbed] });

        } else if (subcommand === 'show') {
            if (!applicationCollection) {
                console.error("❌ applicationCollection is undefined!");
                return interaction.editReply("❌ Erreur de base de données ! Veuillez consulter les logs du bot.");
            }
    
            const guildId = interaction.guild.id;
            const applications = await applicationCollection.find({ guildId }).toArray();
    
            if (!applications || applications.length === 0) {
                return interaction.editReply("❌ Aucune candidature trouvée.");
            }
    
            const applicationDetails = applications.map((app, index) => {
                const status = app.isActive ? '🟢 Active' : '🔴 Inactive';
                const questions = app.questions.length > 0
                    ? app.questions.map((q, i) => `${i + 1}. ${q}`).join('\n')
                    : 'Aucune question ajoutée.';
                const mainChannel = app.mainChannel ? `<#${app.mainChannel}>` : 'Non défini.';
                const responseChannel = app.responseChannel ? `<#${app.responseChannel}>` : 'Non défini.';

                return `**${index + 1}. ${app.appName}**\n` +
                    `**Statut :** ${status}\n` +
                    `**Questions :**\n${questions}\n` +
                    `**Salon Principal :** ${mainChannel}\n` +
                    `**Salon des Réponses :** ${responseChannel}\n`;
            });
    
            // **Splitting into pages (Limit: 2048)**
            const chunks = [];
            let currentChunk = '';
    
            for (const detail of applicationDetails) {
                if ((currentChunk + detail).length > 2048) {
                    chunks.push(currentChunk);
                    currentChunk = detail;
                } else {
                    currentChunk += detail + '\n';
                }
            }
            if (currentChunk) chunks.push(currentChunk);
    
            let currentPage = 0;
    
            // **Create Embed**
            const embed = new EmbedBuilder()
                .setColor(0x1E90FF)
                .setTitle('📋 Liste des Candidatures')
                .setDescription(chunks[currentPage])
                .setFooter({ text: `Page ${currentPage + 1} sur ${chunks.length}` })
                .setTimestamp();
    
            // **Pagination Buttons**
            const row = new ActionRowBuilder().addComponents(
                new ButtonBuilder()
                    .setCustomId('previous')
                    .setLabel('⬅️')
                    .setStyle(ButtonStyle.Secondary)
                    .setDisabled(true),
                new ButtonBuilder()
                    .setCustomId('next')
                    .setLabel('➡️')
                    .setStyle(ButtonStyle.Secondary)
                    .setDisabled(chunks.length === 1)
            );
    
            const reply = await interaction.editReply({ embeds: [embed], components: [row] });
    
            // **Button Collector**
            const filter = i => (i.customId === 'previous' || i.customId === 'next') && i.user.id === interaction.user.id;
            const collector = reply.createMessageComponentCollector({ filter, time: 60000 });
    
            collector.on('collect', async i => {
                if (i.customId === 'previous') currentPage--;
                if (i.customId === 'next') currentPage++;
    
                embed.setDescription(chunks[currentPage]);
                embed.setFooter({ text: `Page ${currentPage + 1} sur ${chunks.length}` });
    
                row.components[0].setDisabled(currentPage === 0);
                row.components[1].setDisabled(currentPage === chunks.length - 1);
    
                await i.update({ embeds: [embed], components: [row] });
            });
    
            collector.on('end', () => interaction.editReply({ components: [] }));
        }
    } else {
        const embed = new EmbedBuilder()
            .setColor('#3498db')
            .setAuthor({ 
                name: "Alerte !", 
                iconURL: cmdIcons.dotIcon,
                url: "https://discord.gg/PxK48bcgfH"
            })
            .setDescription('- Cette commande ne peut être utilisée que via les commandes slash !\n- Veuillez utiliser `/applications`')
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });
    }
    }
};