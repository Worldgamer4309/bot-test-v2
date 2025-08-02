// commands/game/riot.js

const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { setAccount, getAccount, removeAccount } = require('../../models/gameAccounts');
const cmdIcons = require('../../UI/icons/commandicons');
module.exports = {
    data: new SlashCommandBuilder()
        .setName('riot')
        .setDescription('Gérez votre compte Riot Games (Valorant, LoL, etc.)')
        .addSubcommand(sub =>
            sub.setName('add')
                .setDescription('Lier votre Riot ID (ex. : Joueur#1234)')
                .addStringOption(opt =>
                    opt.setName('id')
                        .setDescription('Votre Riot ID')
                        .setRequired(true)))
        .addSubcommand(sub =>
            sub.setName('remove')
                .setDescription('Délier votre Riot ID'))
        .addSubcommand(sub =>
            sub.setName('info')
                .setDescription('Afficher votre Riot ID ou celui d’un autre utilisateur')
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
            const riotID = interaction.options.getString('id');
            await setAccount(interaction.user.id, 'riot', riotID);
            return interaction.reply({ content: `✅ Riot ID défini sur **${riotID}**.`, ephemeral: true });
        }

        if (sub === 'remove') {
            await removeAccount(interaction.user.id, 'riot');
            return interaction.reply({ content: `🗑️ Votre Riot ID a été supprimé.`, ephemeral: true });
        }

        if (sub === 'info') {
            const riotID = await getAccount(targetUser.id, 'riot');
            const embed = new EmbedBuilder()
                .setColor('#e53935')
                .setTitle('🎮 Informations Riot Games')
                .setDescription(riotID ? `Riot ID de **${targetUser.username}** : \`${riotID}\`` : `${targetUser.username} n’a pas encore défini de Riot ID.`)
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
            .setDescription('- Cette commande ne peut être utilisée que via les commandes slash !\n- Veuillez utiliser `/riot-info`')
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });
    }
    }
};
