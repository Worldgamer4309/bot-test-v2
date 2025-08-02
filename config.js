const { ActivityType } = require('discord.js');

module.exports = {
  ownerId: '836647674030981120',
  status: {
    rotateDefault: [
      { name: 'One Piece', type: ActivityType.Watching },
      { name: 'Gmod', type: ActivityType.Playing },
      { name: 'sur Twitch', type: ActivityType.Streaming, url: 'https://www.twitch.tv/laww_off' },
      { name: 'YouTube Music', type: ActivityType.Listening },
    ],
    songStatus: true
  },
  spotifyClientId: "f71a3da30e254962965ca2a89d6f74b9",
  spotifyClientSecret: "199a619d22dd4e55a4a2c1a7a3d70e63",
}
