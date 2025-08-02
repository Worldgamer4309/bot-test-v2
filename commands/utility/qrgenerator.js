const { SlashCommandBuilder } = require('@discordjs/builders');
const { AttachmentBuilder } = require('discord.js');
const qr = require('qrcode');
const lang = require('../../events/loadLanguage');
const cmdIcons = require('../../UI/icons/commandicons');
module.exports = {
    data: new SlashCommandBuilder()
        .setName('qrgenerator')
        .setDescription(lang.generateQRDescription)
        .addStringOption(option =>
            option.setName('text')
                .setDescription('Texte à encoder dans le code QR')
                .setRequired(true)),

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
        try {
            let textToEncode;

            if (interaction.isCommand && interaction.isCommand()) {
                textToEncode = interaction.options.getString('text');
            } else {
                const args = interaction.content.split(' ');
                args.shift(); 
                textToEncode = args.join(' ');
            }

            const qrCodeBuffer = await qr.toBuffer(textToEncode, { width: 500, height: 500 });
            const attachment = new AttachmentBuilder(qrCodeBuffer, { name: 'qrcode.png' });

            await interaction.reply({ files: [attachment] });
        } catch (error) {
            //console.error('Error generating QR code:', error);
            await interaction.reply(lang.generateQRFailed);
        }
    } else {
        const embed = new EmbedBuilder()
        .setColor('#3498db')
        .setAuthor({ 
            name: "Alerte !", 
            iconURL: cmdIcons.dotIcon ,
            url: "https://discord.gg/PxK48bcgfH"
        })
        .setDescription('- Cette commande ne peut être utilisée que via une commande slash.\n- Veuillez utiliser `/qrgenerator`.')
        .setTimestamp();
    
        await interaction.reply({ embeds: [embed] });
    
        }  
    },
};
