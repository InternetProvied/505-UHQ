# Guide d'hébergement

## 1. Créer le bot sur Discord

1. Va sur https://discord.com/developers/applications
2. **New Application** → donne un nom → **Create**
3. Onglet **Bot** → **Reset Token** → copie le token (`DISCORD_TOKEN`)
4. Active **SERVER MEMBERS INTENT** (obligatoire pour lockname et modération)
5. Onglet **OAuth2** → copie le **Client ID** (`CLIENT_ID`)

## 2. Inviter le bot sur ton serveur

1. Onglet **OAuth2** → **URL Generator**
2. Scopes : `bot`, `applications.commands`
3. Permissions bot :
   - Administrateur (recommandé)
   - ou : Gérer les salons, Gérer les rôles, Bannir, Expulser, Gérer les pseudos, Voir les journaux d'audit
4. Ouvre l'URL générée et ajoute le bot à ton serveur

## 3. Récupérer l'ID du serveur

1. Discord → Paramètres → Avancés → **Mode développeur** : ON
2. Clic droit sur ton serveur → **Copier l'identifiant du serveur** (`GUILD_ID`)

## 4. Configurer le fichier `.env`

Crée un fichier `.env` à la racine du projet :

```
DISCORD_TOKEN=ton_token_ici
CLIENT_ID=ton_client_id_ici
GUILD_ID=ton_serveur_id_ici
```

## 5. Build et lancement (PC / VPS)

```powershell
cd c:\Users\atove\Downloads\bot
npm install
npm run setup
npm start
```

- `npm run setup` = compile + enregistre les commandes slash sur Discord (à faire une fois, ou après modification des commandes)
- `npm start` = lance le bot en production

## 6. Hébergement 24/7

### Option A — VPS (OVH, Contabo, etc.) avec PM2

```bash
npm install
npm run setup
npm install -g pm2
pm2 start ecosystem.config.cjs
pm2 save
pm2 startup
```

Commandes utiles :
- `pm2 status` — voir si le bot tourne
- `pm2 logs discord-admin-bot` — voir les logs
- `pm2 restart discord-admin-bot` — redémarrer

### Option B — Railway / Render / Fly.io

| Variable        | Valeur              |
|-----------------|---------------------|
| `DISCORD_TOKEN` | Token du bot        |
| `CLIENT_ID`     | Client ID           |
| `GUILD_ID`      | ID du serveur       |

**Build command :** `npm install && npm run build && npm run deploy-commands`  
**Start command :** `npm start`

### Option C — Héberger sur ton PC (Windows)

Lance dans PowerShell :

```powershell
cd c:\Users\atove\Downloads\bot
npm start
```

Le bot s'arrête si tu fermes la fenêtre. Pour le laisser tourner, utilise PM2 ou un VPS.

## 7. Fichiers à uploader sur le serveur

Envoie ces dossiers/fichiers (pas besoin du dossier `src/` en production) :

```
bot/
├── dist/           ← code compilé
├── package.json
├── package-lock.json
├── ecosystem.config.cjs
└── .env            ← à créer sur le serveur (ne jamais partager)
```

Puis sur le serveur :

```bash
npm install --omit=dev
npm run deploy-commands
npm start
```

## 8. Vérifier que ça marche

1. Le terminal affiche : `✅ Bot connecté en tant que TonBot#1234`
2. Sur Discord, tape `/` — les commandes apparaissent
3. Configure les tickets : `/ticket setup`

## Dépannage

| Problème | Solution |
|----------|----------|
| Commandes slash absentes | Relance `npm run deploy-commands` |
| Bot hors ligne | Vérifie le token dans `.env` |
| Lockname ne marche pas | Active **Server Members Intent** |
| Permission denied | Remonte le rôle du bot au-dessus des autres |
