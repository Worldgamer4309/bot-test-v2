const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { setAccount, getAccount, removeAccount } = require('../../models/gameAccounts');
const cmdIcons = require('../../UI/icons/commandicons');
module.exports = {
    data: new SlashCommandBuilder()
        .setName('steam')
        .setDescription('Gérer votre compte Steam')
        .addSubcommand(sub =>
            sub.setName('add')
                .setDescription('Lier votre identifiant Steam')
                .addStringOption(opt =>
                    opt.setName('id')
                        .setDescription('Votre nom d’utilisateur ou identifiant Steam')
                        .setRequired(true)))
        .addSubcommand(sub =>
            sub.setName('remove')
                .setDescription('Dissocier votre identifiant Steam'))
        .addSubcommand(sub =>
            sub.setName('info')
                .setDescription('Afficher votre identifiant Steam ou celui d’un autre utilisateur')
                .addUserOption(opt =>
                    opt.setName('user')
                        .setDescription('Utilisateur à vérifier')
                        .setRequired(false))),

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
        const sub = interaction.options.getSubcommand();
        const targetUser = interaction.options.getUser('user') || interaction.user;

        if (sub === 'add') {
            const steamID = interaction.options.getString('id');
            await setAccount(interaction.user.id, 'steam', steamID);
            return interaction.reply({ content: `✅ Identifiant Steam défini sur **${steamID}**.`, ephemeral: true });
        }

        if (sub === 'remove') {
            await removeAccount(interaction.user.id, 'steam');
            return interaction.reply({ content: `🗑️ Votre identifiant Steam a été supprimé.`, ephemeral: true });
        }

        if (sub === 'info') {
            const steamID = await getAccount(targetUser.id, 'steam');
            const embed = new EmbedBuilder()
                .setColor('#171a21')
                .setTitle('🛠 Informations Steam')
                .setDescription(steamID ? `Identifiant Steam de **${targetUser.username}** : \`${steamID}\`` : `${targetUser.username} n’a pas encore défini son identifiant Steam.`)
                .setTimestamp();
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
            .setDescription('- Cette commande ne peut être utilisée qu\'avec les commandes slash !\n- Veuillez utiliser `/steam-info`')
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });
    }
    }
};
