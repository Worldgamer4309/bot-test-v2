const { EmbedBuilder } = require('discord.js');
const wait = require('node:timers/promises').setTimeout;

module.exports = {
    name: 'hack',
    description: 'Pirate l’utilisateur mentionné. "C’est faux donc pas d’inquiétude."',
    async execute(message, args) {
        if (!message.guild) {
            return message.reply('❌ Cette commande n’est disponible que sur un serveur.');
        }

        const target = message.mentions.users.first();

        if (!target) {
            return await message.reply({ content: '**Merci de mentionner un utilisateur à pirater !**' });
        }

        const initialReply = await message.channel.send({ content: `Lancement du processus de piratage de **${target.tag}**...` });

        await simulateHackingProcess(message, target, initialReply);
    }
};

async function simulerPiratage(message, target, initialReply) {
    await wait(2500);
    await initialReply.edit({ content: `Lancement du processus de piratage de **${target}**...` });
    await wait(2500);
    await initialReply.edit({ content: `Installation d’une application sur les appareils de **${target}**...` });
    await wait(2500);
    await initialReply.edit({ content: `Récupération du mot de passe et de l'identifiant des appareils de **${target}**...` });
    await wait(2500);
    await initialReply.edit({ content: `Vol de la carte bancaire de **${target}**...` });
    await wait(2500);
    await initialReply.edit({ content: `Piratage de l’ordinateur et du Wi-Fi de **${target}**...` });
    await wait(2500);
    await initialReply.edit({ content: `Récupération de l’emplacement, du nom, des mots de passe et des informations personnelles de **${target}**...` });
    await wait(2500);
    await initialReply.edit({ content: `Exposition des données personnelles, carte bancaire et Wi-Fi de **${target}**...` });
    await wait(3000);
    await initialReply.edit({ content: `Mission accomplie ! J’ai piraté les appareils de **${target}** et tout exposé !` });
    
    const devicePassword = generateRandomFromArray([
        `${target.tag}845!!`,
        `1234567890`,
        `sg457DS3Sd`,
        `${target.username}?!02`,
        `Motdepasse123`,
        `5239563`,
        `DonkeyJaune24`
    ]);

    const id = generateRandomFromArray([
        "1234567890",
        "0987654321",
        "5432167890",
        "4673456783",
        "1295674377",
        "2364784236",
        "7985644738",
        "6543210987",
        "9876543210",
        "8765432109"
    ]);

    const wifiName = generateRandomFromArray([
        "SKY485hd3",
        "TFGS36H75",
        "SKY295GH9",
        "EE23HGD64",
        "TG67J5G43",
        "SKY11LLS4",
        "EEKF45H54",
        "SKY99FH34",
        "TFGS68H23",
        "SKY22GH77"
    ]);

    const wifiPassword = generateRandomFromArray([
        "Tgs35Jf4",
        "Jg5Hf4J5",
        "Hltg567h",
        "FFjj3j36",
        "Pp5Jg5J5",
        "34PoImmf",
        "Qgr34671",
        "Klo75Rt2",
        "Bg45Fy67",
        "Mn89Ds32"
    ]);

    const location = generateRandomFromArray([
        "9 Allée des Saules\nBrookfield",
        "25 Impasse des Châtaigniers\nHazelton",
        "6 Rue des Cerisiers\nOrchardville",
        "38 Rue de l'Érable\nGlenwood",
        "12 Avenue des Cèdres\nPinehurst",
        "17 Rue du Bouleau\nOaktown",
        "29 Rue des Ormes\nAshville",
        "4 Crête des Pins\nWoodville",
        "8 Terrasse Chêneval\nMaplewood",
        "21 Rive des Saules\nRiverside",
        "15 Vue sur la Rivière\nWillowbrook",
        "7 Avenue des Chênes\nBirchville",
        "42 Rue des Pins\nMapleton",
        "30 Avenue du Chêne\nParkdale"
    ]);

    const passwords = generateRandomFromArray([
        `Ghd46zh1 \nHltg567h \nAdmin \nMotdepasse123 \n${target.tag}845!!`,
        `Motdepasse \nJg5Hf4J5 \n12345 \nFFjj3j36 \nPp5Jg5J5`,
        `Admin \nHltg567h \nMotdepasse123 \n34PoImmf \nQgr34671`,
        `DonkeyJaune24 \nSKY11LLS4 \nEEKF45H54 \n2364784236 \n7985644738`,
        `CeleryStick23 \n34Jan2005 \nPass75 \nHltg567h \nAdmin0355`,
        `01052005 \nJanuary2001 \n${target.tag}123 \nMotdepasse123 \n21${target.tag}2005`,
        `^%$#^&* \nKlff4563d \nMotdepasse55 \n${target.tag}2255 \nAdmin1234`
    ]);

    const email = generateRandomFromArray([
        `${target.tag}69@gmail.com`,
        `${target.tag}420@hotmail.com`,
        `${target.username}123@yahoo.com`,
        `${target.tag}69420@outlook.com`,
        `${target.tag}2001@icloud.com`,
        `${target.tag}69@discord.com`
    ]);

    const dob = generateRandomFromArray([
        "31/02/2005",
        "12/04/2001",
        "23/05/2000",
        "01/01/2001",
        "21/05/2005",
        "05/05/2005",
        "01/01/2005",
        "15/03/2002",
        "09/08/2003",
        "28/11/2004"
    ]);

    const creditCard = generateRandomFromArray([
        "Carte Bancaire : 1234 5678 9101 1121 \nDate d'expiration : 12/25 \nCVV: 123",
        "Carte Bancaire : 4321 8765 1098 2111 \nDate d'expiration : 11/26 \nCVV: 321",
        "Carte Bancaire : 5678 1234 2111 1098 \nDate d'expiration : 10/27 \nCVV: 456",
        "Carte Bancaire : 8765 4321 1211 9876 \nDate d'expiration : 09/28 \nCVV: 789",
        "Carte Bancaire : 9876 5432 2111 8765 \nDate d'expiration : 08/25 \nCVV: 654",
        "Carte Bancaire : 6543 2109 1112 5432 \nDate d'expiration : 07/27 \nCVV: 987",
        "Carte Bancaire : 3210 9876 2111 2345 \nDate d'expiration : 06/26 \nCVV: 321",
        "Carte Bancaire : 1357 2468 9753 8642 \nDate d'expiration : 05/23 \nCVV: 246",
        "Carte Bancaire : 2468 1357 8642 9753 \nDate d'expiration : 04/24 \nCVV: 135",
        "Carte Bancaire : 9753 8642 2468 1357 \nDate d'expiration : 03/25 \nCVV: 975"
    ]);

    const embed = new EmbedBuilder()
        .setAuthor({ iconURL: message.client.user.displayAvatarURL({ dynamic: true}), name: `${message.client.user.username} Système de Piratage` })
        .setColor('#0099ff')
        .setTitle(`**${target.tag}** Tu es fini...`)
        .addFields(
            { name: `> Mot de passe de l'appareil :`, value: `\`\`Mot de passe : ${devicePassword}\`\`` , inline: true},
            { name: `> Identifiant :`, value: `\`\`ID: ${id}\`\``, inline: true },
            { name: `> Wi-Fi et mot de passe :`, value: `\`\`Nom Wi-Fi : ${wifiName} \nMot de passe : ${wifiPassword}\`\``, inline: true },
            { name: `> Localisation :`, value: `\`\`${location}\`\``, inline: true },
            { name: `> Nom :`, value: `\`\`Nom : ${target.tag} \nUtilisateur : ${target.username}\`\`` , inline: true},
            { name: '> Mot de passe(s) :', value: `\`\`${passwords}\`\``, inline: true },
            { name: `> Informations personnelles :`, value: `\`\`Nom : ${target.tag} \nUtilisateur : ${target.username} \nEmail : ${email} \nDate de naissance : ${dob}\`\``, inline: true },
            { name: `> Carte bancaire :`, value: `\`\`${creditCard}\`\`` , inline: true}
        )
        .setFooter({ text: `Piraté par ${message.author.tag}` })
        .setTimestamp()
        .setThumbnail(target.avatarURL());

    await initialReply.edit({ content: '', embeds: [embed] });
}

function generateRandomFromArray(array) {
    return array[Math.floor(Math.random() * array.length)];
}
