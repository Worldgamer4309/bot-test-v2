const client = require('./main');
require('./bot');
require('./laww');

const loadEventHandlers = () => {
    const colors = require('./UI/colors/colors');

   
    const logSystem = (system, status = '✅') => {
        const timestamp = new Date().toLocaleTimeString();
        console.log(
            `${colors.gray}[${timestamp}]${colors.reset}`,
            `${colors.cyan}[${system.padEnd(15)}]${colors.reset}`,
            `${colors.green}${status}${colors.reset}`
        );
    };

   
    console.clear();
    
  
    const currentDate = new Date().toISOString().replace('T', ' ').slice(0, 19);

   
    console.log('\n' + '═'.repeat(60));
    console.log(`${colors.yellow}${colors.bright}             🤖 INITIALISATION DES SYSTÈMES DU BOT 🤖${colors.reset}`);
    console.log('═'.repeat(60) + '\n');

   
    console.log(`\n${colors.magenta}${colors.bright}📡 SYSTÈMES PRINCIPAUX${colors.reset}`);
    console.log('─'.repeat(40));


  
    const ticketHandler = require('./events/ticketHandler');
    ticketHandler(client);
    logSystem('TICKET');

    const modmailHandler = require('./events/modmailHandler');
    modmailHandler(client);
    logSystem('MODMAIL');

    const voiceChannelHandler = require('./events/voiceChannelHandler');
    voiceChannelHandler(client);
    logSystem('VOICE');

    console.log(`\n${colors.magenta}${colors.bright}🎮 SYSTÈMES D’ENGAGEMENT${colors.reset}`);
    console.log('─'.repeat(40));

   
    const giveawayHandler = require('./events/giveaway');
    giveawayHandler(client);
    logSystem('GIVEAWAY');

 
    const autoroleHandler = require('./events/autorole');
    autoroleHandler(client);
    logSystem('AUTOROLE');

    const reactionRoleHandler = require('./events/reactionroles');
    reactionRoleHandler(client);
    logSystem('REACTION ROLES');

    console.log(`\n${colors.magenta}${colors.bright}😀 SYSTÈMES EMOJI & AFK${colors.reset}`);
    console.log('─'.repeat(40));

   
    const nqnHandler = require('./events/nqn');
    nqnHandler(client);
    logSystem('NQN');
    
    
    const afkHandler = require('./events/afkHandler');
    afkHandler(client);
    logSystem('AFK');

    const serverStatsUpdater = require('./logHandlers/serverStatsUpdater');
    serverStatsUpdater(client);
    logSystem('SERVER STATS');

    console.log(`\n${colors.magenta}${colors.bright}🔔 SYSTÈMES DE NOTIFICATIONS${colors.reset}`);
    console.log('─'.repeat(40));

 
    const startYouTubeNotifications = require('./events/youTubeHandler');
    const startTwitchNotifications = require('./events/twitchHandler');
    const startTikTokNotifications = require('./events/tiktokHandler');
    const startInstagramNotifications = require('./events/instagramHandler');

    startYouTubeNotifications(client);
    logSystem('YOUTUBE');
    
    startTwitchNotifications(client);
    logSystem('TWITCH');
    
    startTikTokNotifications(client);
    logSystem('TIKTOK');
    
    startInstagramNotifications(client);
    logSystem('INSTAGRAM');

  
    console.log(`\n${colors.magenta}${colors.bright}🎵 SYSTÈME MUSICAL${colors.reset}`);
    console.log('─'.repeat(40));
    require('./events/music')(client);
    logSystem('LAVALINK MUSIC');

    require('./laww');
    console.log(`\n${colors.magenta}${colors.bright}🎵 SYSTÈME DISTUBE${colors.reset}`);
    require('./handlers/distube')(client);
   
    console.log('\n' + '═'.repeat(60));
    console.log(`${colors.green}${colors.bright}             ✨ TOUS LES SYSTÈMES SONT INITIALISÉS ✨${colors.reset}`);
    console.log('═'.repeat(60) + '\n');

 
    console.log(`${colors.green}${colors.bright}Statut : ${colors.reset}${colors.green}Tous les systèmes sont opérationnels${colors.reset}`);
    console.log(`${colors.gray}Dernière vérification : ${colors.reset}${colors.cyan}${new Date().toLocaleTimeString()}${colors.reset}\n`);
};

loadEventHandlers();