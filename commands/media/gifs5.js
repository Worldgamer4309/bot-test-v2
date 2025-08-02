const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { gifs } = require('mediacord');
const cmdIcons = require('../../UI/icons/commandicons');

const special = {
    cute: { func: gifs.sfw.cute, requiresTarget: false },
    destroy: { func: gifs.sfw.destroy, requiresTarget: true },
    die: { func: gifs.sfw.die, requiresTarget: false },
    eevee: { func: gifs.sfw.eevee, requiresTarget: false },
    fbi: { func: gifs.sfw.fbi, requiresTarget: false },
    kill: { func: gifs.sfw.kill, requiresTarget: true },
    neko: { func: gifs.sfw.neko, requiresTarget: false },
    party: { func: gifs.sfw.party, requiresTarget: false },
    puke: { func: gifs.sfw.puke, requiresTarget: false },
    pusheen: { func: gifs.sfw.pusheen, requiresTarget: false },
    random: { func: gifs.sfw.random, requiresTarget: false },
    stomp: { func: gifs.sfw.stomp, requiresTarget: false },
    tail: { func: gifs.sfw.tail, requiresTarget: false },
    trap: { func: gifs.sfw.trap, requiresTarget: false },
    uwu: { func: gifs.sfw.uwu, requiresTarget: false },
    wasted: { func: gifs.sfw.wasted, requiresTarget: true },
    wiggle: { func: gifs.sfw.wiggle, requiresTarget: false },
    yay: { func: gifs.sfw.yay, requiresTarget: false },
    yeet: { func: gifs.sfw.yeet, requiresTarget: true },
    yes: { func: gifs.sfw.yes, requiresTarget: false }
};

module.exports = {
    data: new SlashCommandBuilder()
        .setName('gif-special')
        .setDescription('Gifs animés spéciaux pour des situations uniques !')
        .addSubcommand(sub =>
            sub
                .setName('cute')
                .setDescription('Montrer quelque chose de mignon !')
        )
        .addSubcommand(sub =>
            sub
                .setName('destroy')
                .setDescription('Détruire quelque chose ou quelqu’un !')
                .addUserOption(option =>
                    option
                        .setName('user')
                        .setDescription('L’utilisateur à détruire')
                        .setRequired(true)
                )
        )
        .addSubcommand(sub =>
            sub
                .setName('die')
                .setDescription('Mourir de façon dramatique !')
        )
        .addSubcommand(sub =>
            sub
                .setName('eevee')
                .setDescription('Afficher un gif d’Evoli !')
        )
        .addSubcommand(sub =>
            sub
                .setName('fbi')
                .setDescription('FBI, ouvrez !')
        )
        .addSubcommand(sub =>
            sub
                .setName('kill')
                .setDescription('Tuer quelqu’un (façon anime) !')
                .addUserOption(option =>
                    option
                        .setName('user')
                        .setDescription('L’utilisateur à tuer')
                        .setRequired(true)
                )
        )
        .addSubcommand(sub =>
            sub
                .setName('neko')
                .setDescription('Afficher un gif de neko (fille chat) !')
        )
        .addSubcommand(sub =>
            sub
                .setName('party')
                .setDescription('Commencer la fête !')
        )
        .addSubcommand(sub =>
            sub
                .setName('puke')
                .setDescription('Réaction de vomi !')
        )
        .addSubcommand(sub =>
            sub
                .setName('pusheen')
                .setDescription('Afficher un gif de Pusheen !')
        )
        .addSubcommand(sub =>
            sub
                .setName('random')
                .setDescription('Afficher un gif d’anime aléatoire !')
        )
        .addSubcommand(sub =>
            sub
                .setName('stomp')
                .setDescription('Taper du pied avec colère !')
        )
        .addSubcommand(sub =>
            sub
                .setName('tail')
                .setDescription('Remuer la queue !')
        )
        .addSubcommand(sub =>
            sub
                .setName('trap')
                .setDescription('C’est un piège !')
        )
        .addSubcommand(sub =>
            sub
                .setName('uwu')
                .setDescription('Faire une tête UwU !')
        )
        .addSubcommand(sub =>
            sub
                .setName('wasted')
                .setDescription('Montrer que quelqu’un est KO !')
                .addUserOption(option =>
                    option
                        .setName('user')
                        .setDescription('L’utilisateur KO')
                        .setRequired(true)
                )
        )
        .addSubcommand(sub =>
            sub
                .setName('wiggle')
                .setDescription('Se tortiller !')
        )
        .addSubcommand(sub =>
            sub
                .setName('yay')
                .setDescription('Exprimer de la joie !')
        )
        .addSubcommand(sub =>
            sub
                .setName('yeet')
                .setDescription('Lancer violemment quelqu’un !')
                .addUserOption(option =>
                    option
                        .setName('user')
                        .setDescription('L’utilisateur à yeet')
                        .setRequired(true)
                )
        )
        .addSubcommand(sub =>
            sub
                .setName('yes')
                .setDescription('Dire oui !')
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
            const action = special[subcommand];
            const sender = interaction.user;
            let target = null;

            if (action.requiresTarget) {
                target = interaction.options.getUser('user');
            }

            try {
                const gif = await action.func();

               
                let description;
                if (target) {
                    if (subcommand === 'destroy') {
                        description = `${sender} détruit ${target}!`;
                    } else if (subcommand === 'kill') {
                        description = `${sender} tue ${target}!`;
                    } else if (subcommand === 'wasted') {
                        description = `${target} est K.O. !`;
                    } else if (subcommand === 'yeet') {
                        description = `${sender} propulse violemment ${target} !`;
                    } else {
                        description = `${sender} ${subcommand}s ${target}!`;
                    }
                } else {
                    
                    if (subcommand === 'die') {
                        description = `${sender} meurt de façon dramatique !`;
                    } else if (subcommand === 'eevee') {
                        description = `${sender} montre un Évoli !`;
                    } else if (subcommand === 'fbi') {
                        description = `${sender} appelle le FBI !`;
                    } else if (subcommand === 'neko') {
                        description = `${sender} montre une neko !`;
                    } else if (subcommand === 'party') {
                        description = `${sender} lance une fête !`;
                    } else if (subcommand === 'puke') {
                        description = `${sender} vomit !`;
                    } else if (subcommand === 'pusheen') {
                        description = `${sender} montre un gif de Pusheen !`;
                    } else if (subcommand === 'random') {
                        description = `${sender} montre un gif aléatoire !`;
                    } else if (subcommand === 'tail') {
                        description = `${sender} remue la queue !`;
                    } else if (subcommand === 'trap') {
                        description = `${sender} dit que c'est un piège !`;
                    } else if (subcommand === 'uwu') {
                        description = `${sender} fait UwU !`;
                    } else if (subcommand === 'wiggle') {
                        description = `${sender} se tortille !`;
                    } else if (subcommand === 'yay') {
                        description = `${sender} dit yay !`;
                    } else if (subcommand === 'yes') {
                        description = `${sender} dit oui !`;
                    } else {

                        description = `${sender} fait ${subcommand} !`;
                    }
                }

                const embed = new EmbedBuilder()
                    .setColor('#D580FF') 
                    .setDescription(description)
                    .setImage(gif)
                    .setTimestamp();
                
                await interaction.editReply({ embeds: [embed] });
            } catch (error) {
                console.error(error);
                
                await interaction.editReply({
                    content: 'Une erreur s\'est produite lors de l\'affichage du gif spécial.',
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
                .setDescription('- Cette commande ne peut être utilisée que via une commande slash !\n- Veuillez utiliser `/gif-special`')
                .setTimestamp();
          
            await interaction.reply({ embeds: [embed] });
        } 
    }
};