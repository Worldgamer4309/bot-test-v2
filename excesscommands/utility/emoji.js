const Discord = require('discord.js');
const lang = require('../../events/loadLanguage');

module.exports = {
  name: 'emoji',
  description: lang.emojiDescription,

  async execute(message, args) {
    if (args.length === 0) {
      return message.reply(lang.emojiArgsError);
    }

    const text = args.join(' ');

    if (text.length > 4096) {
      return message.reply(lang.emojiTextLengthError);
    }

    const specialCodes = {
      '0': ':zero:',
      '1': ':un:',
      '2': ':deux:',
      '3': ':trois:',
      '4': ':quatre:',
      '5': ':cinq:',
      '6': ':six:',
      '7': ':sept:',
      '8': ':huit:',
      '9': ':neuf:',
      '#': ':hashtag:',
      '*': ':asterisque:',
      '?': ':question:',
      '!': ':exclamation:',
      ' ': '   '
    };

    const emojified = text.toLowerCase().split('').map(letter => {
      if (/[a-z]/g.test(letter)) {
        return `:regional_indicator_${letter}:`;
      } else if (specialCodes[letter]) {
        return specialCodes[letter];
      }
      return letter;
    }).join('');

    const embed = new Discord.EmbedBuilder()
      .setTitle(lang.emojiTitle)
      .setDescription(emojified);

    message.reply({ embeds: [embed] });
  }
};
