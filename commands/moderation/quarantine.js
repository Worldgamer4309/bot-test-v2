const { SlashCommandBuilder, EmbedBuilder, PermissionsBitField, PermissionFlagsBits } = require('discord.js');
const QuarantineConfig = require('../../models/quarantine/quarantineConfig');
const UserQuarantine = require('../../models/quarantine/userQuarantine');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('quarantine')
        .setDescription('Gérer le système de quarantaine.')
        .setDefaultMemberPermissions(PermissionsBitField.Flags.ManageGuild)
        .addSubcommand(subcommand =>
            subcommand.setName('add')
                .setDescription('Mettre un utilisateur en quarantaine.')
                .addUserOption(option => 
                    option.setName('user')
                        .setDescription('Utilisateur à mettre en quarantaine')
                        .setRequired(true))
                .addStringOption(option =>
                    option.setName('reason')
                        .setDescription('Raison de la mise en quarantaine')
                        .setRequired(false))
        )
        .addSubcommand(subcommand =>
            subcommand.setName('remove')
                .setDescription('Libérer un utilisateur de la quarantaine.')
                .addUserOption(option => 
                    option.setName('user')
                        .setDescription('Utilisateur à libérer de la quarantaine')
                        .setRequired(true))
        ),

        // ✅ PROPRIÉTÉ AJOUTÉE
        // Mettez ceci à 'true' si la commande ou l'une de ses sous-commandes
        // ne doit fonctionner que sur un serveur.
        // Pour /bot, 'false' est correct car tout peut fonctionner en MP.
        guildOnly: true,

        // ✅ PROPRIÉTÉ AJOUTÉE
        // Votre handler 'interactionCreate' utilise les catégories, il est donc bon de la définir.
        category: 'bot',
  
    async execute(interaction) {
        await interaction.deferReply({ ephemeral: true });
        
        const subcommand = interaction.options.getSubcommand();
        const target = interaction.options.getUser('user');
        const member = interaction.guild.members.cache.get(target.id);
        const guildId = interaction.guild.id;


        const userId = interaction.user.id;
        const guild = interaction.guild;

        const config = await QuarantineConfig.findOne({ guildId });
        if (!config || !config.quarantineEnabled) {
            return interaction.editReply({ content: '🚨 Le système de quarantaine n\'est pas activé.' });
        }


        if (subcommand === 'add') {
            const reason = interaction.options.getString('reason') || 'Aucune raison fournie';
            const quarantineRole = interaction.guild.roles.cache.get(config.quarantineRoleId);
            if (!quarantineRole) return interaction.editReply({ content: '🚨 Le rôle de quarantaine est introuvable.' });

            // Store user's previous roles
            const userRoles = member.roles.cache.map(role => role.id);
            await member.roles.set([quarantineRole]);

            // Save to database
            await UserQuarantine.findOneAndUpdate(
                { userId: target.id, guildId },
                { isQuarantined: true, quarantinedAt: new Date(), reason },
                { upsert: true }
            );

            config.userRoles.set(target.id, userRoles);
            await config.save();

            // Send DM to user
            const dmEmbed = new EmbedBuilder()
                .setTitle('🚨 Vous avez été mis en quarantaine')
                .setDescription(`Vous avez été placé en quarantaine dans **${interaction.guild.name}**.`)
                .addFields({ name: 'Raison', value: reason })
                .setColor('#ff0000')
                .setTimestamp();

            try {
                await member.send({ embeds: [dmEmbed] });
            } catch (error) {
                console.log(`❌ Échec de l'envoi du message privé à ${target.tag}. L'utilisateur a peut-être désactivé ses messages privés.`);
            }

            interaction.editReply({ content: `🚨 **${target.tag}** a été mis en quarantaine pour la raison suivante : **${reason}**` });
        } 
        
        else if (subcommand === 'remove') {
            const userQuarantine = await UserQuarantine.findOne({ userId: target.id, guildId });

            if (!userQuarantine || !userQuarantine.isQuarantined) {
                return interaction.editReply({ content: '🚨 Cet utilisateur n’a pas été mis en quarantaine par le système.' });
            }

            // ✅ Update user status in database BEFORE removing roles
            await UserQuarantine.findOneAndUpdate(
                { userId: target.id, guildId },
                { isQuarantined: false }
            );

            // Retrieve stored role IDs
            const previousRoleIds = config.userRoles.get(target.id) || [];
            const validRoles = previousRoleIds
                .map(roleId => interaction.guild.roles.cache.get(roleId))
                .filter(role => role);

            // ✅ Remove Quarantine Role BEFORE Restoring Roles
            const quarantineRole = interaction.guild.roles.cache.get(config.quarantineRoleId);
            if (quarantineRole) {
                await member.roles.remove(quarantineRole);
            }

            if (validRoles.length > 0) {
                await member.roles.set(validRoles);
            }

            // ✅ Remove from stored role data
            config.userRoles.delete(target.id);
            await config.save();

            // Send DM to user
            const dmEmbed = new EmbedBuilder()
                .setTitle('✅ Vous avez été libéré de la quarantaine')
                .setDescription(`Vous avez été libéré de la quarantaine sur **${interaction.guild.name}**.`)
                .setColor('#ff00ff')
                .setTimestamp();

            try {
                await member.send({ embeds: [dmEmbed] });
            } catch (error) {
                console.log(`❌ Échec de l’envoi du message privé à ${target.tag}. Il est possible que ses MP soient désactivés.`);
            }

            interaction.editReply({ content: `✅ **${target.tag}** a été libéré de la quarantaine et ses rôles précédents ont été restaurés.` });
        }
    }
};
