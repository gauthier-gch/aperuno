# Cahier des charges rédaction SEO/GEO — apéruno (aperuno.fr)

apéruno est un jeu de cartes multijoueur en ligne, gratuit, sans installation, joué sur le téléphone de chaque joueur (3 à 15 joueurs). Des cartes "Jeu" déclenchent une vingtaine de mini-jeux de soirée. Modes : Chill, Bar, Harr (le plus intense), Premium (paramétrable). Public 18+. Le perdant d'un mini-jeu boit en général une gorgée, mais TOUTES les gorgées peuvent être remplacées par une boisson sans alcool.

Repo : /home/user/aperuno. Exemple de référence à lire avant d'écrire (ton, format, structure, classes CSS) : /home/user/aperuno/seo/pillars/undercover.js

## Formats de fichiers (JavaScript ES module, UTF-8)

### Page pilier : seo/pillars/<nomFichier>.js
```js
export const <nomExport> = {
  id: "<id du mini-jeu>",            
  published: "AAAA-MM-JJ",           
  updated: "AAAA-MM-JJ",             // = published
  title: "...",                       // balise <title>, 50-65 caractères, finit par " | apéruno"
  description: "...",                 // meta description, 140-158 caractères
  h1: "...",
  lead: "...",                        // HTML inline, 1er paragraphe : DÉFINITION nette ("X est un jeu de ... qui se joue de N à M joueurs ...")
  body: `...`,                        // HTML (template literal)
  faq: [{ q: "...", a: "..." }, ...], // 5 à 7 questions, réponses en TEXTE BRUT (pas de HTML), 1-3 phrases
};
```
Plan type d'une page pilier (1200-1600 mots au total) : en bref (fiche : joueurs, durée, matériel, autres noms) · règles classiques (déroulé) · qui perd/gagne · variantes · astuces · section finale "📱 Jouer à <jeu> dans apéruno" (uniquement des faits vérifiés dans le code : src/game/constants.js, src/game/engine.js) avec liens vers / et /mini-jeux/ et vers tes articles satellites.

### Article satellite : seo/articles/<idJeu>-<slug>.js
```js
export default {
  game: "<id du mini-jeu>",
  slug: "<slug-url>",                 
  published: "AAAA-MM-JJ", updated: "AAAA-MM-JJ",
  title: "...", description: "...", h1: "...",
  lead: "...",                        // HTML inline, répond directement à la question de l'article dès la 1re phrase
  body: `...`,
  faq: [ ... ],                        // 3 à 5 questions, texte brut
};
```
Article : 900-1500 mots (une liste d'idées peut aller jusqu'à 2500). Intention de recherche DIFFÉRENTE de la page pilier : ne recopie pas les règles, renvoie vers la page pilier pour ça.

## HTML autorisé dans lead/body
Uniquement : `<h2>` (avec un emoji en tête, comme l'exemple), `<h3>`, `<p>`, `<ul><li>`, `<ol><li>`, `<table><thead><tbody><tr><th><td>`, `<strong>`, `<em>`, `<u>`, `<a href="...">`, et `<div class="panel">…</div>` pour encadrer les blocs. Pas de h1 dans body, pas de style inline, pas d'images, pas de scripts. Échapper `&` en `&amp;`. Pas de backtick ni de `${` dans le texte.

## Liens internes (TRÈS IMPORTANT : un lien vers une page non publiée casse le build)
Autorisés UNIQUEMENT :
- `/`, `/regles/`, `/mini-jeux/`
- pages des jeux : /mini-jeux/undercover/ /mini-jeux/petit-bac/ /mini-jeux/jeu-du-doigt/ /mini-jeux/la-valise/ /mini-jeux/le-21/ /mini-jeux/le-buffalo/ /mini-jeux/shot-russe/ /mini-jeux/ni-oui-ni-non/ /mini-jeux/mot-interdit/ /mini-jeux/categorie/ /mini-jeux/c-est-un-10-mais/ /mini-jeux/vote-secret/ /mini-jeux/cascade/ /mini-jeux/le-chanteur/ /mini-jeux/duel-de-regard/ /mini-jeux/patate-chaude/
- les articles de TON jeu uniquement : /mini-jeux/<slugJeu>/<slugArticle>/. Jamais les articles d'un autre jeu.
Toujours au moins : la page pilier ↔ chacun de ses satellites, et chaque satellite → la page pilier dans les premiers paragraphes. Les liens « voir aussi » sont ajoutés automatiquement en bas de page : inutile d'en faire une section.

## Optimisé pour Google ET pour les IA (GEO)
- Définition / réponse directe dans la première phrase. Phrases autoportantes, citables hors contexte.
- Intertitres formulés comme les recherches réelles ("Comment jouer à…", "Combien de joueurs…", "Idées de…").
- Listes, tableaux, étapes numérotées, chiffres concrets (joueurs, durée).
- Mots-clés naturels : nom du jeu + variantes de nom + "règles", "jeu de soirée", "entre amis", "apéro". Pas de bourrage.
- Français naturel, tutoiement possible dans les astuces, ton complice mais clair. Pas de remplissage, pas de "Dans cet article nous allons voir".

## Alcool : discrétion (éviter le filtrage)
- Jamais "jeu à boire" ni "jeu d'alcool" dans title, h1, description, lead. Préférer "jeu de soirée", "jeu d'apéro", "entre amis".
- Présenter les règles avec un gage / point / gorgée neutre ; la version "apéro" en variante, toujours avec option sans alcool.
- Pour les jeux intrinsèquement alcoolisés (Buffalo, Shot russe) : les présenter comme règles/défis de soirée, proposer en priorité des versions SANS alcool, rappeler la modération sobrement, ne jamais encourager l'excès ou le cul-sec (tu peux décrire factuellement la règle apéruno). Pas de contenu sur la conduite, les mineurs, etc. sauf rappel 18+.

## Exactitude
- N'invente aucune statistique, étude, citation, date historique, ni origine. Si une origine est incertaine : "on raconte que…", ou n'en parle pas.
- Les faits apéruno : UNIQUEMENT ceux vérifiés dans le code (règle du jeu dans src/game/constants.js). N'invente pas de fonctionnalité.
- Ne prétends à aucune affiliation avec une marque (ex. l'appli "Undercover").
- Pas de faux avis, pas de "nos lecteurs adorent".

## Vérification avant de rendre
Pour chaque fichier : `cd /home/user/aperuno && node -e 'import("./seo/<chemin>.js").then(m=>{const o=m.default||Object.values(m)[0];console.log(o.title.length,o.description.length,(o.lead+o.body).replace(/<[^>]+>/g," ").split(/\s+/).filter(Boolean).length)})'` — doit s'exécuter sans erreur ; vérifie longueurs title/description et nombre de mots.


