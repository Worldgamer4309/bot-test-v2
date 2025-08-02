const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { gifs } = require('mediacord');
const cmdIcons = require('../../UI/icons/commandicons');

const gestures = {
    bleh: { func: gifs.sfw.bleh, requiresTarget: false },
    cheers: { func: gifs.sfw.cheers, requiresTarget: false },
    clap: { func: gifs.sfw.clap, requiresTarget: false },
    dance: { func: gifs.sfw.dance, requiresTarget: false },
    disappear: { func: gifs.sfw.disappear, requiresTarget: false },
    dodge: { func: gifs.sfw.dodge, requiresTarget: false },
    facedesk: { func: gifs.sfw.facedesk, requiresTarget: false },
    facepalm: { func: gifs.sfw.facepalm, requiresTarget: false },
    headbang: { func: gifs.sfw.headbang, requiresTarget: false },
    hide: { func: gifs.sfw.hide, requiresTarget: false },
    money: { func: gifs.sfw.money, requiresTarget: false },
    nom: { func: gifs.sfw.nom, requiresTarget: false },
    peek: { func: gifs.sfw.peek, requiresTarget: false },
    purr: { func: gifs.sfw.purr, requiresTarget: false },
    roll: { func: gifs.sfw.roll, requiresTarget: false },
    run: { func: gifs.sfw.run, requiresTarget: false },
    salute: { func: gifs.sfw.salute, requiresTarget: false },
    shrug: { func: gifs.sfw.shrug, requiresTarget: false },
    sigh: { func: gifs.sfw.sigh, requiresTarget: false },
    sip: { func: gifs.sfw.sip, requiresTarget: false },
    sit: { func: gifs.sfw.sit, requiresTarget: false },
    sleep: { func: gifs.sfw.sleep, requiresTarget: false },
    sleepy: { func: gifs.sfw.sleepy, requiresTarget: false },
    spin: { func: gifs.sfw.spin, requiresTarget: false },
    stare: { func: gifs.sfw.stare, requiresTarget: false }
};

module.exports = {
    data: new SlashCommandBuilder()
        .setName('gif-gestes')
        .setDescription('Fais des gestes et actions façon anime !')
        .addSubcommand(sub =>
            sub
                .setName('bleh')
                .setDescription('Fais une grimace "bleh" !')
        )
        .addSubcommand(sub =>
            sub
                .setName('cheers')
                .setDescription('Trinque avec une boisson !')
        )
        .addSubcommand(sub =>
            sub
                .setName('clap')
                .setDescription('Frappe dans tes mains !')
        )
        .addSubcommand(sub =>
            sub
                .setName('dance')
                .setDescription('Danse joyeusement !')
        )
        .addSubcommand(sub =>
            sub
                .setName('disappear')
                .setDescription('Disparais soudainement !')
        )
        .addSubcommand(sub =>
            sub
                .setName('dodge')
                .setDescription('Esquive une attaque !')
        )
        .addSubcommand(sub =>
            sub
                .setName('facedesk')
                .setDescription('Tape ta tête contre le bureau !')
        )
        .addSubcommand(sub =>
            sub
                .setName('facepalm')
                .setDescription('Fais un facepalm devant une idiotie !')
        )
        .addSubcommand(sub =>
            sub
                .setName('headbang')
                .setDescription('Bouge ta tête sur la musique !')
        )
        .addSubcommand(sub =>
            sub
                .setName('hide')
                .setDescription('Cache-toi à la vue !')
        )
        .addSubcommand(sub =>
            sub
                .setName('money')
                .setDescription('Montre ta richesse !')
        )
        .addSubcommand(sub =>
            sub
                .setName('nom')
                .setDescription('Mange quelque chose de délicieux !')
        )
        .addSubcommand(sub =>
            sub
                .setName('peek')
                .setDescription('Jette un œil depuis ta cachette !')
        )
        .addSubcommand(sub =>
            sub
                .setName('purr')
                .setDescription('Ronronne comme un chat !')
        )
        .addSubcommand(sub =>
            sub
                .setName('roll')
                .setDescription('Roule par terre !')
        )
        .addSubcommand(sub =>
            sub
                .setName('run')
                .setDescription('Cours vite !')
        )
        .addSubcommand(sub =>
            sub
                .setName('salute')
                .setDescription('Fais un salut militaire !')
        )
        .addSubcommand(sub =>
            sub
                .setName('shrug')
                .setDescription('Hausse les épaules !')
        )
        .addSubcommand(sub =>
            sub
                .setName('sigh')
                .setDescription('Laisse échapper un soupir !')
        )
        .addSubcommand(sub =>
            sub
                .setName('sip')
                .setDescription('Prends une gorgée de ta boisson !')
        )
        .addSubcommand(sub =>
            sub
                .setName('sit')
                .setDescription('Assieds-toi !')
        )
        .addSubcommand(sub =>
            sub
                .setName('sleep')
                .setDescription('Endors-toi !')
        )
        .addSubcommand(sub =>
            sub
                .setName('sleepy')
                .setDescription('Montre que tu es fatigué(e) !')
        )
        .addSubcommand(sub =>
            sub
                .setName('spin')
                .setDescription('Tourne sur toi-même !')
        )
        .addSubcommand(sub =>
            sub
                .setName('stare')
                .setDescription('Fixe intensément !')
        ),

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
            
            const subcommand = interaction.options.getSubcommand();
            const action = gestures[subcommand];
            const sender = interaction.user;

            try {
                const gif = await action.func();

              
                let verbForm;
                if (subcommand === 'sleep') {
                    verbForm = 's\'endort';
                } else if (subcommand === 'run') {
                    verbForm = 's\'enfuit';
                } else if (subcommand === 'hide') {
                    verbForm = 'se cache';
                } else if (subcommand === 'sit') {
                    verbForm = 's\'assoit';
                } else if (subcommand === 'disappear') {
                    verbForm = 'disparaît';;
                } else if (subcommand === 'sigh') {
                    verbForm = 'soupire';
                } else if (subcommand === 'stare') {
                    verbForm = 'fixe intensément';
                } else if (subcommand === 'purr') {
                    verbForm = 'ronronne';
                } else if (subcommand === 'peek') {
                    verbForm = 'jette un œil';
                } else if (subcommand === 'nom') {
                    verbForm = 'mange';
                } else if (subcommand === 'dodge') {
                    verbForm = 'esquive';
                } else if (subcommand === 'dance') {
                    verbForm = 'danse';
                } else if (subcommand.endsWith('p')) {
                   
                    verbForm = `${subcommand}s`;
                } else {
                  
                    verbForm = `${subcommand}s`;
                }

                const description = `${sender} ${verbForm}!`;

                const embed = new EmbedBuilder()
                    .setColor('#92FF7E') 
                    .setDescription(description)
                    .setImage(gif)
                    .setTimestamp();
                
                await interaction.editReply({ embeds: [embed] });
            } catch (error) {
                console.error(error);
                
                await interaction.editReply({
                    content: '❌ Une erreur est survenue lors de l\'exécution du geste.',
                    ephemeral: true
                });
            }
        } else {
            const embed = new EmbedBuilder()
                .setColor('#3498db')
                .setAuthor({ 
                    name: "Alerte !", 
                    iconURL: cmdIcons.dotIcon,
                    url: "https://discord.gg/PxK48bcgfH"
                })
                .setDescription('- Cette commande ne peut être utilisée que via une commande slash !\n- Veuillez utiliser `/gif-gestures`')
                .setTimestamp();
          
            await interaction.reply({ embeds: [embed] });
        } 
    }
};