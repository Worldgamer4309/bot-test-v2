const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const lang = require('../../events/loadLanguage');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('show-emojis')
        .setDescription(lang.showemojisDescription)
        .addStringOption(option => 
            option.setName('filter')
                .setDescription('Filtrer les émojis par nom')
                .setRequired(false))
        .addStringOption(option => 
            option.setName('type')
                .setDescription('Type d’émojis à afficher')
                .setRequired(false)
                .addChoices(
                    { name: 'Animés uniquement', value: 'animated' },
                    { name: 'Statiques uniquement', value: 'static' },
                    { name: 'Tous', value: 'all' }
                ))
        .addIntegerOption(option => 
            option.setName('page')
                .setDescription('Numéro de la page à afficher')
                .setRequired(false)
                .setMinValue(1)),
    
        // ✅ PROPRIÉTÉ AJOUTÉE
        // Mettez ceci à 'true' si la commande ou l'une de ses sous-commandes
        // ne doit fonctionner que sur un serveur.
        // Pour /bot, 'false' est correct car tout peut fonctionner en MP.
        guildOnly: true,

        // ✅ PROPRIÉTÉ AJOUTÉE
        // Votre handler 'interactionCreate' utilise les catégories, il est donc bon de la définir.
        category: 'bot',
         
    async execute(interaction) {
        try {
            // Get options from command
            const filter = interaction.options.getString('filter')?.toLowerCase();
            const type = interaction.options.getString('type') || 'animated'; // Default to animated only
            const requestedPage = interaction.options.getInteger('page') || 1;
            
            // Get all emojis from client cache
            let allEmojis = interaction.client.emojis.cache.map(emoji => ({
                id: emoji.id,
                name: emoji.name,
                animated: emoji.animated,
                url: emoji.url,
                emoji: `<${emoji.animated ? 'a' : ''}:${emoji.name}:${emoji.id}>`
            }));

            // First filter by type (animated/static/all)
            if (type === 'animated') {
                allEmojis = allEmojis.filter(emoji => emoji.animated);
            } else if (type === 'static') {
                allEmojis = allEmojis.filter(emoji => !emoji.animated);
            }
            // 'all' shows everything, so no filter needed

            // Then apply name filter if provided
            if (filter) {
                allEmojis = allEmojis.filter(emoji => 
                    emoji.name.toLowerCase().includes(filter)
                );
            }

            // Check if we have any emojis matching our criteria
            if (allEmojis.length === 0) {
                const typeMessage = type === 'animated' ? 'animés' : 
                                   type === 'static' ? 'statiques' : '';
                                   
                return interaction.reply({ 
                    content: filter 
                        ? `❌ Aucun émoji ${typeMessage} correspondant à **${filtre}** n’a été trouvé.`
                        : `❌ Aucun émoji ${typeMessage} n’a été trouvé.`,
                    ephemeral: true 
                });
            }

            // Sort emojis alphabetically by name
            allEmojis.sort((a, b) => a.name.localeCompare(b.name));

            // Settings for pagination
            const pageSize = 24; // Show 24 emojis per page
            const totalPages = Math.ceil(allEmojis.length / pageSize);
            
            // Ensure requested page is within bounds
            const page = Math.min(Math.max(1, requestedPage), totalPages) - 1;
            
            const start = page * pageSize;
            const end = Math.min(start + pageSize, allEmojis.length);
            const displayEmojis = allEmojis.slice(start, end);

            // Create embed
            const embed = new EmbedBuilder()
                .setTitle(`Émojis Discord (${type === 'animated' ? 'Animés' : type === 'static' ? 'Statiques' : 'Tous'})`)
                .setColor('#00B0F4')
                .setFooter({ 
                    text: `Page ${page + 1}/${totalPages} • Affichage de ${emojisÀAfficher.length} sur ${tousLesEmojis.length} émojis`
                })
                .setTimestamp();

            // Create description with rows of emojis
            // We'll create multiple fields to stay under the 1024 character limit
            const emojisPerField = 8; // 8 emojis per field should be safe
            
            for (let i = 0; i < displayEmojis.length; i += emojisPerField) {
                const fieldEmojis = displayEmojis.slice(i, i + emojisPerField);
                const fieldContent = fieldEmojis
                    .map(emoji => `${emoji.emoji} [\`${emoji.name}\`](${emoji.url})`)
                    .join(' ');
                
                embed.addFields({
                    name: i === 0 ? 'Émojis' : '\u200B', // First field gets a header, others get an invisible character
                    value: fieldContent,
                    inline: false
                });
            }

            // Add navigation instructions
            embed.addFields({
                name: 'Navigation',
                value: `• Utilisez \`/afficher-emojis page:[numéro]\` pour changer de page\n` +
                       `• Utilisez \`/afficher-emojis type:[animés|statiques|tous]\` pour filtrer\n` +
                       `• Utilisez \`/afficher-emojis filtre:[texte]\` pour rechercher par nom`,
                inline: false
            });

            // Send the embed
            await interaction.reply({ embeds: [embed] });

        } catch (error) {
            console.error('Error executing showemojis command:', error);
            if (!interaction.replied && !interaction.deferred) {
                await interaction.reply({ 
                    content: lang.errorExecutingCommand, 
                    ephemeral: true 
                }).catch(() => {});
            }
        }
    }
};