# Bot Discord Admin (TypeScript)

Bot Discord réservé au **propriétaire du serveur** (couronne 👑) avec gestion de tickets, modération et protections anti-abus.

## Fonctionnalités

| Commande | Description |
|----------|-------------|
| `/ticket setup` | Configure le panneau de tickets |
| `/ticket close` | Ferme le ticket actuel |
| `/total` | Statistiques (tickets, locknames) |
| `/ban` | Bannir un membre (max 4/jour) |
| `/kick` | Expulser un membre (max 4/jour) |
| `/addrole` | Ajouter un rôle |
| `/lockchannel` | Verrouiller un salon |
| `/unlockchannel` | Déverrouiller un salon |
| `/dm` | Envoyer un MP à un utilisateur |
| `/lockname` | Imposer et verrouiller un pseudo |
| `/unlockname` | Retirer le verrouillage de pseudo |
| `/message` | Envoyer un message dans un salon |

### Protection modération

- Maximum **4 bans** et **4 kicks** par jour par modérateur
- Si la limite est dépassée, le bot **retire le rôle le plus haut** du modérateur
- Surveillance via les logs d'audit (actions Discord natives) + limites sur les commandes slash

### Lockname

Quand un pseudo est verrouillé, toute tentative de changement est automatiquement annulée.

## Installation

1. Créez une application sur [Discord Developer Portal](https://discord.com/developers/applications)
2. Activez les intents **Server Members** et **Message Content** (si besoin)
3. Invitez le bot avec les permissions : `Administrator` (recommandé) ou au minimum `Manage Channels`, `Manage Roles`, `Ban Members`, `Kick Members`, `Manage Nicknames`, `Manage Channels`

```bash
npm install
cp .env.example .env
# Remplissez DISCORD_TOKEN, CLIENT_ID, GUILD_ID
npm run deploy-commands
npm run dev
```

## Variables d'environnement

```
DISCORD_TOKEN=   # Token du bot
CLIENT_ID=       # ID de l'application
GUILD_ID=        # ID de votre serveur
```

## Production

```bash
npm run build
npm start
```
