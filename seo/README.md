# SEO & GEO d'apéruno

Comment le référencement d'apéruno fonctionne, et ce qu'il faut faire de son côté.

## 1. Vue d'ensemble

L'appli (React) est une page unique : Google et les IA y voient peu de texte.
Tout le référencement passe donc par des **pages HTML statiques** générées au
build par `seo/pages.js` (plugin Vite), rapides et lisibles sans JavaScript.

```
/                                   accueil (index.html : texte + liens statiques)
/regles/                            règles d'apéruno            ← cible « jeu à boire en ligne »
/mini-jeux/                         liste des 26 mini-jeux
/mini-jeux/<jeu>/                   page générique OU page pilier (seo/pillars/)
/mini-jeux/<jeu>/<article>/         articles satellites (seo/articles/)
/guides/                            index de tous les guides
/sitemap.xml                        plan du site pour Google / Bing
/llms.txt                           plan du site pour les assistants IA
```

### Pages piliers et satellites (topic clusters)

Pour chaque grand jeu : **une page pilier** (règles complètes, ~1 200-1 600 mots,
à l'URL du jeu) et **des articles satellites**, chacun sur une recherche
différente (idées, astuces, variantes…). Le maillage est automatique :

- pilier → section « 📚 Nos guides » vers tous ses articles ;
- article → encadré « Les règles complètes » vers le pilier, « Dans la même
  série » vers le pilier et les autres articles, « D'autres jeux de soirée »
  vers les autres piliers ;
- `/guides/`, la nav (« Guides ») et le pied de page relient le tout ;
- le build **échoue** si une page lie une URL interne qui n'existe pas
  (ex. un article pas encore publié).

### Ce que chaque page contient pour Google et les IA

- `<title>` et meta description travaillés, URL canonique, Open Graph ;
- JSON-LD : `BreadcrumbList`, `Article` (auteur, éditeur, `datePublished`,
  `dateModified`), `FAQPage` sur les piliers et articles ;
- définition / réponse directe dès la première phrase, intertitres formulés
  comme des recherches, listes et tableaux : facile à citer pour une IA ;
- sitemap : `lastmod` uniquement avec de vraies dates.

### Ligne éditoriale alcool

Pas de « jeu à boire » dans les titres, h1, descriptions et intros des
mini-jeux et guides : on parle de **jeu de soirée / d'apéro**. La version
« gorgée » est présentée comme une variante, toujours avec l'option sans
alcool. « jeu à boire » reste assumé sur l'accueil et `/regles/` (c'est le
produit, et un mot-clé important). La balise `rating=adult` a été retirée :
elle faisait masquer l'accueil par SafeSearch.

## 2. Publication échelonnée (automatique)

Chaque pilier / article a une date `published`. Le build n'émet que les
contenus dont la date est atteinte (heure de Paris) ; avant, la page mini-jeu
générique reste en place. Le workflow `deploy.yml` **reconstruit le site chaque
matin vers 6 h** : il n'y a rien à faire, les contenus sortent seuls.

| Date de sortie | Lot | Pages |
|---|---|---|
| 13 déc. 2026 | Undercover (pilier) | déjà en ligne |
| 14 déc. 2026 | Undercover : idées de mots, astuces pour gagner, Mister White | 3 |
| 5 janv. 2027 | Petit bac : pilier + catégories, prénoms lettres difficiles, réponses par lettre | 4 |
| 19 janv. 2027 | La valise : pilier + idées d'objets, astuces mémoire | 3 |
| 2 févr. 2027 | Le 21 : pilier + idées de règles, stratégie | 3 |
| 16 févr. 2027 | Jeu du doigt : pilier + variantes, astuces | 3 |
| 2 mars 2027 | Le Buffalo : pilier + variantes, sans alcool | 3 |
| 16 mars 2027 | Shot russe : pilier + sans alcool, pokerface | 3 |

Commandes utiles :

```bash
npm run build                          # ce qui est publié aujourd'hui
SEO_DATE=2099-01-01 npm run build      # prévisualiser TOUT le contenu futur
SEO_DATE=2027-01-05 npm run build      # le site tel qu'il sera à cette date
```

Le build affiche « SEO : X/23 contenus publiés au <date> ».

**Ajouter un contenu** : copier un fichier de `seo/pillars/` ou
`seo/articles/` (format et règles de rédaction : `seo/GUIDE-REDACTION.md`),
changer `published`, lancer le build. **Modifier** un contenu : mettre à jour
`updated` (la date s'affiche et part dans le sitemap).

## 3. Marche à suivre côté Google Search Console (GSC)

### Une seule fois, après le merge

1. Vérifier le déploiement : onglet **Actions** de GitHub, le workflow
   « Deploy to GitHub Pages » doit être vert. Ouvrir
   `https://aperuno.fr/sitemap.xml` et `https://aperuno.fr/guides/`.
2. GSC → **Sitemaps** → soumettre à nouveau `sitemap.xml` (Google le relira
   ensuite tout seul régulièrement).
3. **Bing Webmaster Tools** (bing.com/webmasters) → « Importer depuis Google
   Search Console » → soumettre le sitemap. Important pour le GEO : l'index Bing
   alimente la recherche de ChatGPT et Copilot.

### À chaque date de sortie (tableau ci-dessus)

1. Le matin, vérifier qu'une nouvelle page répond (ex.
   `https://aperuno.fr/mini-jeux/petit-bac/`) et que le run quotidien est vert
   dans **Actions** ; sinon cliquer « Run workflow ».
2. GSC → **Inspection de l'URL** → coller l'URL du pilier → « Tester l'URL
   en ligne » → **Demander l'indexation**. Refaire pour chaque article du lot
   (le quota, une dizaine par jour, suffit).
3. Noter la date du lot (tableur ou annotation GSC) pour lire les courbes.

### Suivre l'impact (2 à 6 semaines par lot)

- GSC → **Performances** → Nouveau filtre → **Page** contient
  `/mini-jeux/petit-bac/` → onglet **Requêtes** : voir les recherches qui font
  apparaître le jeu. Activer **Position moyenne** en plus de clics et
  impressions : avec ces volumes, la position et les impressions bougent avant
  les clics.
- Comparer « 28 jours avant / après » la date du lot (menu Date → Comparer).
- GSC → **Pages** : vérifier que les nouvelles URL passent en « Indexée ».
  « Détectée / explorée, actuellement non indexée » est normal les premiers
  jours ; si ça dure plus de 3 semaines, renforcer la page et redemander.
- Les requêtes qui apparaissent sans clic = idées des prochains articles.

### Points d'attention

- GitHub suspend les workflows planifiés après **60 jours sans activité** sur
  le dépôt : un commit de temps en temps suffit à les garder actifs. Si les
  pages ne sortent pas, vérifier l'onglet Actions.
- Le GEO se joue aussi hors du site : être cité sur Reddit, des forums, des
  articles « meilleures applis de jeux de soirée » pèse beaucoup pour les IA.
