const { SlashCommandBuilder, ActionRowBuilder, StringSelectMenuBuilder } = require('discord.js');
const {
  Snake, TwoZeroFourEight, Connect4, FastType, FindEmoji, Flood,
  Hangman, MatchPairs, Minesweeper, TicTacToe, Wordle, RockPaperScissors, Trivia
} = require('discord-gamecord');

// Keep track of active collectors for each user
const activeCollectors = new Map();

module.exports = {
  data: new SlashCommandBuilder()
    .setName('game')
    .setDescription('Joue à un jeu !'),

    // ✅ PROPRIÉTÉ AJOUTÉE
    // Mettez ceci à 'true' si la commande ou l'une de ses sous-commandes
    // ne doit fonctionner que sur un serveur.
    // Pour /bot, 'false' est correct car tout peut fonctionner en MP.
    guildOnly: false,

    // ✅ PROPRIÉTÉ AJOUTÉE
    // Votre handler 'interactionCreate' utilise les catégories, il est donc bon de la définir.
    category: 'bot',

  async execute(interaction) {
    // Clean up existing collector for this user if it exists
    const existingCollector = activeCollectors.get(interaction.user.id);
    if (existingCollector) {
      existingCollector.stop();
      activeCollectors.delete(interaction.user.id);
    }

    const row = new ActionRowBuilder().addComponents(
      new StringSelectMenuBuilder()
        .setCustomId('game_select')
          .setPlaceholder('Sélectionne un jeu')
          .addOptions([
            { label: 'Snake', value: 'snake' },
            { label: '2048', value: '2048' },
            { label: 'Puissance 4', value: 'connect4' },
            { label: 'Frappe rapide', value: 'fasttype' },
            { label: 'Trouve l’emoji', value: 'findemoji' },
            { label: 'Inondation', value: 'flood' },
            { label: 'Pendu', value: 'hangman' },
            { label: 'Associer les paires', value: 'matchpairs' },
            { label: 'Démineur', value: 'minesweeper' },
            { label: 'Morpion', value: 'tictactoe' },
            { label: 'Wordle', value: 'wordle' },
            { label: 'Pierre Papier Ciseaux', value: 'rps' },
            { label: 'Quiz', value: 'trivia' }
        ])
    );

    await interaction.reply({
      content: 'Choisis un jeu auquel jouer :',
      components: [row]
    });

    const response = await interaction.fetchReply();

    const filter = i => i.customId === 'game_select' && i.user.id === interaction.user.id;
    const collector = response.createMessageComponentCollector({ filter, time: 60000 });
    
    // Store the collector reference
    activeCollectors.set(interaction.user.id, collector);

    collector.on('collect', async i => {
      const game = i.values[0];
      const games = {
        snake: Snake,
        '2048': TwoZeroFourEight,
        connect4: Connect4,
        fasttype: FastType,
        findemoji: FindEmoji,
        flood: Flood,
        hangman: Hangman,
        matchpairs: MatchPairs,
        minesweeper: Minesweeper,
        tictactoe: TicTacToe,
        wordle: Wordle,
        rps: RockPaperScissors,
        trivia: Trivia
      };

      const gameConfigs = {
        rps: {
          embed: {
            title: '✂️ Pierre Papier Ciseaux',
            color: '#5865F2',
            description: 'Appuie sur un bouton ci-dessous pour faire ton choix.'
          },
          buttons: {
            rock: 'Pierre',
            paper: 'Papier',
            scissors: 'Ciseaux'
          },
          emojis: {
            rock: '🌑',
            paper: '📰',
            scissors: '✂️'
          },
          mentionUser: true,
          timeoutTime: 60000,
          buttonStyle: 'PRIMARY',
          pickMessage: 'Tu as choisi {emoji}.',
          winMessage: '**{player}** a gagné la partie ! Félicitations !',
          tieMessage: 'Égalité ! Personne n’a gagné cette partie !',
          timeoutMessage: 'La partie n’a pas été terminée ! Personne ne gagne.',
          playerOnlyMessage: 'Seuls {player} et {opponent} peuvent utiliser ces boutons.'
        },
        trivia: {
          embed: {
            title: '🧠 Quiz',
            color: '#5865F2',
            description: 'Tu as 60 secondes pour deviner la réponse.'
          },
          timeoutTime: 60000,
          buttonStyle: 'PRIMARY',
          trueButtonStyle: 'SUCCESS',
          falseButtonStyle: 'DANGER',
          mode: 'multiple',
          difficulty: 'medium',
          winMessage: 'Tu as gagné ! La bonne réponse était : {answer}.',
          loseMessage: 'Tu as perdu ! La bonne réponse était : {answer}.',
          errMessage: 'Impossible de récupérer la question ! Merci de réessayer.',
          playerOnlyMessage: 'Seul(e) {player} peut utiliser ces boutons.'
        }
      };

      // Stop the collector once a game is selected
      collector.stop();
      activeCollectors.delete(interaction.user.id);

      const GameClass = games[game];
      const config = { message: interaction, isSlashGame: true, ...gameConfigs[game] };

      if (["connect4", "tictactoe", "rps"].includes(game)) {
        config.opponent = i.user;
      }

      const selectedGame = new GameClass(config);
      selectedGame.startGame();
      selectedGame.on('gameOver', result => console.log(result));
      await i.deferUpdate();
    });

    collector.on('end', (collected, reason) => {
      // Remove the collector reference when it ends
      activeCollectors.delete(interaction.user.id);

    
      if (reason === 'time' && collected.size === 0) {
        interaction.editReply({
          content: '⏱️ Tu as mis trop de temps à choisir un jeu !',
          components: [] 
        }).catch(console.error);
      }
    });
  }
};