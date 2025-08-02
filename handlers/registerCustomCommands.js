const { SlashCommandBuilder, REST, Routes } = require('discord.js');
const { customCommandsCollection } = require('../mongodb');
const config = require('../config.json');

module.exports = async function registerCustomCommands(client) {
    const customCommands = await customCommandsCollection.find({}).toArray();

    if (customCommands.length === 0) {
        console.log('[ CUSTOM ] Aucune commande personnalisée trouvée.');
        return;
    }

    const commands = customCommands.map(cmd =>
        new SlashCommandBuilder()
            .setName(cmd.commandName)
            .setDescription('Commande personnalisée')
            .toJSON()
    );

    const rest = new REST({ version: '10' }).setToken(process.env.TOKEN || config.token);

    try {
        await rest.put(
            Routes.applicationGuildCommands(client.user.id, config.guildId),
            { body: commands }
        );
        console.log(`[ CUSTOM ] ${commands.length} commandes personnalisées enregistrées auprès de Discord ✅`);
    } catch (error) {
        console.error('[ CUSTOM ] Erreur lors de l’enregistrement des commandes personnalisées ❌', error);
    }
};
