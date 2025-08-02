const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const DisabledCommand = require('../../models/commands/DisabledCommands');
const cmdIcons = require('../../UI/icons/commandicons');
const checkPermissions = require('../../utils/checkPermissions');
const config = require('../../config.json');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('manage-commands')
        .setDescription('Activer, désactiver ou voir l’état des commandes')
        .addSubcommand(sub =>
            sub.setName('toggle')
                .setDescription('Activer ou désactiver une commande')
                .addStringOption(opt =>
                    opt.setName('command')
                        .setDescription('Nom de la commande')
                        .setRequired(true))
                .addStringOption(opt =>
                    opt.setName('subcommand')
                        .setDescription('Nom de la sous-commande (optionnel)')
                        .setRequired(false))
        )
        .addSubcommand(sub =>
            sub.setName('view')
                .setDescription('Voir les commandes désactivées sur ce serveur')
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
            if (!await checkPermissions(interaction)) return;

        const subcommand = interaction.options.getSubcommand();

        if (subcommand === 'toggle') {
            const commandName = interaction.options.getString('command');
            const subcommandName = interaction.options.getString('subcommand');
            const guildId = interaction.guild.id;

            const existing = await DisabledCommand.findOne({ guildId, commandName, subcommandName });
            if (existing) {
                await existing.deleteOne();
                return interaction.reply({ content: `✅ La commande \`${commandName}${subcommandName ? ` ${subcommandName}` : ''}\` a été **activée**.`, ephemeral: true });
            } else {
                await DisabledCommand.create({ guildId, commandName, subcommandName });
                return interaction.reply({ content: `🚫 La commande \`${commandName}${subcommandName ? ` ${subcommandName}` : ''}\` a été **désactivée**.`, ephemeral: true });
            }
        }
        if (subcommand === 'view') {
            const disabled = await DisabledCommand.find({ guildId: interaction.guild.id });
        
            const formatted = disabled.map(cmd =>
                `• \`/${cmd.commandName}${cmd.subcommandName ? ` ${cmd.subcommandName}` : ''}\``
            );
        
            const embed = new EmbedBuilder()
                .setColor('#ff9900')
                .setTitle('📋 Configuration des commandes')
                .setTimestamp();
        
            // 🔹 Disabled commands
            if (formatted.length === 0) {
                embed.addFields({ name: '🚫 Commandes désactivées', value: '✅ Aucune commande n’est désactivée sur ce serveur.' });
            } else {
                const chunks = [];
                let chunk = '';
                for (const line of formatted) {
                    if (chunk.length + line.length + 1 > 1024) {
                        chunks.push(chunk);
                        chunk = '';
                    }
                    chunk += `${line}\n`;
                }
                if (chunk) chunks.push(chunk);
                chunks.forEach((chunk, i) => {
                    embed.addFields({ name: `🚫 Désactivées (Page ${i + 1})`, value: chunk });
                });
            }
        
            // 🔹 Excess Commands (prefix folders)
            const excessKeys = Object.keys(config.excessCommands || {});
            const loadedExcess = excessKeys.filter(k => config.excessCommands[k]);
            const unloadedExcess = excessKeys.filter(k => !config.excessCommands[k]);
        
            embed.addFields({
                name: '📁 Dossiers de Commandes Supplémentaires',
                value: `✅ Chargés : ${loadedExcess.join(', ') || 'Aucun'}\n❌ Non chargés : ${unloadedExcess.join(', ') || 'Aucun'}`
            });
        
            // 🔹 Categories (slash command command.category)
            const categoryKeys = Object.keys(config.categories || {});
            const loadedCats = categoryKeys.filter(k => config.categories[k]);
            const unloadedCats = categoryKeys.filter(k => !config.categories[k]);
        
            embed.addFields({
                name: '📂 Catégories de Commandes Slash',
                value: `✅ Chargées : ${loadedCats.join(', ') || 'Aucune'}\n❌ Non chargées : ${unloadedCats.join(', ') || 'Aucune'}`
            });
        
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
            .setDescription('- Cette commande ne peut être utilisée que via les commandes slash !\n- Veuillez utiliser `/setup-`')
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });
    }
    }
};
