const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { gifs } = require('mediacord');
const cmdIcons = require('../../UI/icons/commandicons');

const reactions = {
    alarm: { func: gifs.sfw.alarm, requiresTarget: false },
    angrystare: { func: gifs.sfw.angrystare, requiresTarget: false },
    ask: { func: gifs.sfw.ask, requiresTarget: false },
    baka: { func: gifs.sfw.baka, requiresTarget: true },
    blyat: { func: gifs.sfw.blyat, requiresTarget: false },
    celebrate: { func: gifs.sfw.celebrate, requiresTarget: false },
    coffee: { func: gifs.sfw.coffee, requiresTarget: false },
    comfy: { func: gifs.sfw.comfy, requiresTarget: false },
    error: { func: gifs.sfw.error, requiresTarget: false },
    no: { func: gifs.sfw.no, requiresTarget: false },
    ok: { func: gifs.sfw.ok, requiresTarget: false },
    scream: { func: gifs.sfw.scream, requiresTarget: false },
    shame: { func: gifs.sfw.shame, requiresTarget: true },
    slowclap: { func: gifs.sfw.slowclap, requiresTarget: false },
    smoke: { func: gifs.sfw.smoke, requiresTarget: false },
    sneeze: { func: gifs.sfw.sneeze, requiresTarget: false },
    sorry: { func: gifs.sfw.sorry, requiresTarget: true },
    stop: { func: gifs.sfw.stop, requiresTarget: false },
    thumbsup: { func: gifs.sfw.thumbsup, requiresTarget: false },
    tired: { func: gifs.sfw.tired, requiresTarget: false },
    triggered: { func: gifs.sfw.triggered, requiresTarget: false },
    wave: { func: gifs.sfw.wave, requiresTarget: true },
    wink: { func: gifs.sfw.wink, requiresTarget: true },
    woah: { func: gifs.sfw.woah, requiresTarget: false },
    yawn: { func: gifs.sfw.yawn, requiresTarget: false }
};

module.exports = {
    data: new SlashCommandBuilder()
        .setName('gif-reactions')
        .setDescription('Réagis à des situations avec des gifs animés d’anime !')
        .addSubcommand(sub =>
            sub
                .setName('alarm')
                .setDescription('Lance l’alarme !')
        )
        .addSubcommand(sub =>
            sub
                .setName('angrystare')
                .setDescription('Lance un regard furieux !')
        )
        .addSubcommand(sub =>
            sub
                .setName('ask')
                .setDescription('Pose une question !')
        )
        .addSubcommand(sub =>
            sub
                .setName('baka')
                .setDescription('Traite quelqu’un de baka (idiot) !')
                .addUserOption(option =>
                    option
                        .setName('user')
                        .setDescription('Utilisateur à traiter de baka')
                        .setRequired(true)
                )
        )
        .addSubcommand(sub =>
            sub
                .setName('blyat')
                .setDescription('Dis blyat !')
        )
        .addSubcommand(sub =>
            sub
                .setName('celebrate')
                .setDescription('Célèbre quelque chose !')
        )
        .addSubcommand(sub =>
            sub
                .setName('coffee')
                .setDescription('Savoure un café !')
        )
        .addSubcommand(sub =>
            sub
                .setName('comfy')
                .setDescription('Sois bien installé(e) !')
        )
        .addSubcommand(sub =>
            sub
                .setName('error')
                .setDescription('Montre une réaction d’erreur !')
        )
        .addSubcommand(sub =>
            sub
                .setName('no')
                .setDescription('Dis non !')
        )
        .addSubcommand(sub =>
            sub
                .setName('ok')
                .setDescription('Dis OK !')
        )
        .addSubcommand(sub =>
            sub
                .setName('scream')
                .setDescription('Pousse un cri !')
        )
        .addSubcommand(sub =>
            sub
                .setName('shame')
                .setDescription('Fais honte à quelqu’un !')
                .addUserOption(option =>
                    option
                        .setName('user')
                        .setDescription('Utilisateur à couvrir de honte')
                        .setRequired(true)
                )
        )
        .addSubcommand(sub =>
            sub
                .setName('slowclap')
                .setDescription('Fais un lent applaudissement !')
        )
        .addSubcommand(sub =>
            sub
                .setName('smoke')
                .setDescription('Fume une cigarette !')
        )
        .addSubcommand(sub =>
            sub
                .setName('sneeze')
                .setDescription('Éternue !')
        )
        .addSubcommand(sub =>
            sub
                .setName('sorry')
                .setDescription('Présente des excuses à quelqu’un !')
                .addUserOption(option =>
                    option
                        .setName('user')
                        .setDescription('Utilisateur à qui tu t’excuses')
                        .setRequired(true)
                )
        )
        .addSubcommand(sub =>
            sub
                .setName('stop')
                .setDescription('Dis à quelqu’un d’arrêter !')
        )
        .addSubcommand(sub =>
            sub
                .setName('thumbsup')
                .setDescription('Fais un pouce levé !')
        )
        .addSubcommand(sub =>
            sub
                .setName('tired')
                .setDescription('Montre que tu es fatigué(e) !')
        )
        .addSubcommand(sub =>
            sub
                .setName('triggered')
                .setDescription('Montre que tu es déclenché(e) !')
        )
        .addSubcommand(sub =>
            sub
                .setName('wave')
                .setDescription('Fais un signe de la main à quelqu’un !')
                .addUserOption(option =>
                    option
                        .setName('user')
                        .setDescription('Utilisateur à saluer de la main')
                        .setRequired(true)
                )
        )
        .addSubcommand(sub =>
            sub
                .setName('wink')
                .setDescription('Fais un clin d’œil à quelqu’un !')
                .addUserOption(option =>
                    option
                        .setName('user')
                        .setDescription('Utilisateur à qui faire un clin d’œil')
                        .setRequired(true)
                )
        )
        .addSubcommand(sub =>
            sub
                .setName('woah')
                .setDescription('Montre ton étonnement !')
        )
        .addSubcommand(sub =>
            sub
                .setName('yawn')
                .setDescription('Baille un bon coup !')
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
            const action = reactions[subcommand];
            const sender = interaction.user;
            let target = null;

            if (action.requiresTarget) {
                target = interaction.options.getUser('user');
            }

            try {
                const gif = await action.func();

              
                let description;
                if (target) {
                    if (subcommand === 'baka') {
                        description = `${sender} traite ${target} de baka !`;
                    } else if (subcommand === 'shame') {
                        description = `${sender} couvre ${target} de honte !`;
                    } else if (subcommand === 'sorry') {
                        description = `${sender} s'excuse auprès de ${target} !`;
                    } else if (subcommand === 'wave') {
                        description = `${sender} fait un signe de la main à ${target} !`;
                    } else if (subcommand === 'wink') {
                        description = `${sender} fait un clin d'œil à ${target} !`;
                    } else {

                        description = `${sender} fait \`${subcommand}\` à ${target} !`;
                    }
                } else {
                 
                    if (subcommand === 'angrystare') {
                        description = `${sender} lance un regard furieux !`;
                    } else if (subcommand === 'error') {
                        description = `${sender} a rencontré une erreur !`;
                    } else if (subcommand === 'coffee') {
                        description = `${sender} savoure un café !`;
                    } else if (subcommand === 'comfy') {
                        description = `${sender} se sent à l’aise !`;
                    } else if (subcommand === 'scream') {
                        description = `${sender} pousse un cri !`;
                    } else if (subcommand === 'sneeze') {
                        description = `${sender} éternue !`;
                    } else if (subcommand === 'tired') {
                        description = `${sender} est fatigué(e) !`;
                    } else if (subcommand === 'thumbsup') {
                        description = `${sender} fait un pouce levé !`;
                    } else if (subcommand === 'triggered') {
                        description = `${sender} est en colère !`;
                    } else if (subcommand === 'woah') {
                        description = `${sender} est épaté(e) !`;
                    } else if (subcommand === 'yawn') {
                        description = `${sender} bâille !`;
                    } else {

                        description = `${sender} fait \`${subcommand}\` !`;
                    }
                }

                const embed = new EmbedBuilder()
                    .setColor('#FFCC4D') 
                    .setDescription(description)
                    .setImage(gif)
                    .setTimestamp();
                
                await interaction.editReply({ embeds: [embed] });
            } catch (error) {
                console.error(error);
                
                await interaction.editReply({
                    content: '❌ Une erreur est survenue lors de l’affichage de la réaction.',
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
                .setDescription('- Cette commande ne peut être utilisée qu’avec une commande slash !\n- Veuillez utiliser `/gif-reactions`')
                .setTimestamp();
          
            await interaction.reply({ embeds: [embed] });
        } 
    }
};