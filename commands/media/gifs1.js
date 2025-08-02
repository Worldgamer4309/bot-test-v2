const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { gifs } = require('mediacord');
const cmdIcons = require('../../UI/icons/commandicons');

const emotions = {
    amazing: { func: gifs.sfw.amazing, requiresTarget: false },
    blush: { func: gifs.sfw.blush, requiresTarget: false },
    confused: { func: gifs.sfw.confused, requiresTarget: false },
    cool: { func: gifs.sfw.cool, requiresTarget: false },
    cringe: { func: gifs.sfw.cringe, requiresTarget: false },
    cry: { func: gifs.sfw.cry, requiresTarget: false },
    drool: { func: gifs.sfw.drool, requiresTarget: false },
    evillaugh: { func: gifs.sfw.evillaugh, requiresTarget: false },
    happy: { func: gifs.sfw.happy, requiresTarget: false },
    laugh: { func: gifs.sfw.laugh, requiresTarget: false },
    lonely: { func: gifs.sfw.lonely, requiresTarget: false },
    love: { func: gifs.sfw.love, requiresTarget: false },
    mad: { func: gifs.sfw.mad, requiresTarget: false },
    nervous: { func: gifs.sfw.nervous, requiresTarget: false },
    nosebleed: { func: gifs.sfw.nosebleed, requiresTarget: false },
    nyah: { func: gifs.sfw.nyah, requiresTarget: false },
    pout: { func: gifs.sfw.pout, requiresTarget: false },
    sad: { func: gifs.sfw.sad, requiresTarget: false },
    scared: { func: gifs.sfw.scared, requiresTarget: false },
    shocked: { func: gifs.sfw.shocked, requiresTarget: false },
    shy: { func: gifs.sfw.shy, requiresTarget: false },
    smile: { func: gifs.sfw.smile, requiresTarget: false },
    smug: { func: gifs.sfw.smug, requiresTarget: false },
    surprised: { func: gifs.sfw.surprised, requiresTarget: false },
    sweat: { func: gifs.sfw.sweat, requiresTarget: false }
};

module.exports = {
    data: new SlashCommandBuilder()
        .setName('gif-emotions')
        .setDescription('Exprime tes émotions avec des gifs d’anime !')
        .addSubcommand(sub =>
            sub
                .setName('amazing')
                .setDescription('Montre que tu es émerveillé(e) !')
        )
        .addSubcommand(sub =>
            sub
                .setName('blush')
                .setDescription('Montre que tu es en train de rougir !')
        )
        .addSubcommand(sub =>
            sub
                .setName('confused')
                .setDescription('Montre que tu es confus(e) !')
        )
        .addSubcommand(sub =>
            sub
                .setName('cool')
                .setDescription('Montre que tu es trop cool !')
        )
        .addSubcommand(sub =>
            sub
                .setName('cringe')
                .setDescription('Montre que tu es gêné(e) !')
        )
        .addSubcommand(sub =>
            sub
                .setName('cry')
                .setDescription('Montre que tu pleures !')
        )
        .addSubcommand(sub =>
            sub
                .setName('drool')
                .setDescription('Montre que tu salives !')
        )
        .addSubcommand(sub =>
            sub
                .setName('evillaugh')
                .setDescription('Montre ton rire diabolique !')
        )
        .addSubcommand(sub =>
            sub
                .setName('happy')
                .setDescription('Montre que tu es heureux(se) !')
        )
        .addSubcommand(sub =>
            sub
                .setName('laugh')
                .setDescription('Montre que tu es en train de rire !')
        )
        .addSubcommand(sub =>
            sub
                .setName('lonely')
                .setDescription('Montre que tu te sens seul(e) !')
        )
        .addSubcommand(sub =>
            sub
                .setName('love')
                .setDescription('Montre que tu es amoureux(se) !')
        )
        .addSubcommand(sub =>
            sub
                .setName('mad')
                .setDescription('Montre que tu es en colère !')
        )
        .addSubcommand(sub =>
            sub
                .setName('nervous')
                .setDescription('Montre que tu es nerveux(se) !')
        )
        .addSubcommand(sub =>
            sub
                .setName('nosebleed')
                .setDescription('Montre une réaction de saignement de nez !')
        )
        .addSubcommand(sub =>
            sub
                .setName('nyah')
                .setDescription('Fais un “nyah” mignon !')
        )
        .addSubcommand(sub =>
            sub
                .setName('pout')
                .setDescription('Montre que tu fais la moue !')
        )
        .addSubcommand(sub =>
            sub
                .setName('sad')
                .setDescription('Montre que tu es triste !')
        )
        .addSubcommand(sub =>
            sub
                .setName('scared')
                .setDescription('Montre que tu as peur !')
        )
        .addSubcommand(sub =>
            sub
                .setName('shocked')
                .setDescription('Montre que tu es choqué(e) !')
        )
        .addSubcommand(sub =>
            sub
                .setName('shy')
                .setDescription('Montre que tu es timide !')
        )
        .addSubcommand(sub =>
            sub
                .setName('smile')
                .setDescription('Montre que tu souris !')
        )
        .addSubcommand(sub =>
            sub
                .setName('smug')
                .setDescription('Montre une expression suffisante !')
        )
        .addSubcommand(sub =>
            sub
                .setName('surprised')
                .setDescription('Montre que tu es surpris(e) !')
        )
        .addSubcommand(sub =>
            sub
                .setName('sweat')
                .setDescription('Montre une sueur nerveuse !')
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
            const action = emotions[subcommand];
            const sender = interaction.user;

            try {
                const gif = await action.func();

                
                let verbForm;
                if (subcommand.endsWith('h')) {
                 
                    verbForm = `${subcommand}s`;
                } else if (subcommand === 'cry') {
                    verbForm = 'pleure';
                } else if (subcommand === 'love') {
                    verbForm = 'est amoureux(se)';
                } else if (subcommand === 'nyah') {
                    verbForm = 'fait « nyah~ »';
                } else {
                  
                    verbForm = `${subcommand}s`;
                }

                const description = `${sender} ${verbForm}!`;

                const embed = new EmbedBuilder()
                    .setColor('#FF9CE0') 
                    .setDescription(description)
                    .setImage(gif)
                    .setTimestamp();
                
                await interaction.editReply({ embeds: [embed] });
            } catch (error) {
                console.error(error);
                
                await interaction.editReply({
                    content: 'Une erreur est survenue lors de l’affichage de l’émotion.',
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
                .setDescription('- Cette commande ne peut être utilisée qu’en commande slash !\n- Veuillez utiliser `/gif-emotions`')
                .setTimestamp();
          
            await interaction.reply({ embeds: [embed] });
        } 
    }
};