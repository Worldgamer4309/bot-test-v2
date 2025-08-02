const { createCanvas, loadImage } = require("@napi-rs/canvas");
const { fontRegister } = require("./fonts/fontRegister");
const path = require("path");
const data = require("./banners/musicard"); 

async function dynamicCard({
  thumbnailURL,
  songTitle,
  songArtist,
  trackRequester,
  fontPath,
  progress = 0.15,
}) {
  const cardWidth = 800;
  const cardHeight = 250;

  const canvas = createCanvas(cardWidth, cardHeight);
  const ctx = canvas.getContext("2d");

  if (fontPath) {
    await fontRegister(fontPath, "CustomFont");
  }

  // 🎨 Choisir un fond aléatoire
  const randomBgPath =
    data.backgroundImages[Math.floor(Math.random() * data.backgroundImages.length)];
  const backgroundImage = await loadImage(randomBgPath);

  // 🖼️ Redimensionner le fond pour le faire rentrer en entier
  const imgAspect = backgroundImage.width / backgroundImage.height;
  const canvasAspect = cardWidth / cardHeight;

  let drawWidth, drawHeight, offsetX, offsetY;

  if (imgAspect > canvasAspect) {
    // Image trop large → adapter hauteur, et centrer horizontalement
    drawHeight = cardHeight;
    drawWidth = cardHeight * imgAspect;
    offsetX = -(drawWidth - cardWidth) / 2;
    offsetY = 0;
  } else {
    // Image trop haute → adapter largeur, et centrer verticalement
    drawWidth = cardWidth;
    drawHeight = cardWidth / imgAspect;
    offsetX = 0;
    offsetY = -(drawHeight - cardHeight) / 2;
  }

  ctx.drawImage(backgroundImage, offsetX, offsetY, drawWidth, drawHeight);

  // 🔥 Ajouter un effet flou sombre
  ctx.fillStyle = "rgba(0, 0, 0, 0.5)"; // Semi-transparent black for blur effect
  ctx.filter = "blur(10px)"; // Apply blur effect
  ctx.fillRect(0, 0, cardWidth, cardHeight);
  ctx.filter = "none"; // Reset filter for other elements

  // 🖼️ Charger la miniature
  const thumbnailImage = await loadImage(thumbnailURL);
  const padding = 20;
  const thumbnailSize = cardHeight - 2 * padding;

  // 🖼️ Affichage de la miniature à gauche avec coins arrondis
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(padding + 20, padding);
  ctx.arcTo(
    padding,
    padding,
    padding,
    padding + 20,
    20
  );
  ctx.arcTo(
    padding,
    cardHeight - padding,
    padding + 20,
    cardHeight - padding,
    20
  );
  ctx.arcTo(
    padding + thumbnailSize,
    cardHeight - padding,
    padding + thumbnailSize,
    cardHeight - padding - 20,
    20
  );
  ctx.arcTo(
    padding + thumbnailSize,
    padding,
    padding + thumbnailSize - 20,
    padding,
    20
  );
  ctx.closePath();
  ctx.clip();

  ctx.drawImage(
    thumbnailImage,
    padding,
    padding,
    thumbnailSize,
    thumbnailSize
  );
  ctx.restore();

  // 📝 Écriture des textes
  ctx.fillStyle = "#FFFFFF";
  ctx.font = fontPath ? "bold 35px 'CustomFont'" : "bold 35px Arial";
  ctx.textAlign = "left";
  ctx.textBaseline = "top";

  const textX = padding + thumbnailSize + 20;
  const maxWidth = cardWidth - textX - padding;

  let truncatedTitle = songTitle;
  while (ctx.measureText(truncatedTitle).width > maxWidth) {
    truncatedTitle = truncatedTitle.slice(0, -1);
  }
  if (truncatedTitle.length < songTitle.length) {
    truncatedTitle = truncatedTitle.slice(0, -3) + "...";
  }

  ctx.fillText(truncatedTitle, textX, padding + 20);

  ctx.fillStyle = "#FAD4A8";
  ctx.font = fontPath ? "25px 'CustomFont'" : "25px Arial";
  ctx.fillText(songArtist, textX, padding + 70);

  ctx.font = fontPath ? "20px 'CustomFont'" : "20px Arial";
  ctx.fillStyle = "#9A7D65";
  ctx.fillText(
    `Demandé par : ${trackRequester}`,
    textX,
    cardHeight - padding - 30
  );

  // 📊 Barre de progression
  const barHeight = 8;
  const barY = cardHeight - padding / 2 - barHeight;
  const barX = textX;
  const barWidth = cardWidth - textX - padding;

  // Barre de fond
  ctx.fillStyle = "#756450";
  ctx.fillRect(barX, barY, barWidth, barHeight);

  // Barre de progression réelle
  ctx.fillStyle = "#FAD4A8";
  ctx.fillRect(barX, barY, barWidth * progress, barHeight);

  return canvas.toBuffer("image/png");
}

module.exports = { dynamicCard };
