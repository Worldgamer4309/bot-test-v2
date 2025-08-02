// utils/checkPermissions.js
const { serverConfigCollection } = require('../mongodb'); 
const { EmbedBuilder } = require('discord.js');
const cmdIcons = require('../UI/icons/commandicons');

module.exports = async function checkPermissions(interaction) {
    const guild = interaction.guild;
    const serverId = guild.id;
    
    const configMangerData = await serverConfigCollection.findOne({ serverId });
    const botManagers = configMangerData?.botManagers || [];

    const isOwner = interaction.user.id === guild.ownerId;
    const isBotManager = botManagers.includes(interaction.user.id);

    if (!isOwner && !isBotManager) {
        const embed = new EmbedBuilder()
            .setColor(0xFF0000)
            .setAuthor({
                name: 'Permission refusée',
                iconURL: cmdIcons.rippleIcon,
                url: "https://discord.gg/PxK48bcgfH"
            })
            .setDescription(
                '- 🚫 Seul le **propriétaire du serveur** ou les **managers du bot** peuvent utiliser cette commande.\n' +
                '- Si vous pensez qu’il s’agit d’une erreur, veuillez contacter le propriétaire du serveur ou un manager du bot.\n' +
                '- Si vous êtes le propriétaire, veuillez ajouter votre ID utilisateur via **/setup-serverconfig**.'
            );

        await interaction.reply({
            embeds: [embed],
            flags : 64
        });

        setTimeout(() => {
            interaction.deleteReply().catch(() => {});
        }, 5000);

        return false;
    }

    return true;
};
