const { GlobalFonts } = require("@napi-rs/canvas");
const fs = require("fs");

async function fontRegister(fontPath, fontName) {
  if (!fs.existsSync(fontPath)) {
    throw new Error(`Le chemin de la police n'existe pas : ${fontPath}`);
  }

  try {
    const isRegistered = GlobalFonts.registerFromPath(fontPath, fontName);

    if (!isRegistered) {
      throw new Error(`Échec de l'enregistrement de la police : ${fontName}`);
    }

    return isRegistered;
  } catch (error) {
    throw new Error(`Erreur lors de l'enregistrement de la police depuis "${fontPath}": ${error.message}`);
  }
}

module.exports = { fontRegister };