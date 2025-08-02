const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const cmdIcons = require('../../UI/icons/commandicons');
module.exports = {
    data: new SlashCommandBuilder()
        .setName('worldclock')
        .setDescription('🌍 Affiche l’heure mondiale par continent avec pagination.'),

        // ✅ PROPRIÉTÉ AJOUTÉE
        // Mettez ceci à 'true' si la commande ou l'une de ses sous-commandes
        // ne doit fonctionner que sur un serveur.
        // Pour /bot, 'false' est correct car tout peut fonctionner en MP.
        guildOnly: false,

        // ✅ PROPRIÉTÉ AJOUTÉE
        // Votre handler 'interactionCreate' utilise les catégories, il est donc bon de la définir.
        category: 'bot',

    async execute(interaction) {
        if (interaction.isCommand && interaction.isCommand()) {
        await interaction.deferReply();

        const timeZones = {
            "🌍 **Europe**": [
                { name: "Londres, Royaume-Uni 🇬🇧", tz: "Europe/London", offset: "GMT+0 / GMT+1" },
                { name: "Berlin, Allemagne 🇩🇪", tz: "Europe/Berlin", offset: "GMT+1 / GMT+2" },
                { name: "Paris, France 🇫🇷", tz: "Europe/Paris", offset: "GMT+1 / GMT+2" },
                { name: "Madrid, Espagne 🇪🇸", tz: "Europe/Madrid", offset: "GMT+1 / GMT+2" },
                { name: "Moscou, Russie 🇷🇺", tz: "Europe/Moscow", offset: "GMT+3" },
                { name: "Rome, Italie 🇮🇹", tz: "Europe/Rome", offset: "GMT+1 / GMT+2" }
            ],
            "🌎 **Amériques**": [
                { name: "New York, États-Unis 🇺🇸", tz: "America/New_York", offset: "GMT-5" },
                { name: "Los Angeles, États-Unis 🇺🇸", tz: "America/Los_Angeles", offset: "GMT-8" },
                { name: "Mexico, Mexique 🇲🇽", tz: "America/Mexico_City", offset: "GMT-6" },
                { name: "São Paulo, Brésil 🇧🇷", tz: "America/Sao_Paulo", offset: "GMT-3" },
                { name: "Toronto, Canada 🇨🇦", tz: "America/Toronto", offset: "GMT-5" },
                { name: "Buenos Aires, Argentine 🇦🇷", tz: "America/Argentina/Buenos_Aires", offset: "GMT-3" }
            ],
            "🌏 **Asie**": [
                { name: "Pékin, Chine 🇨🇳", tz: "Asia/Shanghai", offset: "GMT+8" },
                { name: "Tokyo, Japon 🇯🇵", tz: "Asia/Tokyo", offset: "GMT+9" },
                { name: "Séoul, Corée du Sud 🇰🇷", tz: "Asia/Seoul", offset: "GMT+9" },
                { name: "Mumbai, Inde 🇮🇳", tz: "Asia/Kolkata", offset: "GMT+5:30" },
                { name: "Jakarta, Indonésie 🇮🇩", tz: "Asia/Jakarta", offset: "GMT+7" },
                { name: "Bangkok, Thaïlande 🇹🇭", tz: "Asia/Bangkok", offset: "GMT+7" }
            ],
            "🌍 **Océanie & Pacifique**": [
                { name: "Sydney, Australie 🇦🇺", tz: "Australia/Sydney", offset: "GMT+11" },
                { name: "Melbourne, Australie 🇦🇺", tz: "Australia/Melbourne", offset: "GMT+11" },
                { name: "Perth, Australie 🇦🇺", tz: "Australia/Perth", offset: "GMT+8" },
                { name: "Auckland, Nouvelle-Zélande 🇳🇿", tz: "Pacific/Auckland", offset: "GMT+13" },
                { name: "Fidji 🇫🇯", tz: "Pacific/Fiji", offset: "GMT+12" },
                { name: "Honolulu, Hawaï 🇺🇸", tz: "Pacific/Honolulu", offset: "GMT-10" }
            ],
            "🌍 **Moyen-Orient & Afrique**": [
                { name: "Dubaï, Émirats 🇦🇪", tz: "Asia/Dubai", offset: "GMT+4" },
                { name: "Riyad, Arabie Saoudite 🇸🇦", tz: "Asia/Riyadh", offset: "GMT+3" },
                { name: "Istanbul, Turquie 🇹🇷", tz: "Europe/Istanbul", offset: "GMT+3" },
                { name: "Le Cap, Afrique du Sud 🇿🇦", tz: "Africa/Johannesburg", offset: "GMT+2" },
                { name: "Le Caire, Égypte 🇪🇬", tz: "Africa/Cairo", offset: "GMT+2" },
                { name: "Nairobi, Kenya 🇰🇪", tz: "Africa/Nairobi", offset: "GMT+3" }
            ]
        };

        const getCurrentTimes = (region) => {
            return region.map(place => `🕰️ **${place.name}**\n🕒 ${new Date().toLocaleString("fr-FR", { timeZone: place.tz })} (${place.offset})`).join("\n\n");
        };

        const regions = Object.keys(timeZones);
        let currentPage = 0;

        const generateEmbed = (page) => {
            const region = regions[page];
            return new EmbedBuilder()
                .setTitle(`🌍 Horloge mondiale - ${region}`)
                .setColor('#3498db')
                .setDescription(getCurrentTimes(timeZones[region]))
                .setFooter({ text: `Page ${page + 1} sur ${regions.length}` })
                .setTimestamp();
        };

        const row = new ActionRowBuilder().addComponents(
            new ButtonBuilder().setCustomId('prev').setLabel('⏪ Précédent').setStyle(ButtonStyle.Primary).setDisabled(true),
            new ButtonBuilder().setCustomId('next').setLabel('⏩ Suivant').setStyle(ButtonStyle.Primary),
            new ButtonBuilder().setCustomId('refresh').setLabel('🔄 Actualiser').setStyle(ButtonStyle.Success)
        );

        const message = await interaction.editReply({ embeds: [generateEmbed(currentPage)], components: [row] });

        const collector = message.createMessageComponentCollector({ time: 60000 });

        collector.on('collect', async (i) => {
            if (i.user.id !== interaction.user.id) {
                return i.reply({ content: "❌ Vous ne pouvez pas interagir avec ce bouton !", ephemeral: true });
            }

            if (i.customId === 'next') {
                currentPage++;
            } else if (i.customId === 'prev') {
                currentPage--;
            } else if (i.customId === 'refresh') {
                return i.update({ embeds: [generateEmbed(currentPage)] });
            }

            row.components[0].setDisabled(currentPage === 0);
            row.components[1].setDisabled(currentPage === regions.length - 1);

            await i.update({ embeds: [generateEmbed(currentPage)], components: [row] });
        });

        collector.on('end', async () => {
            try {
                row.components.forEach(button => button.setDisabled(true));
                await message.edit({ components: [row] });
            } catch (err) {
                console.error('Error disabling buttons:', err);
            }
        });
        
    } else {
        const embed = new EmbedBuilder()
            .setColor('#3498db')
            .setAuthor({ 
                name: "Alerte !", 
                iconURL: cmdIcons.dotIcon,
                url: "https://discord.gg/PxK48bcgfH"
            })
            .setDescription('- Cette commande ne peut être utilisée que via les commandes slash !\n- Veuillez utiliser `/worldclock`')
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });
    }
    }
    
};