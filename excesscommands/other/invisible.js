module.exports = {
    name: 'invisible',
    description: 'Envoie un message invisible !',
    execute(message) {
        message.reply('\u200B'); // Zero-width space
    },
};
