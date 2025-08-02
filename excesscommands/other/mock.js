module.exports = {
    name: 'mock',
    description: 'Convertit le texte en aLtErNaNcE mOcKaGe !',
    execute(message, args) {
        if (!args.length) {
            return message.reply('⚠️ Veuillez fournir du texte à moquer !');
        }

        let mockedText = args.join(' ')
            .split('')
            .map((char, index) => index % 2 ? char.toLowerCase() : char.toUpperCase())
            .join('');

        message.reply(`🗣️ ${mockedText}`);
    },
};
