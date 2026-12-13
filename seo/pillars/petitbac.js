/* =========================================================================
   Page pilier : Petit bac (/mini-jeux/petit-bac/)
   Guide complet : règles classiques, tirage de la lettre, catégories,
   calcul des points, contestations, variantes, astuces, FAQ.
   Le corps est en HTML (balises simples), la FAQ alimente aussi le JSON-LD
   FAQPage. Mettre à jour `updated` à chaque modification du contenu.
   ========================================================================= */

export const petitbac = {
  id: "petitbac",
  published: "2026-12-13",
  updated: "2026-12-13",
  title: "Petit bac : règles, catégories et calcul des points | apéruno",
  description: "Règles du petit bac (jeu du baccalauréat) : tirage de la lettre, catégories classiques, chrono ou « stop », calcul des points, contestations et variantes.",
  h1: "Petit bac : règles du jeu, catégories et calcul des points",
  lead: "Le <strong>petit bac</strong> est un jeu de lettres et de rapidité qui se joue de 2 à 10 joueurs environ, avec un papier et un crayon. On tire une lettre au hasard, puis chacun doit trouver le plus vite possible un mot commençant par cette lettre dans chaque catégorie (prénom, pays, animal, métier…). Les réponses originales rapportent le plus de points. Une manche dure 2 à 5 minutes.",
  body: `
<h2>🧾 Le petit bac en bref</h2>
<div class="panel">
<ul>
<li><strong>Joueurs</strong> : dès 2, idéal entre 3 et 8 (au-delà, on peut jouer en équipes)</li>
<li><strong>Durée</strong> : 2 à 5 minutes par manche, une partie compte souvent 5 à 10 manches</li>
<li><strong>Matériel</strong> : une feuille et un stylo par joueur, ou une appli</li>
<li><strong>Âge</strong> : dès 7-8 ans avec des catégories simples</li>
<li><strong>Autres noms</strong> : jeu du baccalauréat, « le bac », jeu des catégories</li>
</ul>
</div>

<h2>📋 Comment jouer au petit bac ?</h2>
<div class="panel">
<p><strong>1. Préparer la grille.</strong> Chaque joueur trace un tableau sur sa feuille : une colonne par catégorie (par exemple Prénom, Pays, Ville, Animal, Fruit ou légume, Métier, Objet), une colonne « Lettre » à gauche et une colonne « Points » à droite. Une ligne correspond à une manche.</p>
<p><strong>2. Tirer la lettre.</strong> Un joueur récite l'alphabet <strong>dans sa tête</strong>, un autre dit « stop » quand il veut : la lettre atteinte est celle de la manche. On peut aussi piocher une lettre dans un sac, utiliser un dé à lettres ou une appli.</p>
<p><strong>3. Remplir les cases.</strong> Tout le monde écrit en même temps un mot qui commence par la lettre tirée, pour chaque catégorie. Une seule réponse par case.</p>
<p><strong>4. Arrêter la manche.</strong> Deux méthodes : soit un <strong>chrono</strong> (1 à 3 minutes selon le niveau), soit le premier joueur qui a rempli toute sa ligne crie <strong>« stop ! »</strong> et tout le monde pose son stylo immédiatement.</p>
<p><strong>5. Lire et compter.</strong> On lit les réponses catégorie par catégorie, on valide ou on conteste, puis chacun calcule ses points de la manche.</p>
<p><strong>6. Manche suivante.</strong> On tire une nouvelle lettre (en évitant celles déjà sorties) et on recommence. Le joueur qui a le plus de points à la fin de la partie gagne.</p>
</div>

<h2>🗂️ Les catégories classiques du petit bac</h2>
<p>Il n'existe pas de liste officielle : chaque groupe choisit ses catégories avant la partie. Les plus courantes :</p>
<div class="panel">
<table>
<thead><tr><th>Catégorie</th><th>Exemple avec B</th><th>Exemple avec M</th></tr></thead>
<tbody>
<tr><td>Prénom</td><td>Bastien</td><td>Manon</td></tr>
<tr><td>Pays</td><td>Brésil</td><td>Maroc</td></tr>
<tr><td>Ville</td><td>Bordeaux</td><td>Marseille</td></tr>
<tr><td>Animal</td><td>Baleine</td><td>Marmotte</td></tr>
<tr><td>Fruit ou légume</td><td>Banane</td><td>Mangue</td></tr>
<tr><td>Métier</td><td>Boulanger</td><td>Médecin</td></tr>
<tr><td>Objet</td><td>Bougie</td><td>Miroir</td></tr>
<tr><td>Couleur</td><td>Bleu</td><td>Marron</td></tr>
<tr><td>Célébrité</td><td>Brad Pitt</td><td>Madonna</td></tr>
</tbody>
</table>
<p>Six à dix catégories, c'est le bon équilibre. Pour renouveler les parties, pioche dans nos <a href="/mini-jeux/petit-bac/idees-de-categories/">100 idées de catégories pour le petit bac</a>, des plus classiques aux plus décalées.</p>
</div>

<h2>🧮 Comment compter les points au petit bac ?</h2>
<p>La règle de calcul la plus répandue est la suivante, mais des variantes existent : mettez-vous d'accord avant de commencer.</p>
<div class="panel">
<table>
<thead><tr><th>Situation</th><th>Points</th></tr></thead>
<tbody>
<tr><td>Réponse valable et <strong>unique</strong> (personne d'autre ne l'a écrite)</td><td>2 points</td></tr>
<tr><td>Réponse valable mais <strong>partagée</strong> avec au moins un autre joueur</td><td>1 point</td></tr>
<tr><td>Case vide, réponse fausse ou refusée</td><td>0 point</td></tr>
</tbody>
</table>
<p><strong>Exemple</strong> avec la lettre P, catégorie Animal : Léa écrit <em>Panda</em>, Hugo écrit <em>Panda</em>, Inès écrit <em>Pélican</em>. Léa et Hugo marquent 1 point chacun, Inès marque 2 points.</p>
<p><strong>Variantes de barème</strong> : beaucoup de familles jouent en 10 / 5 / 0 (même logique, multipliée par cinq). Certains ajoutent un bonus quand un joueur est le seul à avoir trouvé une réponse dans une catégorie, ou un bonus pour celui qui a crié « stop ».</p>
</div>

<h2>⚖️ Contester une réponse : qui décide ?</h2>
<div class="panel">
<p>Les débats font partie du charme du petit bac. Pour éviter qu'ils durent plus longtemps que la manche :</p>
<ul>
<li><strong>Vote à la majorité</strong> : en cas de doute, les joueurs votent ; le joueur concerné ne vote pas.</li>
<li><strong>Le mot doit vraiment commencer par la lettre</strong> : on ignore généralement les articles (« Le Havre » compte pour H).</li>
<li><strong>Orthographe</strong> : en général tolérée si le mot est reconnaissable, sauf si le groupe joue « strict ».</li>
<li><strong>Noms propres</strong> : pour la catégorie Célébrité, on accepte le plus souvent le prénom ou le nom de famille, à décider à l'avance.</li>
<li><strong>Vérification</strong> : un dictionnaire ou un téléphone peut trancher, mais seulement une fois la manche terminée.</li>
</ul>
</div>

<h2>🏆 Qui gagne au petit bac ?</h2>
<div class="panel">
<p>On additionne les points de chaque manche : le joueur qui a le total le plus élevé à la fin du nombre de manches prévu gagne. On peut aussi jouer en <strong>score cible</strong> (le premier à 50 points) ou, version soirée, désigner un <strong>perdant par manche</strong> (celui qui a le moins de points) qui reçoit un petit gage.</p>
</div>

<h2>🎲 Variantes du petit bac</h2>
<div class="panel">
<ul>
<li><strong>Petit bac oral</strong> : sans papier, chacun répond à voix haute à tour de rôle ; celui qui sèche ou répète une réponse est éliminé de la manche.</li>
<li><strong>Sans lettres difficiles</strong> : on retire K, Q, W, X, Y et Z (voire J et U) pour garder le rythme. Si tu les gardes, prépare-toi avec nos <a href="/mini-jeux/petit-bac/reponses-par-lettre/">réponses au petit bac pour chaque lettre</a>.</li>
<li><strong>Catégories surprises</strong> : chaque joueur propose une catégorie avant la manche, sans la révéler à l'avance.</li>
<li><strong>Petit bac en équipes</strong> : idéal à plus de 8 joueurs, chaque équipe remplit une seule grille.</li>
<li><strong>Thème unique</strong> : toutes les catégories tournent autour d'un sujet (cinéma, cuisine, voyage).</li>
<li><strong>Version apéro</strong> : le perdant de la manche prend un gage ou une gorgée, avec ou sans alcool.</li>
</ul>
</div>

<h2>🧠 Astuces pour gagner au petit bac</h2>
<div class="panel">
<ul>
<li><strong>Remplis d'abord les cases faciles</strong>, puis reviens aux plus dures : une case vide rapporte toujours 0.</li>
<li><strong>Évite la première idée</strong> quand tu as le temps : <em>Paris</em> pour P, tout le monde l'a. <em>Perpignan</em> rapporte souvent le double.</li>
<li><strong>Prépare des réserves</strong> pour les lettres pièges : quelques pays, animaux et prénoms en K, Q, Y ou Z suffisent à prendre l'avantage. Pour la catégorie Prénom, nos <a href="/mini-jeux/petit-bac/prenoms-lettres-difficiles/">prénoms loufoques pour les lettres difficiles</a> sont imbattables.</li>
<li><strong>Pense par sous-familles</strong> : pour Animal, passe en revue oiseaux, poissons, insectes ; pour Métier, santé, artisanat, commerce.</li>
<li><strong>Crie « stop » au bon moment</strong> : dès que ta ligne est complète, surtout si tes réponses sont originales.</li>
</ul>
</div>

<h2>📱 Jouer au petit bac dans apéruno</h2>
<p>Dans <a href="/">apéruno</a>, le petit bac fait partie des <a href="/mini-jeux/">mini-jeux de soirée</a> déclenchés par une carte Jeu, dans les modes Chill, Bar et Harr. L'appli tire la lettre et affiche un <strong>chrono de 120 secondes</strong> sur le téléphone de tout le monde. Les lettres possibles sont A, B, C, D, E, F, G, H, I, L, M, N, O, P, R, S, T et V : les lettres difficiles (J, K, Q, U, W, X, Y, Z) sont exclues pour garder le rythme. Les catégories proposées sont <strong>Prénom, Pays, Alcool, Métier, Objet, Animal et Célébrité</strong>.</p>
<p>Chacun écrit ses réponses sur papier ou les donne à l'oral. À la fin du chrono, le joueur qui a lancé le petit bac désigne le perdant, qui boit une gorgée. Comme toutes les gorgées d'apéruno, elle peut être remplacée par une boisson sans alcool.</p>
<p>Pour aller plus loin : <a href="/mini-jeux/petit-bac/idees-de-categories/">idées de catégories</a>, <a href="/mini-jeux/petit-bac/prenoms-lettres-difficiles/">prénoms pour les lettres difficiles</a> et <a href="/mini-jeux/petit-bac/reponses-par-lettre/">antisèche des réponses par lettre</a>.</p>
`,
  faq: [
    {
      q: "Comment compter les points au petit bac ?",
      a: "La règle la plus répandue donne 2 points pour une réponse valable que personne d'autre n'a écrite, 1 point pour une réponse valable partagée avec un autre joueur, et 0 point pour une case vide ou une réponse refusée. Beaucoup de groupes jouent aussi en 10, 5 et 0 points.",
    },
    {
      q: "Comment tirer la lettre au petit bac ?",
      a: "Un joueur récite l'alphabet dans sa tête et un autre dit « stop » au moment de son choix : la lettre atteinte est celle de la manche. On peut aussi piocher une lettre dans un sac ou utiliser une appli qui la tire au hasard.",
    },
    {
      q: "Quelles sont les catégories classiques du petit bac ?",
      a: "Les plus courantes sont Prénom, Pays, Ville, Animal, Fruit ou légume, Métier, Objet, Couleur et Célébrité. Il n'existe pas de liste officielle : chaque groupe choisit ses catégories avant de jouer.",
    },
    {
      q: "Combien de temps dure une manche de petit bac ?",
      a: "Une manche dure en général entre 1 et 3 minutes de recherche, ou s'arrête dès qu'un joueur a rempli toutes ses cases et crie « stop ». Avec la lecture des réponses, comptez 2 à 5 minutes par manche.",
    },
    {
      q: "Faut-il jouer avec les lettres K, Q, W, X, Y et Z ?",
      a: "C'est au choix du groupe. Beaucoup de joueurs les retirent car elles bloquent la partie, notamment W et X pour lesquelles il n'existe aucun pays en français. Les garder rend le jeu plus difficile et récompense ceux qui ont des réponses en réserve.",
    },
    {
      q: "Pourquoi le petit bac s'appelle-t-il aussi le jeu du baccalauréat ?",
      a: "Petit bac, « le bac » et jeu du baccalauréat désignent le même jeu : une grille de catégories à remplir avec des mots qui commencent par une lettre tirée au hasard. On dit souvent que le nom vient du côté « petit examen » de culture générale du jeu ; le nom « petit bac » est aujourd'hui le plus utilisé.",
    },
  ],
};
