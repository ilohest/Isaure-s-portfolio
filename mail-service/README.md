# Mail service (contact)

Petit service Node/Express + Nodemailer qui envoie par email les messages du
formulaire de contact. Remplace l'ancien pont **Firestore → Cloud Function**.
Le site statique POST sur `/api/contact` (reverse-proxié par Apache vers ce
service), qui envoie un mail via SMTP. **Aucun message n'est stocké.**

## Local
```bash
cd mail-service
npm install
cp .env.example .env   # renseigner SMTP_*
npm start              # écoute sur :8787, POST /api/contact
```

## Déploiement VPS (Apache + systemd)

1. Copier `mail-service/` sur le VPS (hors du dossier statique servi), ex.
   `/opt/isaure-mail/`, puis `npm install --omit=dev` et créer `.env`.

2. Service systemd `/etc/systemd/system/isaure-mail.service` :
   ```ini
   [Unit]
   Description=Isaure portfolio contact mail service
   After=network.target

   [Service]
   WorkingDirectory=/opt/isaure-mail
   EnvironmentFile=/opt/isaure-mail/.env
   ExecStart=/usr/bin/node server.js
   Restart=always
   User=www-data

   [Install]
   WantedBy=multi-user.target
   ```
   ```bash
   sudo systemctl enable --now isaure-mail
   ```

3. Reverse-proxy Apache (vhost du site) — proxifier `/api/contact` vers le
   service local (le reste du site reste servi en statique) :
   ```apache
   # a2enmod proxy proxy_http
   ProxyPass        /api/contact http://127.0.0.1:8787/api/contact
   ProxyPassReverse /api/contact http://127.0.0.1:8787/api/contact
   ```
   Puis `sudo systemctl reload apache2`.

Le formulaire (`ContactIsaure.vue`) appelle `fetch('/api/contact', …)` en
same-origin : aucune config CORS nécessaire dans ce cas.

## Monde « Les ingrédients du succès » (recettes partagées)

`ingredients.js` ajoute deux routes au même service, utilisées par
`public/playground/ingredients/` (sans elles, la page marche en mode local, sur
l'appareil du visiteur) :

- `GET  /api/ingredients` : ingrédients et recettes visibles ;
- `POST /api/ingredients/recipes` : ajoute une recette (et éventuellement de
  nouveaux ingrédients). Limites : 5 envois / 10 min / IP, 12 ingrédients, 500
  recettes, textes de 24 caractères.

**Ici, contrairement au formulaire de contact, des données sont stockées** (un
fichier JSON, `INGREDIENTS_FILE`, défaut `./data/ingredients.json`, à sauvegarder).
Pour modérer : mettre `"hidden": true` sur une recette ou un ingrédient dans ce
fichier, puis redémarrer le service.

Ajouter au vhost Apache, à côté de `/api/contact` :
```apache
ProxyPass        /api/ingredients http://127.0.0.1:8787/api/ingredients
ProxyPassReverse /api/ingredients http://127.0.0.1:8787/api/ingredients
```

## Support du thème Shopify « Socle »

`theme-support.js` : le formulaire de `public/themes/socle/support.html` poste sur
`/api/contact` avec `source = "socle-theme"`. Le service envoie alors un mail
« [Socle support] … » (magasin, version, sujet) et un accusé de réception propre au
support (réponse sous deux jours ouvrés). Le formulaire marche aussi sans
JavaScript : le service renvoie alors sur la page, avec `#sent` ou `#not-sent`.
Un champ piège invisible (`website`) écarte les robots.

Les deux pages viennent du dépôt du thème (`docs/index.html`, `docs/support.html`) :
les y modifier, puis les recopier ici.
