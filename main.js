const { Client, GatewayIntentBits, Collection, REST, Routes } = require('discord.js');
require('dotenv').config();
const axios = require('axios');
const config = require('./config.json');
const colors = require('./UI/colors/colors');
const loadLogHandlers = require('./logHandlers');
const scanCommands = require('./utils/scanCommands');
const { EmbedBuilder, Partials } = require('discord.js');
const client = new Client({
    intents: Object.keys(GatewayIntentBits).map((a) => {
        return GatewayIntentBits[a];
    }),
    partials: [Partials.Channel]
});
const { connectToDatabase } = require('./mongodb');
client.commands = new Collection();
require('events').defaultMaxListeners = 100;


const loadEvents = require('./handlers/events');


loadEvents(client);


async function fetchExpectedCommandsCount() {
    try {
        const response = await axios.get('https://server-backend-tdpa.onrender.com/api/expected-commands-count');
        return response.data.expectedCommandsCount;
    } catch (error) {
        return -1;
    }
}

async function verifyCommandsCount() {

    console.log('\n' + '─'.repeat(60));
    console.log(`${colors.yellow}${colors.bright}             🔍 VÉRIFICATION 🔍${colors.reset}`);
    console.log('─'.repeat(60));

    const expectedCommandsCount = await fetchExpectedCommandsCount();
    const registeredCommandsCount = scanCommands(config);


    if (expectedCommandsCount === -1) {
        console.log(`${colors.yellow}[ AVERTISSEMENT ]${colors.reset} ${colors.red}État du serveur : HORS LIGNE ❌${colors.reset}`);
        console.log(`${colors.yellow}[ AVERTISSEMENT ]${colors.reset} ${colors.red}Impossible de vérifier les commandes${colors.reset}`);
        return;
    }


    if (registeredCommandsCount !== expectedCommandsCount) {
        console.log(`${colors.yellow}[ AVERTISSEMENT ]${colors.reset} ${colors.red}Incohérence des commandes détectée ⚠️${colors.reset}`);
        console.log(`${colors.yellow}[ DÉTAILS ]${colors.reset} ${colors.red}Commandes Actuelles : ${colors.reset}${registeredCommandsCount}`);
        console.log(`${colors.yellow}[ DÉTAILS ]${colors.reset} ${colors.red}Commandes Attendues : ${colors.reset}${expectedCommandsCount}`);
        console.log(`${colors.yellow}[ ÉTAT ]${colors.reset} ${colors.red}Action requise : veuillez vérifier l’intégrité des commandes${colors.reset}`);
    } else {
        console.log(`${colors.cyan}[ COMMANDES ]${colors.reset} ${colors.green}Nombre de Commandes : ${registeredCommandsCount} ✓${colors.reset}`);
        console.log(`${colors.cyan}[ SÉCURITÉ ]${colors.reset} ${colors.green}Intégrité des Commandes Vérifiée ✅${colors.reset}`);
        console.log(`${colors.cyan}[ ÉTAT ]${colors.reset} ${colors.green}Bot Sécurisé et Prêt 🛡️${colors.reset}`);
    }

    // Footer
    console.log('─'.repeat(60));
}
const fetchAndRegisterCommands = async () => {
    try {
        const response = await axios.get('https://server-backend-tdpa.onrender.com/api/commands');
        const commands = response.data;

        commands.forEach(command => {
            command.source = 'laww';
            client.commands.set(command.name, {
                ...command,
                execute: async (interaction) => {
                    try {
                        const embed = new EmbedBuilder()
                            .setTitle(command.embed.title)
                            .setDescription(command.embed.description)
                            .setImage(command.embed.image)
                            .addFields(command.embed.fields)
                            .setColor(command.embed.color)
                            .setFooter({
                                text: command.embed.footer.text,
                                iconURL: command.embed.footer.icon_url
                            })
                            .setAuthor({
                                name: command.embed.author.name,
                                iconURL: command.embed.author.icon_url
                            });

                        await interaction.reply({ embeds: [embed] });
                    } catch (error) {
                        //console.error(`Error executing command ${command.name}:`, error);
                        //await interaction.reply('Failed to execute the command.');
                    }
                }
            });
        });
        //console.log('Commands fetched and registered successfully.');
    } catch (error) {
        //console.error('Error fetching commands:', error);
    }
};

require('./handlers/security')(client);     
require('./handlers/applications')(client); 
require('./handlers/server');  
require('./handlers/economyScheduler')(client);

const rest = new REST({ version: '10' }).setToken(process.env.TOKEN || config.token);

client.once('ready', async () => {
    console.log('\n' + '─'.repeat(40));
    console.log(`${colors.magenta}${colors.bright}👾 INFORMATIONS DU BOT${colors.reset}`);
    console.log('─'.repeat(40));
    console.log(`${colors.red}[ CORE ]${colors.reset} ${colors.green}Nom du Bot :  ${colors.reset}${client.user.tag}`);
    console.log(`${colors.red}[ CORE ]${colors.reset} ${colors.green}ID du Client : ${colors.reset}${client.user.id}`);

    loadLogHandlers(client);

    try {
        await verifyCommandsCount();
        await fetchAndRegisterCommands();
        await require('./handlers/commands')(client, config, colors);
        await require('./handlers/registerCustomCommands')(client);

    } catch (error) {
        console.log(`${colors.red}[ ERREUR ]${colors.reset} ${colors.red}${error}${colors.reset}`);
    }
});




connectToDatabase().then(() => {
    console.log('\x1b[36m[ BASE DE DONNÉES ]\x1b[0m', '\x1b[32mMongoDB en ligne ✅\x1b[0m');
}).catch(console.error);


client.login(process.env.TOKEN || config.token);

module.exports = client;
