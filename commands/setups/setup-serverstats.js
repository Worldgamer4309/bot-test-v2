const { SlashCommandBuilder, PermissionsBitField, ChannelType, EmbedBuilder } = require('discord.js');
const { serverStatsCollection } = require('../../mongodb');
const checkPermissions = require('../../utils/checkPermissions');
const cmdIcons = require('../../UI/icons/commandicons');


const statTypes = ["membres", "bots", "salons_textuels", "salons_vocaux", "categories", "rôles", "date"];


const defaultNameFormats = {
    membres: "👥┇Membres : {count}",
    bots: "🤖┇Bots : {count}",
    salons_textuels: "💬┇Salons textuels : {count}",
    salons_vocaux: "🔊┇Salons vocaux : {count}",
    categories: "📁┇Catégories : {count}",
    rôles: "🏷️┇Rôles : {count}",
    date: "📅┇Date : {count}"
};

module.exports = {
    data: new SlashCommandBuilder()
        .setName('setup-serverstats')
        .setDescription('Gérer les canaux de statistiques du serveur')
        .setDefaultMemberPermissions(PermissionsBitField.Flags.ManageChannels)
        
        .addSubcommand(sub => 
            sub.setName('setup')
                .setDescription('Configurer les canaux de statistiques du serveur')
                .addStringOption(option =>
                    option.setName('type')
                        .setDescription('Sélectionnez la statistique à suivre')
                        .setRequired(true)
                        .addChoices({ name: 'Toutes les statistiques', value: 'all' }, ...statTypes.map(type => ({ name: type, value: type })))
                )
                .addBooleanOption(option => option.setName('active').setDescription('Activer ou désactiver cette statistique').setRequired(true))
                .addChannelOption(option => option.setName('category').setDescription('Sélectionnez une catégorie').addChannelTypes(ChannelType.GuildCategory).setRequired(false))
                .addStringOption(option => option.setName('name').setDescription('Nom personnalisé (utilisez {count})').setRequired(false))
        )

        .addSubcommand(sub =>
            sub.setName('view')
                .setDescription('Voir la configuration actuelle des statistiques du serveur')
        )

        .addSubcommand(sub =>
            sub.setName('delete')
                .setDescription('Supprimer une statistique spécifique')
                .addIntegerOption(option => 
                    option.setName('index')
                        .setDescription('Index de la statistique à supprimer (depuis `/serverstats view`)')
                        .setRequired(true))
        )

        .addSubcommand(sub =>
            sub.setName('clear')
                .setDescription('Supprimer toutes les configurations de statistiques')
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

            const guild = interaction.guild;
            const guildId = guild.id;
            if (!await checkPermissions(interaction)) return;
            const subcommand = interaction.options.getSubcommand();

            const me = await guild.members.fetchMe();
            if (!me.permissions.has(PermissionsBitField.Flags.ManageChannels)) {
                return interaction.editReply({ content: '❌ J\'ai besoin de la permission `Gérer les salons` !' });
            }

            if (subcommand === "setup") {
                const type = interaction.options.getString('type');
                const active = interaction.options.getBoolean('active');
                const category = interaction.options.getChannel('category');
                const categoryId = category ? category.id : null;
                const customName = interaction.options.getString('name');

                const typesToCreate = type === "all" ? statTypes : [type];
                const createdChannels = [];
                const updatedChannels = [];
                const errors = [];

                // Fetch current stats to get initial values
                const statsData = await fetchStatsData(guild);

                for (const stat of typesToCreate) {
                    try {
                        // Use custom name or default format if not provided
                        const nameFormat = customName || defaultNameFormats[stat] || `{count} ${stat}`;
                    
                        // Get the initial value for this stat type
                        let initialValue = statsData ? (statsData[stat] || '0') : '0';
                    
                        // Look for existing stats channel in DB
                        const existingStat = await serverStatsCollection.findOne({ guildId, type: stat });
                        let existingChannel = existingStat?.channelId ? guild.channels.cache.get(existingStat.channelId) : null;
                        
                        // Try to fetch if not in cache
                        if (existingStat?.channelId && !existingChannel) {
                            try {
                                existingChannel = await guild.channels.fetch(existingStat.channelId).catch(() => null);
                            } catch (err) {
                                console.log(`Channel ${existingStat.channelId} not found`);
                            }
                        }
                    
                        // Create or delete channel based on active state
                        if (!existingChannel && active) {
                            existingChannel = await guild.channels.create({
                                name: nameFormat.replace('{count}', initialValue),
                                type: ChannelType.GuildVoice,
                                parent: categoryId || null,
                                permissionOverwrites: [
                                    { id: guild.roles.everyone.id, deny: ['Connect'] }
                                ]
                            });
                    
                            await existingChannel.setPosition(0).catch(() => {});
                            createdChannels.push(stat);
                        } else if (existingChannel && !active) {
                            // If deactivating, delete the channel if it exists
                            await existingChannel.delete().catch(() => {});
                            existingChannel = null;
                        } else if (existingChannel && active) {
                            // Update existing channel with new name format and category
                            if (categoryId !== existingStat?.categoryId) {
                                await existingChannel.setParent(categoryId || null).catch(() => {});
                            }
                            
                            // Update the channel name with new format and current value
                            if (nameFormat !== existingStat?.customName) {
                                await existingChannel.setName(nameFormat.replace('{count}', initialValue)).catch(() => {});
                            }
                            
                            updatedChannels.push(stat);
                        }
                    
                        // Update database
                        await serverStatsCollection.updateOne(
                            { guildId, type: stat },
                            {
                                $set: {
                                    guildId,
                                    type: stat,
                                    channelId: existingChannel?.id || null,
                                    categoryId,
                                    active,
                                    customName: nameFormat
                                }
                            },
                            { upsert: true }
                        );
                    } catch (err) {
                        console.error(`Error setting up ${stat} stat for guild ${guildId}:`, err);
                        errors.push(stat);
                    }
                }

                // Build response message
                let response = `✅ **${type === "all" ? "Toutes les statistiques" : type}** sont maintenant **${active ? 'activées' : 'désactivées'}**.`;
                
                if (createdChannels.length) {
                    response += `\n📊 Salons créés pour : ${createdChannels.join(', ')}`;
                }
                
                if (updatedChannels.length) {
                    response += `\n🔄 Paramètres mis à jour pour : ${updatedChannels.join(', ')}`;
                }
                
                if (errors.length) {
                    response += `\n❌ Erreurs rencontrées avec : ${errors.join(', ')}`;
                }

                // Trigger an immediate stats update
                triggerStatsUpdate(guild);

                return interaction.editReply({ content: response });

            } else if (subcommand === "view") {
                const stats = await serverStatsCollection.find({ guildId }).toArray();
                
                if (!stats.length) return interaction.editReply({ content: '📊 Aucune statistique de serveur n’est actuellement configurée.' });

                const embed = new EmbedBuilder()
                    .setTitle('📊 Configuration des Statistiques du Serveur')
                    .setColor('#3498db')
                    .setDescription('Paramètres actuels de suivi des statistiques du serveur')
                    .setFooter({ text: `ID du serveur : ${guildId}` })
                    .setTimestamp();

                stats.forEach((stat, i) => {
                    embed.addFields({
                        name: `${i + 1}. ${stat.type}`,
                        value: [
                            `**Salon :** ${stat.channelId ? `<#${stat.channelId}>` : 'Aucun'}`,
                            `**Statut :** ${stat.active ? '✅ Actif' : '❌ Inactif'}`,
                            `**Format :** \`${stat.customName}\``,
                            `**Catégorie :** ${stat.categoryId ? `<#${stat.categoryId}>` : 'Aucune'}`
                        ].join('\n'),
                        inline: false
                    });
                });

                return interaction.editReply({ embeds: [embed] });

            } else if (subcommand === "delete") {
                const index = interaction.options.getInteger('index') - 1;
                const stats = await serverStatsCollection.find({ guildId }).toArray();

                if (index < 0 || index >= stats.length) return interaction.editReply({ content: '❌ Index fourni invalide.' });

                const statToDelete = stats[index];
                await serverStatsCollection.deleteOne({ _id: statToDelete._id });

                if (statToDelete.channelId) {
                    const channel = guild.channels.cache.get(statToDelete.channelId);
                    if (channel) {
                        await channel.delete().catch((err) => {
                            console.error(`Failed to delete channel for stat ${statToDelete.type}:`, err);
                            return interaction.editReply({ 
                                content: `✅ **${statToDelete.type}** supprimé de la base de données, mais échec lors de la suppression du salon <#${statToDelete.channelId}>. Vous devrez peut-être le supprimer manuellement.`
                            });
                        });
                    }
                }

                return interaction.editReply({ content: `✅ Le suivi **${statToDelete.type}** a été supprimé avec succès.` });

            } else if (subcommand === "clear") {
                // Get all active stats
                const stats = await serverStatsCollection.find({ guildId }).toArray();
                
                // Delete all channels
                let deletedCount = 0;
                let failedCount = 0;
                
                for (const stat of stats) {
                    if (stat.channelId) {
                        const channel = guild.channels.cache.get(stat.channelId);
                        if (channel) {
                            try {
                                await channel.delete();
                                deletedCount++;
                            } catch (err) {
                                console.error(`Failed to delete channel for stat ${stat.type}:`, err);
                                failedCount++;
                            }
                        }
                    }
                }
                
                // Delete all database entries
                await serverStatsCollection.deleteMany({ guildId });

                let response = `✅ Toutes les configurations des statistiques du serveur ont été supprimées.`;
                if (deletedCount > 0) {
                    response += `\n🗑️ ${deletedCount} salon(s) de statistiques supprimé(s).`;
                }
                if (failedCount > 0) {
                    response += `\n⚠️ Impossible de supprimer ${failedCount} salon(s). Vous devrez peut-être les supprimer manuellement.`;
                }

                return interaction.editReply({ content: response });
            }
        } else {
            const embed = new EmbedBuilder()
                .setColor('#3498db')
                .setAuthor({ 
                    name: "Alerte !", 
                    iconURL: cmdIcons.dotIcon,
                    url: "https://discord.gg/PxK48bcgfH"
                })
                .setDescription('- Cette commande ne peut être utilisée qu’avec des commandes slash !\n- Veuillez utiliser `/setup-serverstats`')
                .setTimestamp();

            await interaction.reply({ embeds: [embed] });
        }
    }
};

// Helper function to fetch stats data
async function fetchStatsData(guild) {
    try {
        const members = await guild.members.fetch({ force: true });
        const roles = await guild.roles.fetch();
        const channels = await guild.channels.fetch();
        
        const locale = guild.preferredLocale || 'fr-FR';
        
        // Format de la date en français
        const date = new Date();
        const day = date.getDate();

        // Suffixe ordinal en français
        const ordinalFR = (d) => (d === 1 ? 'er' : 'e');

        // Format local en français
        const months = date.toLocaleString(locale, { month: 'long' });       // ex: juillet
        const weekday = date.toLocaleString(locale, { weekday: 'short' });   // ex: jeu.

        // Construction finale : 1er juillet (jeu.)
        const formattedDate = `${day}${ordinalFR(day)} ${months} (${weekday})`;
        
        return {
            membres: members.filter(m => !m.user.bot).size,
            bots: members.filter(m => m.user.bot).size,
            salons_textuels: channels.filter(ch => ch.type === ChannelType.GuildText).size,
            salons_vocaux: channels.filter(ch => ch.type === ChannelType.GuildVoice).size,
            categories: channels.filter(ch => ch.type === ChannelType.GuildCategory).size,
            rôles: roles.size,
            date: formattedDate
        };

    } catch (err) {
        console.error(`Error fetching stats data for guild ${guild.id}:`, err);
        return null;
    }
}

function triggerStatsUpdate(guild) {
  
    const event = new CustomEvent('statsUpdate', { detail: { guildId: guild.id } });
    process.emit('statsUpdate', guild);
}