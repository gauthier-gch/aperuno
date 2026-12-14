# 🍹 apéruno

> **Le meilleur jeu d'alcool multijoueur.**

apéruno est un jeu de soirée multijoueur qui se joue **depuis le téléphone de
chaque joueur**. Un joueur crée un **salon**, les autres le rejoignent avec un
**code à 4 lettres**, et tout le monde partage la même partie **synchronisée en
temps réel** via Firebase Firestore. Pas d'installation, compte facultatif :
on ouvre le lien, on entre son prénom et sa photo (ou on se connecte), et
c'est parti.

🔞 **Réservé aux 18 ans et plus.** Le jeu met en scène la consommation d'alcool.
L'abus d'alcool est dangereux pour la santé — à consommer avec modération. Toutes
les gorgées peuvent être remplacées par une boisson sans alcool.

🌐 En ligne : **[aperuno.fr](https://aperuno.fr)**

---

## 🎲 Le principe

Une variante « soirée » du jeu de cartes classique : on enchaîne les tours, on
pose des cartes qui font **boire**, et des **mini-jeux** viennent pimenter la
partie. Trois ambiances :

- **Chill** — la version conviviale : on boit peu, mini-jeux à la cool.
- **Bar** — la version intermédiaire : grosses gorgées, mais ni shot ni cul
  sec (Patate chaude / Piraterie : un quart de verre).
- **Harr** — la version qui pique (culs secs, shots, mini-jeux plus intenses :
  roulette, cascade, shot russe…).
- **Premium** — l'hôte **compose lui-même le paquet** : réglettes pour le
  nombre de Jokers / +2 / +4 (de 0 à 5× la quantité classique), une
  réglette par mini-jeu (0 à 10) et le nombre de gorgées infligées au perdant
  d'un mini-jeu. Par défaut : jokers / relances du mode Harr et tous les
  mini-jeux. Les cartes gorgée/shot et Échange restent aux valeurs Harr.

Jusqu'à **15 joueurs** par salon.

## 📜 Les règles

- **Créer une partie** → tu choisis le mode (**Chill** / **Bar** / **Harr** / **Premium**),
  ton prénom et ta photo → tu obtiens un **code à 4 lettres** à partager.
- Les autres joueurs font **Rejoindre une partie** avec ce code.
- L'**hôte** (👑) choisit qui commence, puis lance la partie.
- À **chaque tour** : tu **pioches** d'abord une carte (obligatoire) — ou tu
  **récupères** la carte du dessus de la **défausse** —, puis tu **joues** une
  carte ou tu en **défausses** une de ton choix.
- Une **carte gorgée se distribue** : tu choisis le joueur qui boit. Il peut
  la **refuser** avec un **Joker** ou la **renvoyer** (+2 / +4) avec une
  **Relance**. (Les anciens Diables ont été retirés du jeu.)
- **Récupérer dans la défausse** : toutes les cartes, sauf les **mini-jeux** et
  les **échanges de main**, et chaque carte **une seule fois** par partie
  (sinon : « La carte a déjà été récupérée dans la partie »). Une carte non
  récupérable est affichée **grisée**.
- Comme on pioche *puis* on joue, pour **réduire sa main** il faut poser
  plusieurs cartes d'un coup ou jouer en réaction :
  - **cartes identiques empilées** (2 × « 2 gorgées » = 4 gorgées),
  - **Échange de main**,
  - ou se débarrasser d'un **Joker / Relance** joué en réaction.
- Le **perdant d'un mini-jeu boit** (et ne pioche plus).
- Premier à vider sa main → **victoire** 🏆.

On peut **rejoindre une partie en cours** (on reçoit 7 cartes, en fin d'ordre)
et l'hôte peut **passer le tour** d'un joueur absent. Si un joueur recharge la
page, il **revient automatiquement** dans son salon (le code est mémorisé
localement).

### 🚪 Joueur parti sans quitter le jeu

Quand quelqu'un s'absente sans fermer l'appli, plus rien ne doit bloquer la
table :

- **Passer son tour** ou **virer du salon** — touche l'avatar d'un joueur : tu
  peux sauter son tour ou le **retirer définitivement** du salon (ses cartes
  retournent dans la pioche). Il ne compte alors plus dans les gorgées ni les
  mini-jeux.
- **Gorgées prises** — si tu envoies une gorgée à quelqu'un d'absent,
  tu peux **valider toi-même** « gorgées prises » s'il n'a pas répondu au bout
  de 10 s (le temps de jouer son joker ou sa relance).
- **Débloquer un mini-jeu** — n'importe quel mini-jeu peut être **terminé**
  (avec ou sans perdant) via « ⚠️ Un joueur absent bloque le jeu ? », même si
  c'est le lanceur lui-même qui est parti.
- Les mini-jeux où **chaque joueur vote** (vote, poire, ville, « c'est un 10
  mais… ») se **valident automatiquement** dès que tout le monde a répondu.

> Tout l'aléatoire (dés, lettres, roulette, distances, désignation des perdants)
> est tiré **dans la transaction Firestore**, donc identique sur tous les
> téléphones — aucun écart d'affichage entre joueurs.

## 🕹️ Les mini-jeux

In-app (jouables directement dans l'appli) :

- 🎲 **Défi de dé** — table « face à face » : chacun attrape son dé 3D du doigt
  et le lance d'un glissement ; les deux dés roulent et atterrissent sur la même
  table, au même endroit sur tous les téléphones.
- 🗳️ **Vote secret** — on peut voter pour soi.
- 🔤 **Petit bac** — lettre modifiable, chrono synchronisé, catégorie Célébrité,
  réponses en tableau.
- 🍐 **Coupe la poire** — direction cible à reproduire au doigt.
- 🗺️ **Place la ville** — carte de France (fleuves et rivières) + 50 villes,
  zoom (pincer / ＋) pendant le placement et sur les résultats + classement.
- 🕵️ **Undercover** — avec un Mister White qui peut deviner le mot. Le lanceur
  coche d'abord les joueurs présents (3 minimum : à 3, pas de Mister White) ; chacun révèle son mot via un
  bouton. Élimination par vote secret (égalité : on tranche à l'oral, le
  lanceur désigne l'éliminé). Moins de 3 présents : manche annulée. Cartes retirées du paquet si la
  partie démarre à 2 joueurs.
- 🔟 **C'est un 10 mais…** — le lanceur boit la moyenne des écarts.
- 🔗 **Connexion** — un mot commun au décompte : les « connectés » boivent.
- 🔢 **Comptez-vous** (à l'oral) — tout le monde compte jusqu'au nombre de
  joueurs, un chiffre chacun, sans ordre : deux joueurs qui parlent en même
  temps boivent et on recommence à 1 ; celui qui dit le **dernier chiffre** boit.
- 🎡 **Roulette Harr**, 🥔 **Patate chaude** (build-up sonore + drop, un seul
  téléphone qu'on se passe), 🏴‍☠️ **La Piraterie** (20 coffres, une bombe cachée :
  on ouvre les coffres à tour de rôle sur un seul téléphone, celui qui déterre la
  bombe finit son verre), ⏱️ **chronos** (ni oui ni non, mot interdit,
  🐃 **le Buffalo** — bois de ta bonne main, tu finis ton verre !),
  👀 **le regard** (décompte à l'oral), ⚔️ **duels**.

### ✨ Mini-jeux éphémères

Selon la période de l'année, un mini-jeu saisonnier rejoint le paquet
(**4 cartes** en général, en **bleu clair** avec l'icône de la période en haut à droite).
Dans « Règles & mini-jeux », seuls les mini-jeux des périodes en cours apparaissent
(les périodes peuvent se chevaucher : New Year et Épiphanie du 2 au 10 janvier).

| Période | Dates | Mini-jeu |
| --- | --- | --- |
| 💘 Love Season | 5 → 20 février | **Cupidon** — choix secrets, les couples réciproques distribuent 3 |
| 🌸 Enfin le printemps | 8 → 25 mars | **Arrose la fleur** — un téléphone, la fleur finit par exploser |
| 🐣 Pâques | 26 mars → 26 avril | **Chasse aux œufs** — 10 œufs parmi 20 cachettes, 20 s, zoom au pincer |
| 🏖️ Été | 15 juin → 30 août | **Coup de soleil** (2 cartes) + **Place la plage** (2 cartes, 50 stations) |
| 🎒 Back to school | 1er → 20 septembre | **Interro surprise** — questions sur le lanceur, qui note les copies |
| 🎃 Spooky | 10 octobre → 14 novembre | **Évite les monstres** — train fantôme, 3 bifurcations |
| 🛍️ Black Friday | 15 → 30 novembre | **Black Friday** (3 cartes) — « 1 acheté = 1 offert » : pendant 10 min (chrono `BF : lanceur → joueur`), le joueur choisi boit à chaque fois que le lanceur boit |
| 🎄 Avent | 30 novembre → 25 décembre | **Calendrier de l'avent** (2 cartes) — maison de Noël à 24 cases, chacun ouvre une case et relève le défi ; calendrier tiré une fois par partie, identique pour tous, cases ouvertes conservées ; récap « qui fait quoi » en fin de tour |
| 🎅 Noël | 30 novembre → 25 décembre | **Secret Santa** (2 cartes) — chacun offre une carte de sa main (habillage de Noël de l'appli sur la même période) |
| 🎆 New Year | 26 décembre → 10 janvier | **Le compte à rebours** — appuyer pile au zéro (chiffres cachés sous 5) |
| 👑 Épiphanie | 2 → 15 janvier | **Galette des rois** — galette coupée en autant de parts que de joueurs ; chacun son tour (lanceur d'abord) choisit sa part sur son téléphone, jusqu'à trouver la fève : le roi / la reine distribue 5 gorgées et porte une couronne 👑 sur sa photo jusqu'à être détrôné |

Hors période, aucun mini-jeu éphémère n'apparaît (ni dans la pioche, ni
dans les règles, ni dans la composition Premium).

> 🧪 **Mode test** : passer `SEASONAL_TEST_ALL` à `true` dans
> `src/game/seasons.js` active **tous** les mini-jeux éphémères en même
> temps (désactivé en production).

## 🌍 Langues (FR / EN / ES)

Chaque téléphone choisit sa langue avec le **drapeau** à côté du profil
(français par défaut, mémorisé sur le téléphone). Un même salon peut mélanger
les langues : rien de traduit n'est écrit dans Firestore.

- Le **texte français est la clé** : `t("Terminer le tour")`,
  `t("Au tour de {name}", { name })`, `tn(n, "{n} gorgée", "{n} gorgées")`.
- Données (règles, questions, mots…) : marquées `N_("…")` à leur définition,
  affichées avec `t(valeur)`.
- Annonces partagées du moteur : messages `msg(modèle, params)` stockés tels
  quels, traduits par chaque téléphone (`tr(...)`) ; erreurs : `err(...)`.
- Traductions : `src/i18n/parts/*.en.json` / `*.es.json`, fusionnées dans
  `src/i18n/en.js` / `es.js` (chargés seulement si la langue est choisie) :

```bash
node scripts/i18n-merge.mjs   # fusionne les parts
node scripts/i18n-check.mjs   # clés manquantes / {paramètres} incohérents
```

- Les textes juridiques (CGU, confidentialité, mentions légales) et les pages
  SEO restent en français.

## 🗂️ Structure du repo

```
index.html                     → entrée Vite (icône, manifest PWA, balises d'aperçu)
firestore.rules                → règles de sécurité Firestore (à publier côté console)
vite.config.js                 → build Vite (base "/", noms de fichiers stables)
public/
  logo_aperuno.png             → icône d'app / écran d'accueil / aperçu au partage
  apple-touch-icon.png
  manifest.webmanifest         → manifeste PWA
  CNAME                         → domaine perso GitHub Pages (aperuno.fr)
src/
  main.jsx                     → montage React
  App.jsx                      → routing des écrans + toasts + garde anti-double-tap
  firebase.js                  → config Firebase + auth (session mémorisée) + identifiant appareil
  account.js                   → comptes (invité / Google / e-mail), profil, historique des parties
  me.js                        → identifiant stable de l'appareil (MYID)
  util.js                      → compression des photos de profil
  ErrorBoundary.jsx            → écran de secours en cas d'erreur React
  styles.css                   → thème festif (Marcellus + Montserrat)
  net/
    useRoom.js                 → abonnement temps réel + présence + actions (transactions)
  game/
    constants.js               → cartes, métadonnées mini-jeux, textes légaux
    deck.js                    → construction/mélange du paquet + génération du code de salon
    engine.js                  → reducer pur applyMove (toutes les règles + aléatoire)
    cities.js                  → 50 villes + 50 stations balnéaires + projection + tracé de la France
    seasons.js                 → périodes des mini-jeux éphémères (+ drapeau de test)
    seasonal.js                → données / règles pures des mini-jeux éphémères
  components/                  → Home, Rules, Forms, Account (profil, connexion), Lobby, GameTable, Win, common
  minigames/                   → Dice, Vote, PetitBac, Timer, Regard, Pear, City,
                                 Roulette, Patate, Piraterie, Imposteur, Duel, Dix,
                                 Connexion, Pear… + dispatcher (index.jsx)
apps-script/                   → script Google Apps Script du Sheet de suivi (Salons + Parties)
.github/workflows/deploy.yml   → build Vite + déploiement GitHub Pages
```

## 🛠️ Développement

Pré-requis : **Node.js 18+**.

```bash
npm install      # installer les dépendances
npm run dev      # lancer en local (http://localhost:5173)
npm run build    # build de production dans dist/
npm run preview  # prévisualiser le build
```

Pour tester **à plusieurs sur de vrais téléphones** sur ton Wi-Fi local :

```bash
npm run dev -- --host
```

puis ouvre l'URL « Network » (`http://192.168.x.x:5173`) sur chaque téléphone.

### Configuration Firebase

La config Firebase (`src/firebase.js`) contient des **clés publiques** côté
navigateur : c'est normal et sans danger, la sécurité vient des **règles
Firestore**. Pour repartir d'un projet Firebase neuf :

1. [Console Firebase](https://console.firebase.google.com) → **Ajouter un projet**.
2. **Build → Firestore Database → Créer une base** (mode production, région
   `europe-west`).
3. **Build → Authentication → Sign-in method** → active **Anonyme**,
   **Google** et **Adresse e-mail/Mot de passe** (comptes joueurs, voir
   plus bas). Dans **Authentication → Paramètres → Domaines autorisés**,
   vérifie que `aperuno.fr` est présent.
4. **Paramètres du projet → Tes applications → Web `</>`** → copie l'objet
   `firebaseConfig` dans `src/firebase.js`.
5. **Firestore Database → Règles** → colle le contenu de `firestore.rules`.
6. **Firestore Database → TTL** → crée une règle sur le champ **`expireAt`**
   pour chacun de ces groupes de collections : **`rooms`** et **`presence`**
   (salons inactifs depuis ~12 h), **`users`** et **`games`** (profils et
   historiques : 25 mois après la dernière visite pour un invité, 3 ans pour
   un compte — chaque visite repousse l'échéance de tout l'historique).
   Le nom du groupe se **tape à la main** : il n'apparaît dans la liste
   qu'une fois qu'un document existe.

### 👤 Comptes joueurs

- Chaque visiteur a un **uid Firebase** : invité = compte **anonyme**. On peut
  donc suivre les joueurs d'une soirée à l'autre, connectés ou non.
- **Se connecter** (Google ou e-mail + mot de passe) se fait depuis les
  formulaires Créer / Rejoindre ou depuis le profil (avatar en haut à droite,
  sur tous les écrans). Un invité qui crée son compte **garde son uid**
  (`linkWithPopup` / `linkWithCredential`) et donc son historique.
- La session est **mémorisée** par Firebase : pas besoin de se reconnecter.
  « Se déconnecter » repasse en invité.
- Prénom et photo du profil **pré-remplissent** les formulaires de partie
  (modifiables pour chaque partie). Un invité ne retrouve que son dernier
  prénom : **sa photo n'est jamais conservée** (règles Firestore à l'appui).
- **Historique** : `users/{uid}` (profil, `gamesPlayed`, `gamesWon`, dates) et
  `users/{uid}/games/{partie}` (mode, date, nb joueurs, finie, victoire). Une
  partie est enregistrée **dès son lancement**, pas à la fin. Rien n'est
  stocké sur l'alcool bu (donnée assimilable à de la santé).
- Depuis le profil : nombre de parties jouées, victoires, dernières parties,
  déconnexion, **suppression du compte** (ou des données d'invité).

### 📊 Suivi des salons et des parties (Google Sheet, optionnel)

Deux onglets dans le même Google Sheet :

- **`Salons`** — une ligne **à chaque partie lancée** (date/heure, code, mode,
  nombre de joueurs, pseudos, ID du salon — le même que dans `Parties` —,
  nombre de joueurs connectés à un compte), envoyée par l'appli côté **hôte uniquement**,
  une seule fois par salon. **RGPD : seuls les pseudos sont envoyés — jamais
  les photos.** Désactivé tant que `SHEET_WEBHOOK_URL` est vide.
- **`Parties`** (créé automatiquement) — une ligne **par salon, juste avant sa
  suppression** (12 h après la dernière activité) : code, date de création,
  mode, nombre total de joueurs (y compris arrivés en cours / virés), nombre
  de cartes piochées (= nombre de tours), partie finie (au moins un gagnant)
  + gagnant, manches lancées, début, fin et durée (du lancement à la fin),
  ID, **uid Firebase de tous les joueurs** (à relier à `users/{uid}`) et
  **uid des joueurs arrivés en cours de partie**. Les en-têtes manquants
  sont ajoutés automatiquement à un onglet existant.

> **Fin de partie (stats)** : dès qu'il s'écoule **10 min sans aucun coup**, la
> dernière activité avant ce trou marque la fin de la partie ; plus rien n'est
> compté ensuite, même si quelqu'un rejoue plus tard. Les stats sont calculées
> dans la transaction de chaque coup (`trackStats` dans `src/game/engine.js`)
> et stockées dans le champ `stats` du salon.

Comme le salon est supprimé par Firestore sans qu'aucun téléphone ne soit
connecté, l'onglet `Parties` est rempli par un **déclencheur horaire Apps
Script** qui lit les salons dans Firestore (avec ton compte Google) et logge
ceux qui expirent dans l'heure.

Mise en place (aucun serveur à héberger, tout passe par Google Apps Script) :

1. Crée un Google Sheet avec un onglet `Salons` et les en-têtes :
   `Date` · `Code` · `Mode` · `Nb joueurs` · `Joueurs` · `ID` · `Nb comptes`.
2. Dans le Sheet : **Extensions → Apps Script**, colle le contenu de
   [`apps-script/Code.gs`](apps-script/Code.gs) à la place du code existant.
3. **Paramètres du projet** (⚙️) → coche « Afficher le fichier manifeste
   appsscript.json » → dans `appsscript.json`, ajoute le bloc `oauthScopes`
   de [`apps-script/appsscript.json`](apps-script/appsscript.json).
4. Dans l'éditeur, sélectionne la fonction **`logEndedRooms`** → **Exécuter**
   → accepte les autorisations (le compte doit avoir accès au projet Firebase
   `aperuno-spahd`, par ex. en être propriétaire).
5. **Déclencheurs** (⏰) → **Ajouter un déclencheur** → fonction
   `logEndedRooms`, source « Déclencheur horaire », type « Minuteur
   (heures) », « Toutes les heures ».
6. Pour l'onglet `Salons` uniquement (si pas déjà fait) : **Déployer →
   Nouveau déploiement → Application Web** (« Exécuter en tant que : moi »,
   « Accès : tout le monde »), copie l'URL `…/exec` dans `SHEET_WEBHOOK_URL`
   (fichier `src/analytics.js`), puis redéploie l'appli.
   Après toute modification de `doPost` : **Déployer → Gérer les déploiements
   → ✏️ → Version : Nouvelle version → Déployer** (l'URL ne change pas).

### 💡 Formulaire de suggestions

Le bouton **« Suggérer une amélioration »** de l'accueil ouvre un formulaire
(message, prénom et e-mail facultatifs). Il est envoyé au **même web app** que
le suivi des salons (`event: "suggestion"`) : `doPost` ajoute une ligne dans
l'onglet `Suggestions` (créé automatiquement) d'un **Google Sheet dédié**
(son ID va dans `SUGGEST_SPREADSHEET_ID` de `Code.gs` ; vide → onglet du Sheet
de suivi) et envoie un mail à
`aperuno.app@gmail.com` (constante `SUGGEST_TO` de `Code.gs`) ; si le joueur
a laissé son e-mail, « Répondre » lui écrit directement. Anti-spam : champ
pot de miel + 30 suggestions / heure max.

Mise en place : crée le Sheet des suggestions (avec le même compte Google
que le script), colle son ID dans `SUGGEST_SPREADSHEET_ID`, recopie `Code.gs`
et les scopes de `appsscript.json` (`spreadsheets` — et non plus
`spreadsheets.currentonly`, nécessaire pour écrire dans un autre Sheet — et
`script.send_mail`), exécute une fonction une fois dans l'éditeur pour accepter
la nouvelle autorisation (envoi d'e-mails), puis **Déployer → Gérer les
déploiements → ✏️ → Nouvelle version**. Si l'envoi échoue côté réseau, le
formulaire propose un lien `mailto:` de secours.

> L'envoi `Salons` est « fire-and-forget » (`fetch` en `no-cors`) : il
> n'affiche jamais d'erreur au joueur et ne peut pas bloquer la partie. L'URL
> du web app est publique (visible dans le bundle) — n'y mets aucune donnée
> sensible ; au pire quelqu'un pourrait y insérer des lignes, sans lire le
> Sheet. Le déclencheur `Parties`, lui, tourne côté Google avec ton compte et
> ne lit que les champs utiles des salons (jamais les mains ni les photos).

## 🚀 Déploiement

Le site est déployé sur **GitHub Pages** avec un domaine perso (`aperuno.fr`,
fichier `public/CNAME`). Le workflow `.github/workflows/deploy.yml` build et
publie automatiquement `dist/` **à chaque push sur `main`**.

`vite.config.js` utilise `base: "/"` (site servi à la racine du domaine).

## 🔒 Sécurité & mentions légales

- Les écritures Firestore sont réservées aux **membres authentifiés** d'un salon
  (auth anonyme Firebase), la structure des documents est validée (mode, statut,
  ≤ 15 joueurs) et les salons **expirent automatiquement** (TTL 12 h).
- Une **porte d'âge** (déclaration de majorité sur l'honneur), des **CGU**, une
  **politique de confidentialité** (RGPD) et un rappel de **consommation
  responsable** sont intégrés à l'application.

> ⚠️ **Avant une mise en production commerciale**, voir les recommandations de
> durcissement (logique de jeu autoritaire côté Cloud Functions, App Check,
> restriction de la clé API par domaine, protection de la branche `main`).
