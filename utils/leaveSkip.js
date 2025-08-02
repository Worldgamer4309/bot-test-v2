const recentlyKickedOrBanned = new Set();

function markAsHandled(userId) {
    recentlyKickedOrBanned.add(userId);
    setTimeout(() => recentlyKickedOrBanned.delete(userId), 10000); // expire après 10 sec
}

function isHandled(userId) {
    return recentlyKickedOrBanned.has(userId);
}

module.exports = {
    isHandled,
    markAsHandled,
    // autres fonctions si besoin
};
