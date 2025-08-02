const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { botStatusCollection } = require('../../mongodb');
const { ActivityType } = require('discord.js');
const config = require('../../config');
const cmdIcons = require('../../UI/icons/commandicons');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('setup-status')
        .setDescription('Afficher ou modifier le statut du bot')
        .addSubcommand(sub =>
            sub.setName('add')
                .setDescription('Ajouter un statut personnalisé à la rotation')
                .addStringOption(opt =>
                    opt.setName('status')
                        .setDescription('Statut du bot')
                        .setRequired(true)
                        .addChoices(
                            { name: 'En ligne', value: 'online' },
                            { name: 'Inactif', value: 'inactive' },
                            { name: 'Ne pas déranger', value: 'dnd' }
                        ))
                .addStringOption(opt =>
                    opt.setName('activity')
                        .setDescription('Texte de l’activité (ex. "en train de jouer à...")')
                        .setRequired(true))
                .addStringOption(opt =>
                    opt.setName('type')
                        .setDescription('Type d’activité')
                        .setRequired(true)
                        .addChoices(
                            { name: 'Joue à', value: 'Playing' },
                            { name: 'Regarde', value: 'Watching' },
                            { name: 'Écoute', value: 'Listening' },
                            { name: 'Streame', value: 'Streaming' },
                        ))
                .addStringOption(opt =>
                    opt.setName('streamurl')
                        .setDescription('URL du stream Twitch (uniquement pour l’activité "Streame")')
                        .setRequired(false))
        )
        .addSubcommand(sub =>
            sub.setName('view')
                .setDescription('Afficher tous les statuts enregistrés')
        )
        .addSubcommand(sub =>
            sub.setName('remove')
                .setDescription('Supprimer un statut de la rotation')
                .addIntegerOption(opt =>
                    opt.setName('index')
                        .setDescription('Index du statut à supprimer (voir `/setup-status voir`)')
                        .setRequired(true))
        )
        .addSubcommand(sub =>
            sub.setName('interval')
                .setDescription('Définir l’intervalle de rotation du statut')
                .addIntegerOption(opt =>
                    opt.setName('seconds')
                        .setDescription('Intervalle en secondes (par défaut : 10)')
                        .setRequired(true)
                        .setMinValue(5)
                        .setMaxValue(300))
        )
        .addSubcommand(sub =>
            sub.setName('toggle')
                .setDescription('Basculer entre la rotation par défaut et la rotation personnalisée')
                .addBooleanOption(opt =>
                    opt.setName('use_custom')
                        .setDescription('Utiliser la rotation personnalisée au lieu de la rotation par défaut')
                        .setRequired(true))
        )
        .addSubcommand(sub =>
            sub.setName('reset')
                .setDescription('Réinitialiser les activités tournantes par défaut')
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
            const subcommand = interaction.options.getSubcommand();
            const client = interaction.client;
            
            if (interaction.user.id !== config.ownerId) {
                return interaction.editReply({
                    content: '❌ Seul le **propriétaire du bot** peut utiliser cette commande.',
                    ephemeral: true
                });
            }
            
            if (subcommand === 'add') {
                const status = interaction.options.getString('status');
                const activityRaw = interaction.options.getString('activity');
                const type = interaction.options.getString('type');
                const streamurl = interaction.options.getString('streamurl') || null;

                if (type === 'Streaming' && (!streamurl || !streamurl.startsWith('https://www.twitch.tv/'))) {
                    return interaction.editReply('❌ Vous devez fournir une URL Twitch valide pour une activité de streaming.');
                }

                // Create status object
                const statusObj = {
                    status,
                    activity: activityRaw,
                    type,
                    url: streamurl || null,
                };

                // Get current document or create new one
                let statusDoc = await botStatusCollection.findOne({}) || { 
                    useCustom: false, 
                    customRotation: [],
                    interval: 10
                };
                
                if (!statusDoc.customRotation) {
                    statusDoc.customRotation = [];
                }
                
                // Limit to 3 custom rotations
                if (statusDoc.customRotation.length >= 3) {
                    return interaction.editReply('❌ Vous ne pouvez avoir que 3 statuts personnalisés en rotation. Supprimez-en un avec `/setup-status remove`.' );
                }
                
                // Add the new status to the rotation
                statusDoc.customRotation.push(statusObj);
                
                // Save to database
                await botStatusCollection.updateOne({}, { $set: statusDoc }, { upsert: true });
                
                return interaction.editReply(`✅ Statut personnalisé ajouté à la rotation : **${status}**, activité : **${type} ${activityRaw}**`);

            } else if (subcommand === 'view') {
                const statusDoc = await botStatusCollection.findOne({});
                if (!statusDoc || !statusDoc.customRotation || statusDoc.customRotation.length === 0) {
                    return interaction.editReply('ℹ️ Aucun statut personnalisé en rotation. Ajoutez-en avec `/setup-status add`.');
                }

                const rotationList = statusDoc.customRotation.map((status, index) => {
                    const urlPart = status.url ? ` (URL : ${status.url})` : '';
                    return `**${index + 1}.** ${status.status} - ${status.type} **${status.activity}**${urlPart}`;
                }).join('\n');

                const activeMode = statusDoc.useCustom ? 'Rotation personnalisée' : 'Rotation par défaut';
                const intervalMsg = `Intervalle : **${statusDoc.interval || 10}** secondes`;

                return interaction.editReply(`📋 **Rotation des statuts personnalisés (${statusDoc.customRotation.length}/3)**\n\n${rotationList}\n\n${intervalMsg}\n**Mode actif :** ${activeMode}`);

            } else if (subcommand === 'remove') {
                const index = interaction.options.getInteger('index') - 1;  // Convert to zero-based
                
                const statusDoc = await botStatusCollection.findOne({});
                if (!statusDoc || !statusDoc.customRotation || !statusDoc.customRotation[index]) {
                    return interaction.editReply('❌ Index invalide ou aucune rotation personnalisée trouvée.');
                }
                
                const removed = statusDoc.customRotation.splice(index, 1)[0];
                await botStatusCollection.updateOne({}, { $set: { customRotation: statusDoc.customRotation } });
                
                return interaction.editReply(`✅ Statut supprimé : **${removed.status}** - ${removed.type} **${removed.activity}**`);

            } else if (subcommand === 'interval') {
                const seconds = interaction.options.getInteger('seconds');
                
                await botStatusCollection.updateOne({}, { $set: { interval: seconds } }, { upsert: true });
                
                return interaction.editReply(`⏱️ L’intervalle de rotation des statuts est défini à **${seconds}** secondes.`);

            } else if (subcommand === 'toggle') {
                const useCustom = interaction.options.getBoolean('use_custom');
                
                // Get current document or create new one
                let statusDoc = await botStatusCollection.findOne({}) || { 
                    customRotation: [],
                    interval: 10
                };
                
                if (useCustom && (!statusDoc.customRotation || statusDoc.customRotation.length === 0)) {
                    return interaction.editReply('❌ Aucun statut personnalisé n’a encore été ajouté. Ajoutez-en avec `/setup-status add`.');
                }
                
                await botStatusCollection.updateOne({}, { $set: { useCustom } }, { upsert: true });
                
                const mode = useCustom ? 'custom rotation' : 'default rotation';
                return interaction.editReply(`🔄 Mode de rotation des statuts défini sur **${mode}**.`);

            } else if (subcommand === 'reset') {
                await botStatusCollection.deleteOne({});
                return interaction.editReply('♻️ Réinitialisé aux activités tournantes par défaut. Cela prendra effet au prochain cycle.');
            }
        } else {
            const embed = new EmbedBuilder()
                .setColor('#3498db')
                .setAuthor({ 
                    name: "Alerte !", 
                    iconURL: cmdIcons.dotIcon,
                    url: "https://discord.gg/PxK48bcgfH"
                })
                .setDescription('- Cette commande ne peut être utilisée qu’avec des commandes slash !\n- Veuillez utiliser `/setup-status`')
                .setTimestamp();

            await interaction.reply({ embeds: [embed] });
        }
    }
};