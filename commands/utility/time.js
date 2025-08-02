const { SlashCommandBuilder } = require('@discordjs/builders');
const { setTimeout } = require('timers/promises');
const cmdIcons = require('../../UI/icons/commandicons');
module.exports = {
    data: new SlashCommandBuilder()
        .setName('time')
        .setDescription('Gérer les minuteries et rappels.')
        .addSubcommand(subcommand =>
            subcommand
                .setName('timer')
                .setDescription('Définir une minuterie de compte à rebours.')
                .addIntegerOption(option =>
                    option.setName('minutes')
                        .setDescription('Durée de la minuterie en minutes.')
                        .setRequired(true)))
        .addSubcommand(subcommand =>
            subcommand
                .setName('remind')
                .setDescription('Créer un rappel pour une tâche.')
                .addIntegerOption(option =>
                    option.setName('minutes')
                        .setDescription('Temps avant le rappel en minutes.')
                        .setRequired(true))
                .addStringOption(option =>
                    option.setName('task')
                        .setDescription('Tâche à vous rappeler.')
                        .setRequired(true))),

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
        const subcommand = interaction.options.getSubcommand();

        if (subcommand === 'timer') {
            // Handle Timer
            const minutes = interaction.options.getInteger('minutes');
            const duration = minutes * 60000;

            await interaction.reply(`⏳ Minuterie réglée pour **${minutes} minute(s)**.`);

            await setTimeout(duration);

            await interaction.followUp(`⏰ **Temps écoulé !** ${interaction.user}, votre minuterie de **${minutes} minute(s)** est terminée.`);
        
        } else if (subcommand === 'remind') {
            // Handle Reminder
            const minutes = interaction.options.getInteger('minutes');
            const task = interaction.options.getString('task');
            const duration = minutes * 60000;

            await interaction.reply(`✅ Rappel créé : **"${task}"** dans **${minutes} minute(s)**.`);

            await setTimeout(duration);

            await interaction.followUp(`🔔 **Rappel :** ${interaction.user}, c’est le moment pour **"${task}"** !`);
        }
    } else {
        const embed = new EmbedBuilder()
        .setColor('#3498db')
        .setAuthor({ 
            name: "Alerte !", 
            iconURL: cmdIcons.dotIcon ,
            url: "https://discord.gg/PxK48bcgfH"
        })
        .setDescription('- Cette commande ne peut être utilisée qu’avec une commande slash !\n- Utilisez `/time`')
        .setTimestamp();
    
        await interaction.reply({ embeds: [embed] });
    
        } 
    },
};