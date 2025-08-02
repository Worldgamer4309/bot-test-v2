const { 
    SlashCommandBuilder, 
    EmbedBuilder, 
    PermissionsBitField, 
    PermissionFlagsBits,
    ActionRowBuilder, 
    ButtonBuilder, 
    ButtonStyle 
} = require('discord.js');
const checkPermissions = require('../../utils/checkPermissions');
const { 
    createOrUpdateCommand, 
    deleteCommand, 
    getUserCommands
} = require('../../models/customCommands');
const { customCommandsCollection } = require('../../mongodb');
const cmdIcons = require('../../UI/icons/commandicons');
module.exports = {
    data: new SlashCommandBuilder()
        .setName('customcommands')
        .setDescription('📜 Gérer les commandes personnalisées.')
        .setDefaultMemberPermissions(PermissionsBitField.Flags.ManageGuild)
        .addSubcommand(subcommand =>
            subcommand
                .setName('set')
                .setDescription('Créer une nouvelle commande personnalisée.')
                .addStringOption(option =>
                    option.setName('name')
                        .setDescription('Nom de la commande (sans espaces, 20 caractères max).')
                        .setRequired(true)
                        .setMaxLength(20))
                .addStringOption(option =>
                    option.setName('response')
                        .setDescription('Texte de réponse (200 caractères max).')
                        .setRequired(true)
                        .setMaxLength(200)))
        .addSubcommand(subcommand =>
            subcommand
                .setName('delete')
                .setDescription('Supprimer une commande personnalisée.')
                .addStringOption(option =>
                    option.setName('name')
                        .setDescription('Nom de la commande.')
                        .setRequired(true)))
        .addSubcommand(subcommand =>
            subcommand
                .setName('show')
                .setDescription('Afficher toutes les commandes personnalisées que vous avez créées.'))
        .addSubcommand(subcommand =>
            subcommand
                .setName('audit')
                .setDescription('Lister toutes les commandes personnalisées (Admins uniquement).')),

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
            const name = interaction.options.getString('name').toLowerCase();
            const response = interaction.options.getString('response');

            // **Restricted words**
            const restrictedNames = ['nuke', 'raid', 'hack', 'shutdown', 'ban', 'delete', 'hentai', 'love'];
            if (restrictedNames.includes(name)) {
                return interaction.editReply(`❌ Le nom de commande \`${name}\` est interdit.`);
            }

            // **Forbid code injections or malicious content**
            const forbiddenPatterns = [
                /<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi,
                /drop\s+table\s+/gi,
                /select\s+\*\s+from\s+/gi,
                /[`$|{}<>;]/g
            ];
            if (forbiddenPatterns.some(pattern => pattern.test(response))) {
                return interaction.editReply(`❌ Votre réponse contient du contenu interdit.`);
            }

            // **Allow only plain text or URLs**
            const urlRegex = /(https?:\/\/[^\s]+)/g;
            const isUrl = urlRegex.test(response);
            const isText = /^[a-zA-Z0-9\s.,!?'"-]+$/.test(response);
            if (!isUrl && !isText) {
                return interaction.editReply(`❌ Seuls le texte brut et les URL sont autorisés.`);
            }

            await createOrUpdateCommand(userId, name, response);
            const registerCustomCommands = require('../../handlers/registerCustomCommands');
            await registerCustomCommands(interaction.client); // Met à jour Discord immédiatement
            return interaction.editReply(`✅ La commande personnalisée **/${name}** a été enregistrée.`);

        } else if (subcommand === 'delete') {
            const name = interaction.options.getString('name').toLowerCase();
            const isAdmin = interaction.member.permissions.has(PermissionFlagsBits.Administrator);
            const wasDeleted = await deleteCommand(userId, name, isAdmin);

            if (!wasDeleted) {
                return interaction.editReply(`❌ Vous n'avez pas la permission de supprimer \`${name}\`, ou elle n'existe pas.`);
            }
            return interaction.editReply(`🗑️ La commande personnalisée **/${name}** a été supprimée.`);

        } else if (subcommand === 'show') {
            const commands = await getUserCommands(userId);

            if (commands.length === 0) {
                return interaction.editReply(`❌ Vous n'avez aucune commande personnalisée.`);
            }

            const commandList = commands.map(cmd => `\`/${cmd.commandName}\` → ${cmd.response}`).join('\n');
            const embed = new EmbedBuilder()
                .setColor('#00FF00')
                .setTitle('📜 Vos commandes personnalisées')
                .setDescription(commandList)
                .setTimestamp();

            return interaction.editReply({ embeds: [embed] });

        } else if (subcommand === 'audit') {
            if (!interaction.member.permissions.has(PermissionFlagsBits.Administrator)) {
                return interaction.editReply(`❌ Vous n'avez pas la permission d’auditer les commandes.`);
            }

            const allCommands = await customCommandsCollection.find({}).toArray();
            if (allCommands.length === 0) {
                return interaction.editReply(`❌ Aucune commande personnalisée n’a été définie.`);
            }

            const commandChunks = [];
            let currentChunk = '';

            for (const cmd of allCommands) {
                const entry = `👤 <@${cmd.userId}> | \`/${cmd.commandName}\` → ${cmd.response}\n`;
                if ((currentChunk + entry).length > 1024) {
                    commandChunks.push(currentChunk);
                    currentChunk = entry;
                } else {
                    currentChunk += entry;
                }
            }
            if (currentChunk) commandChunks.push(currentChunk);

            let page = 0;
            const embed = new EmbedBuilder()
                .setColor('#0099FF')
                .setTitle('📋 Audit des Commandes Personnalisées')
                .setDescription(commandChunks[page])
                .setFooter({ text: `Page ${page + 1} sur ${commandChunks.length}` })
                .setTimestamp();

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
                    .setDisabled(commandChunks.length === 1)
            );

            const reply = await interaction.editReply({ embeds: [embed], components: [row] });

            const filter = i => (i.customId === 'previous' || i.customId === 'next') && i.user.id === interaction.user.id;
            const collector = reply.createMessageComponentCollector({ filter, time: 60000 });

            collector.on('collect', async i => {
                if (i.customId === 'previous') page--;
                if (i.customId === 'next') page++;

                embed.setDescription(commandChunks[page]);
                embed.setFooter({ text: `Page ${page + 1} sur ${commandChunks.length}` });

                row.components[0].setDisabled(page === 0);
                row.components[1].setDisabled(page === commandChunks.length - 1);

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
            .setDescription('- Cette commande ne peut être utilisée que via les commandes slash !\n- Veuillez utiliser `/customcommands`')
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });
    }
    }
};