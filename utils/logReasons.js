const reasons = new Map();

function setReason(guildId, userId, action, reason) {
    // Enregistre la raison telle qu’elle est reçue
    // Pas de fallback ici, c’est la commande qui doit fournir la bonne raison
    reasons.set(`${guildId}:${userId}:${action}`, reason);
}

function getReason(guildId, userId, type) {
    const key = `${guildId}:${userId}:${type}`;
    const reason = reasons.get(key);
    reasons.delete(key);
    return reason;
}

module.exports = { setReason, getReason };