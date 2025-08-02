const { likeuserconfig } = require('../../mongodb');

// List of user IDs who can manage like limits (Add user IDs here)
const allowedUsers = ['836647674030981120']; // Replace with actual user IDs

module.exports = {
    name: 'managelike',
    description: 'Définit la limite de likes d’un utilisateur par période de 24 heures (réservé aux utilisateurs autorisés)',
    execute: async (message, args) => {
        // Check if the user is in the allowed list
        if (!allowedUsers.includes(message.author.id)) {
            return message.reply('❌ Vous n’êtes pas autorisé à utiliser cette commande.');
        }

        // Vérifie si la commande est exécutée dans un serveur
        if (!message.guild) {
            return message.reply('❌ Cette commande n’est disponible que sur un serveur.');
        }

        if (args.length < 2) {
            return message.reply('❌ Utilisation : `!managelike <userId> <limite>`\nExemple : `!managelike 123456789012345678 2`');
        }

        const [userId, limit] = args;
        const likeLimit = parseInt(limit);

        if (isNaN(likeLimit) || likeLimit < 2 || likeLimit > 50) {
            return message.reply('❌ Limite invalide. Veuillez définir une limite entre 2 et 30.');
        }

        await likeuserconfig.updateOne(
            { userId },
            { $set: { limit: likeLimit } },
            { upsert: true }
        );

        return message.reply(`✅ La limite de likes pour l’utilisateur <@${userId}> a été définie à **${likeLimit}** par période de 24 heures.`);
    },
};
