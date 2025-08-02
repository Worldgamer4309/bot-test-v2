const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { gifs } = require('mediacord');
const cmdIcons = require('../../UI/icons/commandicons');

const interactions = {
    airkiss: { func: gifs.sfw.airkiss, requiresTarget: true },
    bite: { func: gifs.sfw.bite, requiresTarget: true },
    bonk: { func: gifs.sfw.bonk, requiresTarget: true },
    boop: { func: gifs.sfw.boop, requiresTarget: true },
    brofist: { func: gifs.sfw.brofist, requiresTarget: true },
    bully: { func: gifs.sfw.bully, requiresTarget: true },
    cuddle: { func: gifs.sfw.cuddle, requiresTarget: true },
    fight: { func: gifs.sfw.fight, requiresTarget: true },
    fluff: { func: gifs.sfw.fluff, requiresTarget: true },
    glomp: { func: gifs.sfw.glomp, requiresTarget: true },
    handhold: { func: gifs.sfw.handhold, requiresTarget: true },
    highfive: { func: gifs.sfw.highfive, requiresTarget: true },
    hug: { func: gifs.sfw.hug, requiresTarget: true },
    kick: { func: gifs.sfw.kick, requiresTarget: true },
    kiss: { func: gifs.sfw.kiss, requiresTarget: true },
    lick: { func: gifs.sfw.lick, requiresTarget: true },
    nuzzle: { func: gifs.sfw.nuzzle, requiresTarget: true },
    pat: { func: gifs.sfw.pat, requiresTarget: true },
    pinch: { func: gifs.sfw.pinch, requiresTarget: true },
    poke: { func: gifs.sfw.poke, requiresTarget: true },
    protect: { func: gifs.sfw.protect, requiresTarget: true },
    punch: { func: gifs.sfw.punch, requiresTarget: true },
    slap: { func: gifs.sfw.slap, requiresTarget: true },
    smack: { func: gifs.sfw.smack, requiresTarget: true },
    tickle: { func: gifs.sfw.tickle, requiresTarget: true }
};

module.exports = {
    data: new SlashCommandBuilder()
        .setName('gif-interactions')
        .setDescription("Interagis avec d'autres utilisateurs avec des gifs animés !")
        .addSubcommand(sub =>
            sub
                .setName('airkiss')
                .setDescription('Envoie un bisou volant à quelqu’un !')
                .addUserOption(option =>
                    option
                        .setName('utilisateur')
                        .setDescription('L’utilisateur à qui envoyer un bisou volant')
                        .setRequired(true)
                )
        )
        .addSubcommand(sub =>
            sub
                .setName('bite')
                .setDescription('Mords quelqu’un !')
                .addUserOption(option =>
                    option
                        .setName('utilisateur')
                        .setDescription('L’utilisateur à mordre')
                        .setRequired(true)
                )
        )
        .addSubcommand(sub =>
            sub
                .setName('bonk')
                .setDescription('Donne un bonk à quelqu’un !')
                .addUserOption(option =>
                    option
                        .setName('utilisateur')
                        .setDescription('L’utilisateur à bonk')
                        .setRequired(true)
                )
        )
        .addSubcommand(sub =>
            sub
                .setName('boop')
                .setDescription('Fais un boop sur le nez de quelqu’un !')
                .addUserOption(option =>
                    option
                        .setName('utilisateur')
                        .setDescription('L’utilisateur à boop')
                        .setRequired(true)
                )
        )
        .addSubcommand(sub =>
            sub
                .setName('brofist')
                .setDescription('Fais un brofist à quelqu’un !')
                .addUserOption(option =>
                    option
                        .setName('utilisateur')
                        .setDescription('L’utilisateur à brofist')
                        .setRequired(true)
                )
        )
        .addSubcommand(sub =>
            sub
                .setName('bully')
                .setDescription('Embête quelqu’un (gentiment) !')
                .addUserOption(option =>
                    option
                        .setName('utilisateur')
                        .setDescription('L’utilisateur à embêter')
                        .setRequired(true)
                )
        )
        .addSubcommand(sub =>
            sub
                .setName('cuddle')
                .setDescription('Fais un câlin à quelqu’un !')
                .addUserOption(option =>
                    option
                        .setName('utilisateur')
                        .setDescription('L’utilisateur à câliner')
                        .setRequired(true)
                )
        )
        .addSubcommand(sub =>
            sub
                .setName('fight')
                .setDescription('Provoque quelqu’un en duel !')
                .addUserOption(option =>
                    option
                        .setName('utilisateur')
                        .setDescription('L’utilisateur à combattre')
                        .setRequired(true)
                )
        )
        .addSubcommand(sub =>
            sub
                .setName('fluff')
                .setDescription('Câline ou chouchoute quelqu’un tendrement !')
                .addUserOption(option =>
                    option
                        .setName('utilisateur')
                        .setDescription('L’utilisateur à chouchouter')
                        .setRequired(true)
                )
        )
        .addSubcommand(sub =>
            sub
                .setName('glomp')
                .setDescription('Saute sur quelqu’un pour lui faire un gros câlin !')
                .addUserOption(option =>
                    option
                        .setName('utilisateur')
                        .setDescription('L’utilisateur à glomper')
                        .setRequired(true)
                )
        )
        .addSubcommand(sub =>
            sub
                .setName('handhold')
                .setDescription('Tiens la main de quelqu’un !')
                .addUserOption(option =>
                    option
                        .setName('utilisateur')
                        .setDescription('L’utilisateur à qui tenir la main')
                        .setRequired(true)
                )
        )
        .addSubcommand(sub =>
            sub
                .setName('highfive')
                .setDescription('Fais un high five à quelqu’un !')
                .addUserOption(option =>
                    option
                        .setName('utilisateur')
                        .setDescription('L’utilisateur à high five')
                        .setRequired(true)
                )
        )
        .addSubcommand(sub =>
            sub
                .setName('hug')
                .setDescription('Fais un câlin à quelqu’un !')
                .addUserOption(option =>
                    option
                        .setName('utilisateur')
                        .setDescription('L’utilisateur à câliner')
                        .setRequired(true)
                )
        )
        .addSubcommand(sub =>
            sub
                .setName('kick')
                .setDescription('Donne un coup de pied à quelqu’un !')
                .addUserOption(option =>
                    option
                        .setName('utilisateur')
                        .setDescription('L’utilisateur à frapper du pied')
                        .setRequired(true)
                )
        )
        .addSubcommand(sub =>
            sub
                .setName('kiss')
                .setDescription('Fais un bisou à quelqu’un !')
                .addUserOption(option =>
                    option
                        .setName('utilisateur')
                        .setDescription('L’utilisateur à embrasser')
                        .setRequired(true)
                )
        )
        .addSubcommand(sub =>
            sub
                .setName('lick')
                .setDescription('Lèche quelqu’un !')
                .addUserOption(option =>
                    option
                        .setName('utilisateur')
                        .setDescription('L’utilisateur à lécher')
                        .setRequired(true)
                )
        )
        .addSubcommand(sub =>
            sub
                .setName('nuzzle')
                .setDescription('Frotte ton nez affectueusement contre quelqu’un !')
                .addUserOption(option =>
                    option
                        .setName('utilisateur')
                        .setDescription('L’utilisateur à câliner avec ton nez')
                        .setRequired(true)
                )
        )
        .addSubcommand(sub =>
            sub
                .setName('pat')
                .setDescription('Tapote gentiment la tête de quelqu’un !')
                .addUserOption(option =>
                    option
                        .setName('utilisateur')
                        .setDescription('L’utilisateur à tapoter')
                        .setRequired(true)
                )
        )
        .addSubcommand(sub =>
            sub
                .setName('pinch')
                .setDescription('Pince quelqu’un !')
                .addUserOption(option =>
                    option
                        .setName('utilisateur')
                        .setDescription('L’utilisateur à pincer')
                        .setRequired(true)
                )
        )
        .addSubcommand(sub =>
            sub
                .setName('poke')
                .setDescription('Poke quelqu’un pour attirer son attention !')
                .addUserOption(option =>
                    option
                        .setName('utilisateur')
                        .setDescription('L’utilisateur à poke')
                        .setRequired(true)
                )
        )
        .addSubcommand(sub =>
            sub
                .setName('protect')
                .setDescription('Protège quelqu’un !')
                .addUserOption(option =>
                    option
                        .setName('utilisateur')
                        .setDescription('L’utilisateur à protéger')
                        .setRequired(true)
                )
        )
        .addSubcommand(sub =>
            sub
                .setName('punch')
                .setDescription('Donne un coup de poing à quelqu’un !')
                .addUserOption(option =>
                    option
                        .setName('utilisateur')
                        .setDescription('L’utilisateur à frapper')
                        .setRequired(true)
                )
        )
        .addSubcommand(sub =>
            sub
                .setName('slap')
                .setDescription('Gifle quelqu’un !')
                .addUserOption(option =>
                    option
                        .setName('utilisateur')
                        .setDescription('L’utilisateur à gifler')
                        .setRequired(true)
                )
        )
        .addSubcommand(sub =>
            sub
                .setName('smack')
                .setDescription('Donne une tape à quelqu’un !')
                .addUserOption(option =>
                    option
                        .setName('utilisateur')
                        .setDescription('L’utilisateur à taper')
                        .setRequired(true)
                )
        )
        .addSubcommand(sub =>
            sub
                .setName('tickle')
                .setDescription('Fais des chatouilles à quelqu’un !')
                .addUserOption(option =>
                    option
                        .setName('utilisateur')
                        .setDescription('L’utilisateur à chatouiller')
                        .setRequired(true)
                )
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
            const action = interactions[subcommand];
            const sender = interaction.user;
            const target = interaction.options.getUser('user');

            try {
                const gif = await action.func();

             
                let verbForm;
                if (subcommand === 'handhold') {
                    verbForm = 'tient la main de';
                } else if (subcommand === 'highfive') {
                    verbForm = 'fait un check avec';
                } else if (subcommand === 'kiss') {
                    verbForm = 'embrasse';
                } else if (subcommand.endsWith('h')) {
                 
                    verbForm = `${subcommand}es`;
                } else {
                   
                    verbForm = `${subcommand}s`;
                }

                const description = `${sender} ${verbForm} ${target}!`;

                const embed = new EmbedBuilder()
                    .setColor('#82DCFF') 
                    .setDescription(description)
                    .setImage(gif)
                    .setTimestamp();
                
                await interaction.editReply({ embeds: [embed] });
            } catch (error) {
                console.error(error);
                
                await interaction.editReply({
                    content: '❌ Une erreur est survenue lors de l\'exécution de l\'interaction.',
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
                .setDescription('- Cette commande peut uniquement être utilisée via une commande slash !\n- Veuillez utiliser `/gif-interactions`')
                .setTimestamp();
          
            await interaction.reply({ embeds: [embed] });
        } 
    }
};