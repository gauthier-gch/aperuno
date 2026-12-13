/* =========================================================================
   Article satellite Undercover : Mister White
   (/mini-jeux/undercover/mister-white/)
   Rôle de Mister White, devinette finale, bluff au premier tour, méthode
   de déduction pas à pas, comment le démasquer, quand l'ajouter.
   ========================================================================= */

export default {
  game: "imposteur",
  slug: "mister-white",
  published: "2026-12-13",
  updated: "2026-12-13",
  title: "Mister White : comment le jouer et deviner le mot | apéruno",
  description: "Mister White dans Undercover : son rôle, la devinette finale, comment bluffer sans mot, une méthode pas à pas pour deviner le mot et comment le démasquer.",
  h1: "Mister White : comment le jouer (et deviner le mot)",
  lead: "<strong>Mister White</strong> est le joueur d'Undercover qui ne reçoit <strong>aucun mot</strong> : il doit bluffer à partir des indices des autres, et s'il est éliminé, il gagne quand même s'il <strong>devine le mot des civils</strong>. C'est le rôle le plus redouté et le plus amusant du jeu. Les règles générales sont sur la page <a href=\"/mini-jeux/undercover/\">Undercover : règles du jeu</a> ; ici, tout ce qu'il faut savoir pour jouer Mister White ou le démasquer.",
  body: `
<h2>👻 Qui est Mister White dans Undercover ?</h2>
<div class="panel">
<p>Dans Undercover, la majorité des joueurs (les civils) reçoit un mot, un ou plusieurs undercovers reçoivent un mot proche, et <strong>Mister White ne reçoit rien</strong>. Contrairement à l'undercover, <u>il sait dès le départ qu'il est Mister White</u> : il n'a pas à deviner son rôle, seulement le mot.</p>
<ul>
<li><strong>Son objectif</strong> : rester discret le plus longtemps possible et trouver le mot des civils.</li>
<li><strong>Son avantage</strong> : il sait qu'il bluffe, alors que l'undercover met parfois un tour à comprendre qu'il est l'intrus.</li>
<li><strong>Son handicap</strong> : il n'a aucune information au départ, tout repose sur son écoute.</li>
</ul>
<p>Le jeu est d'ailleurs souvent appelé « Mister White » tout court, ou « jeu de l'imposteur ».</p>
</div>

<h2>🎯 La règle de la devinette finale</h2>
<div class="panel">
<p>Quand Mister White est éliminé par le vote, il a <strong>une seule tentative</strong> pour donner le mot des civils :</p>
<ul>
<li><strong>S'il trouve le mot exact</strong>, il gagne la partie, même si tout le monde l'avait démasqué.</li>
<li><strong>S'il se trompe</strong>, il est éliminé et la partie continue entre les joueurs restants.</li>
</ul>
<p>Attention au piège : il faut trouver le mot <strong>des civils</strong>, pas celui de l'undercover. Proposer <em>Tigre</em> quand les civils avaient <em>Lion</em>, c'est perdu. Avant la partie, mettez-vous d'accord sur les cas limites : un pluriel, une faute d'orthographe ou un synonyme très proche comptent-ils ? Dans certains groupes, Mister White gagne aussi s'il survit jusqu'à la fin ; c'est une règle maison, à annoncer au départ.</p>
</div>

<h2>🎭 Comment bluffer au premier tour sans mot</h2>
<p>Le premier tour est le plus dangereux pour Mister White : il a très peu d'informations. Heureusement, il ne parle jamais en premier dans les règles habituelles, donc il entend au moins un indice.</p>
<div class="panel">
<ol>
<li><strong>Écoute et classe</strong> : à chaque indice, demande-toi « quelle catégorie ? » (un animal, un lieu, un objet, un plat).</li>
<li><strong>Choisis un indice « parapluie »</strong> qui marche pour toute la catégorie : pour un lieu, « on y va le week-end » ; pour un plat, « ça se partage » ; pour un animal, « on le voit au zoo ».</li>
<li><strong>Évite les mots déjà prononcés</strong> et leurs synonymes : l'écho est le premier signe que guettent les civils.</li>
<li><strong>Donne ton indice avec le même rythme que les autres</strong> : ni plus lent, ni plus rapide. L'hésitation trahit plus que l'indice lui-même.</li>
<li><strong>Si tu parles tôt</strong> et que tu n'as rien compris, reste sensoriel ou émotionnel : « ça rappelle des souvenirs », « on en parle souvent ». C'est risqué, mais c'est plus crédible qu'un mot au hasard.</li>
</ol>
</div>

<h2>🔍 Méthode pour deviner le mot à partir des indices (exemple pas à pas)</h2>
<p>Prenons une partie à 6 joueurs : 3 civils ont <strong>Cinéma</strong>, 2 undercovers ont <strong>Théâtre</strong>, et toi, tu es Mister White. Voici les indices du premier tour, dans l'ordre :</p>
<div class="panel">
<table>
<thead><tr><th>Joueur</th><th>Indice</th><th>Rôle (que tu ignores)</th></tr></thead>
<tbody>
<tr><td>Léa</td><td>Billet</td><td>Civil (Cinéma)</td></tr>
<tr><td>Tom</td><td>Rideau</td><td>Undercover (Théâtre)</td></tr>
<tr><td>Inès</td><td>Pop-corn</td><td>Civil (Cinéma)</td></tr>
<tr><td>Hugo</td><td>Écran</td><td>Civil (Cinéma)</td></tr>
<tr><td>Sam</td><td>Applaudir</td><td>Undercover (Théâtre)</td></tr>
<tr><td>Toi</td><td>?</td><td>Mister White</td></tr>
</tbody>
</table>
</div>

<h3>Étape 1 : trouver le thème commun</h3>
<p>Billet, rideau, pop-corn, écran, applaudir : tout tourne autour d'une <strong>salle de spectacle</strong>. Ton indice peut donc être « on y va le soir » ou « on éteint son téléphone » : vrai pour toutes les pistes.</p>

<h3>Étape 2 : séparer les indices en deux groupes</h3>
<div class="panel">
<ul>
<li><strong>Groupe A</strong> : pop-corn, écran → Cinéma</li>
<li><strong>Groupe B</strong> : rideau, applaudir → Théâtre (ou spectacle, concert)</li>
<li><strong>Indice neutre</strong> : billet, compatible avec les deux</li>
</ul>
<p>Deux mots se dessinent. L'un est celui des civils, l'autre celui des undercovers.</p>
</div>

<h3>Étape 3 : identifier la majorité</h3>
<p>Ici, c'est 2 contre 2 avec un indice neutre : impossible de trancher au premier tour. Les tours suivants vont t'aider. Les civils sont <strong>toujours plus nombreux</strong> que les undercovers : le mot qui revient le plus souvent est presque toujours le leur. Regarde aussi qui accuse qui : si Léa, Inès et Hugo soupçonnent Tom et Sam, le groupe A est sans doute celui des civils.</p>

<h3>Étape 4 : choisir le mot le plus simple</h3>
<p>Les mots des civils sont en général des mots courants. Entre <em>Cinéma</em>, <em>Salle de cinéma</em> et <em>Film</em>, propose le plus évident : <strong>Cinéma</strong>. Chaque indice doit pouvoir le décrire ; s'il reste un indice du groupe des civils qui ne colle pas, cherche un autre mot.</p>

<div class="panel">
<p><strong>À retenir</strong> : 1. thème commun, 2. deux groupes d'indices, 3. le groupe majoritaire et soutenu par les accusations, 4. le mot le plus simple qui colle à tous ses indices.</p>
</div>

<h2>🕵️ Comment les civils démasquent Mister White</h2>
<div class="panel">
<ul>
<li><strong>L'indice écho</strong> : il reprend ou reformule l'indice du joueur précédent (« écran » puis « grand écran »).</li>
<li><strong>L'indice parapluie</strong> : un indice vrai pour toute une catégorie (« on y va le week-end »), sans détail personnel.</li>
<li><strong>Le temps de réflexion</strong> anormalement long, surtout s'il parle tôt.</li>
<li><strong>L'absence de cohérence</strong> entre ses indices successifs, qui sautent d'une piste à l'autre.</li>
</ul>
<p>Mais attention : démasquer Mister White ne suffit pas. <strong>Ne lui donnez pas le mot en l'accusant</strong> (« lui, il n'a pas parlé du pop-corn ! ») et, en tant que civil, gardez des indices précis pour vous mais pas évidents pour lui. Plus d'idées dans nos <a href="/mini-jeux/undercover/astuces-pour-gagner/">astuces pour gagner à Undercover</a>.</p>
</div>

<h2>👥 À partir de combien de joueurs ajouter Mister White ?</h2>
<div class="panel">
<table>
<thead><tr><th>Joueurs</th><th>Avec Mister White ?</th><th>Pourquoi</th></tr></thead>
<tbody>
<tr><td>3</td><td>Non</td><td>Trop peu d'indices pour qu'il puisse bluffer, et les civils seraient minoritaires</td></tr>
<tr><td>4 à 5</td><td>Oui, un seul</td><td>Il y a assez d'indices pour bluffer, et la partie reste rapide</td></tr>
<tr><td>6 et plus</td><td>Oui, un</td><td>Plus il y a d'indices, plus il a de matière pour deviner</td></tr>
<tr><td>10 et plus</td><td>Un, parfois deux</td><td>Certains groupes ajoutent un second Mister White pour pimenter</td></tr>
</tbody>
</table>
<p>Pour une toute première partie, beaucoup de groupes jouent d'abord sans Mister White, puis l'ajoutent dès que tout le monde a compris le principe.</p>
</div>

<h2>📱 Mister White dans apéruno</h2>
<p>Dans <a href="/">apéruno</a>, Undercover fait partie des <a href="/mini-jeux/">mini-jeux de soirée</a> et la répartition est automatique : pas de Mister White à 3 joueurs, un undercover et un Mister White à 4 ou 5 joueurs, deux undercovers et un Mister White à partir de 6. L'appli affiche l'ordre de parole et Mister White ne commence jamais. S'il est éliminé par le vote, il tape sa proposition de mot sur son téléphone : s'il devine le mot, il gagne. Pour vous entraîner à la déduction, piochez dans nos <a href="/mini-jeux/undercover/idees-de-mots/">150 idées de mots pour Undercover</a>.</p>
`,
  faq: [
    {
      q: "Qui est Mister White dans Undercover ?",
      a: "Mister White est le joueur qui ne reçoit aucun mot. Il sait qu'il est Mister White et doit bluffer à partir des indices des autres joueurs pour ne pas se faire éliminer.",
    },
    {
      q: "Comment Mister White peut-il gagner ?",
      a: "Mister White gagne s'il devine le mot des civils au moment où il est éliminé. Certains groupes ajoutent une règle maison qui le fait aussi gagner s'il survit jusqu'à la fin de la partie.",
    },
    {
      q: "Mister White peut-il parler en premier ?",
      a: "Non, dans les règles habituelles Mister White ne commence jamais le tour d'indices, sinon il n'aurait aucune information pour bluffer. C'est aussi le cas dans apéruno.",
    },
    {
      q: "À partir de combien de joueurs joue-t-on avec Mister White ?",
      a: "On ajoute généralement Mister White à partir de 4 joueurs. À 3 joueurs, on joue seulement avec des civils et un undercover.",
    },
  ],
};
