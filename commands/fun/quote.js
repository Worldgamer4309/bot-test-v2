const { SlashCommandBuilder, AttachmentBuilder } = require('discord.js');
const { createCanvas, loadImage, GlobalFonts } = require('@napi-rs/canvas');

GlobalFonts.registerFromPath('../../UI/fonts/inter-bold.ttf', 'Inter');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('quote')
        .setDescription('Créez une image de citation personnalisée et publiez-la')
        .addStringOption(opt =>
            opt.setName('text')
                .setDescription('Texte de la citation')
                .setRequired(true)
        )
        .addStringOption(opt =>
            opt.setName('author')
                .setDescription('Auteur de la citation')
                .setRequired(true)
        )
        .addStringOption(opt =>
            opt.setName('image')
                .setDescription('URL de l’image de fond')
                .setRequired(true)
        )
        .addStringOption(opt =>
            opt.setName('createdby')
                .setDescription('Qui a créé cela ?')
                .setRequired(false)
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
        await interaction.deferReply();

        const quoteText = interaction.options.getString('text');
        const author = interaction.options.getString('author');
        const bgUrl = interaction.options.getString('image');
        const createdBy = interaction.options.getString('createdby') || interaction.user.username;

        const width = 800;
        const height = 450;
        const canvas = createCanvas(width, height);
        const ctx = canvas.getContext('2d');

        try {
            const res = await fetch(bgUrl);
            if (!res.ok) throw new Error("Échec du chargement de l'image");
            const buffer = Buffer.from(await res.arrayBuffer());
            const bgImage = await loadImage(buffer);

            // Draw background
            ctx.drawImage(bgImage, 0, 0, width, height);

            // Overlay for readability
            ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
            ctx.fillRect(0, 0, width, height);

            // Stylized Quote Text (wrapped in quotation marks)
            ctx.fillStyle = 'white';
            ctx.font = '32px Inter';
            ctx.textAlign = 'center';
            wrapText(ctx, `“${quoteText}”`, width / 2, height / 2 - 60, 700, 38);

            // Author (italic)
            ctx.font = 'italic 22px Inter';
            ctx.fillText(`— ${author}`, width / 2, height / 2 + 80);

            // Created By (bottom right)
            ctx.font = '14px Inter';
            ctx.textAlign = 'right';
            ctx.fillStyle = 'lightgray';
            ctx.fillText(`Created by ${createdBy}`, width - 20, height - 20);

            const attachment = new AttachmentBuilder(await canvas.encode('png'), { name: 'quote.png' });
            await interaction.editReply({ files: [attachment] });

        } catch (err) {
            console.error(err);
            return interaction.editReply({ content: '❌ Échec de la création de l’image de citation. Assurez-vous que l’URL de l’image est valide.' });
        }
    }
};

// Word-wrap helper
function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
    const words = text.split(' ');
    let line = '';
    for (let n = 0; n < words.length; n++) {
        const testLine = line + words[n] + ' ';
        const metrics = ctx.measureText(testLine);
        if (metrics.width > maxWidth && n > 0) {
            ctx.fillText(line, x, y);
            line = words[n] + ' ';
            y += lineHeight;
        } else {
            line = testLine;
        }
    }
    ctx.fillText(line, x, y);
}
