/* =========================================================================
   Article satellite : Jeu du doigt, astuces et probabilités
   (/mini-jeux/jeu-du-doigt/astuces/)
   Calculs vérifiés : les N-1 autres joueurs suivent une loi binomiale
   B(N-1, 1/2) ; meilleure chance = C(N-1, E((N-1)/2)) / 2^(N-1).
   ========================================================================= */

export default {
  game: "doigt",
  slug: "astuces",
  published: "2027-02-16",
  updated: "2027-02-16",
  title: "Jeu du doigt : astuces pour gagner et probabilités | apéruno",
  description: "Gagner au jeu du doigt : quel nombre annoncer, lire les autres, timing, bluff, et les vraies probabilités de chaque annonce selon le nombre de joueurs.",
  h1: "Jeu du doigt : astuces pour gagner (et un peu de probabilités)",
  lead: "Pour gagner au <strong>jeu du doigt</strong>, annonce un nombre <strong>au milieu</strong> de ce qui est possible, en comptant ton propre doigt : si les autres choisissent au hasard, c'est l'annonce qui a le plus de chances de tomber juste (jusqu'à 1 chance sur 2 à 3 joueurs, environ 1 sur 3 à 6 joueurs). Ensuite, tout se joue sur la lecture des autres, le timing et le bluff. Les règles complètes sont sur la <a href=\"/mini-jeux/jeu-du-doigt/\">page du jeu du doigt</a>.",
  body: `
<p>Le jeu du doigt (ou jeu du verre, selon les groupes) a l'air d'un pur jeu de hasard. Ce n'est pas tout à fait vrai : le lanceur dispose d'une information que personne d'autre n'a, <strong>son propre choix</strong>, et les humains sont bien moins imprévisibles qu'une pièce de monnaie. Voici comment en tirer parti, avec des calculs vérifiés plutôt que des « on dit ».</p>

<h2>🎯 Quel nombre annoncer au jeu du doigt ?</h2>
<div class="panel">
<p>La méthode en deux temps :</p>
<ol>
<li><strong>Décide d'abord</strong> si tu laisses ou si tu retires ton doigt. Ce choix-là, tu le connais à coup sûr.</li>
<li><strong>Estime ensuite</strong> combien des <em>autres</em> joueurs vont laisser le leur, et ajoute 1 si tu gardes ton doigt.</li>
</ol>
<p>Si tu n'as aucune idée de ce que vont faire les autres, parie sur <strong>la moitié des autres joueurs</strong>. Exemple à 5 joueurs : il y a 4 autres joueurs, tu paries sur 2 d'entre eux. Tu annonces donc <strong>« 3 »</strong> si tu gardes ton doigt, <strong>« 2 »</strong> si tu le retires.</p>
</div>

<h2>📊 Les probabilités du jeu du doigt</h2>
<p>Prenons un modèle simple : chaque autre joueur décide de laisser ou de retirer son doigt <strong>à pile ou face</strong>, une chance sur deux, indépendamment des autres. Avec <strong>N joueurs encore en jeu</strong>, le total de doigts restés sur le verre peut aller de <strong>0 à N</strong>. Mais toi, lanceur, tu connais ton propre choix : seul le comportement des <strong>N − 1 autres</strong> est incertain.</p>
<p>Le nombre de doigts laissés par les autres suit alors une <strong>loi binomiale</strong> : la probabilité qu'exactement k d'entre eux laissent leur doigt vaut C(N−1, k) divisé par 2 puissance (N − 1) : le nombre de combinaisons qui donnent ce résultat, divisé par le nombre total de cas possibles.</p>

<h3>Exemple détaillé à 5 joueurs</h3>
<div class="panel">
<p>Il y a 4 autres joueurs, donc 2 × 2 × 2 × 2 = <strong>16 combinaisons</strong> équiprobables.</p>
<table>
<thead><tr><th>Autres doigts laissés</th><th>Combinaisons</th><th>Probabilité</th><th>Ton annonce si tu gardes ton doigt</th><th>Ton annonce si tu le retires</th></tr></thead>
<tbody>
<tr><td>0</td><td>1 sur 16</td><td>6,25 %</td><td>1</td><td>0</td></tr>
<tr><td>1</td><td>4 sur 16</td><td>25 %</td><td>2</td><td>1</td></tr>
<tr><td>2</td><td>6 sur 16</td><td><strong>37,5 %</strong></td><td><strong>3</strong></td><td><strong>2</strong></td></tr>
<tr><td>3</td><td>4 sur 16</td><td>25 %</td><td>4</td><td>3</td></tr>
<tr><td>4</td><td>1 sur 16</td><td>6,25 %</td><td>5</td><td>4</td></tr>
</tbody>
</table>
<p>Conclusion : à 5 joueurs, l'annonce du milieu réussit <strong>6 fois plus souvent</strong> (37,5 %) que « personne » ou « tout le monde » (6,25 %). Et une annonce incompatible avec ton propre choix, comme « 0 » alors que tu gardes ton doigt, a <strong>0 %</strong> de chances.</p>
</div>

<h3>Ta meilleure chance selon le nombre de joueurs</h3>
<div class="panel">
<table>
<thead><tr><th>Joueurs en jeu (N)</th><th>Meilleure annonce : autres doigts visés</th><th>Chance de réussite</th><th>Chance d'une annonce extrême</th></tr></thead>
<tbody>
<tr><td>2</td><td>0 ou 1 (au choix)</td><td>50 %</td><td>50 %</td></tr>
<tr><td>3</td><td>1</td><td>50 %</td><td>25 %</td></tr>
<tr><td>4</td><td>1 ou 2</td><td>37,5 %</td><td>12,5 %</td></tr>
<tr><td>5</td><td>2</td><td>37,5 %</td><td>6,25 %</td></tr>
<tr><td>6</td><td>2 ou 3</td><td>31,25 %</td><td>3,1 %</td></tr>
<tr><td>7</td><td>3</td><td>31,25 %</td><td>1,6 %</td></tr>
<tr><td>8</td><td>3 ou 4</td><td>27,3 %</td><td>0,8 %</td></tr>
</tbody>
</table>
<p>« Annonce extrême » signifie parier que tous les autres retirent leur doigt, ou que tous le laissent. Quand le nombre d'autres joueurs est impair (N pair), deux annonces du milieu sont exactement aussi bonnes l'une que l'autre.</p>
</div>

<h3>Ce que ces chiffres veulent dire</h3>
<div class="panel">
<ul>
<li><strong>Ton propre choix ne change pas tes chances</strong>, il décale seulement l'annonce d'un cran. Garder ou retirer ton doigt, c'est donc avant tout un outil de bluff.</li>
<li><strong>Plus vous êtes nombreux, plus c'est dur</strong> : de 50 % à 3 joueurs, on tombe à environ 27 % à 8 joueurs. C'est pour ça que le début de partie traîne et que la fin s'accélère.</li>
<li><strong>Le duel final est un vrai pile ou face</strong> : à 2 joueurs, que tu paries sur « il garde » ou « il retire », tu as 50 % si l'adversaire joue au hasard. Tout se joue donc sur la lecture de l'autre.</li>
<li><strong>Le pire réflexe</strong> : annoncer « 0 » en retirant son doigt dès le début. À 6 joueurs, cela ne marche que dans 1 cas sur 32.</li>
</ul>
</div>

<h2>👀 Lire les autres joueurs</h2>
<p>Le modèle du pile ou face est un point de départ. En vrai, les gens ont des habitudes, et c'est là que tu peux dépasser les 37,5 %.</p>
<div class="panel">
<ul>
<li><strong>Repère les « retireurs »</strong> : beaucoup de joueurs retirent leur doigt par réflexe, par peur que le lanceur les compte. Si 4 autres joueurs retirent chacun leur doigt 7 fois sur 10, le plus probable est qu'<strong>un seul</strong> d'entre eux le laisse (environ 41 %), et non deux.</li>
<li><strong>Observe le lanceur précédent</strong> : quelqu'un qui vient de rater en annonçant haut a tendance à corriger dans l'autre sens au tour suivant.</li>
<li><strong>Surveille les joueurs presque sortis</strong> : un joueur nerveux en fin de partie tient souvent son doigt du bout de l'ongle, prêt à fuir. Il retirera.</li>
<li><strong>Mémorise les séquences</strong> : beaucoup de gens alternent (garde, retire, garde…) en croyant être imprévisibles. Une alternance est au contraire très facile à prévoir.</li>
</ul>
</div>

<h2>⏱️ Le timing : gagner sur le « 3 »</h2>
<div class="panel">
<ul>
<li><strong>Quand tu es lanceur</strong>, garde un rythme constant pour ton « 1, 2, 3 ». Un compte qui accélère ou ralentit déstabilise, mais il trahit aussi souvent ton propre choix.</li>
<li><strong>Quand tu n'es pas lanceur</strong>, décide <em>avant</em> le « 3 » et bouge pile sur le « 3 ». Hésiter, c'est risquer de bouger après l'annonce, ce que les autres contesteront.</li>
<li><strong>Ne regarde pas le verre</strong> au moment de l'annonce : regarde les mains et les visages, c'est là que se lisent les intentions.</li>
</ul>
</div>

<h2>🃏 Le bluff : rendre ton choix illisible</h2>
<div class="panel">
<ul>
<li><strong>Varie vraiment</strong> : décide parfois à l'avance d'une suite (par exemple garder, garder, retirer) pour casser tes automatismes.</li>
<li><strong>Annonce avec la même voix</strong> quel que soit le nombre. Une annonce plus forte ou plus hésitante donne des indices.</li>
<li><strong>Quand tu n'es pas lanceur</strong>, ton but est de faire rater le lanceur. S'il te connaît comme « retireur », laisse ton doigt de temps en temps : tu fais exploser son calcul.</li>
<li><strong>Reste de marbre quand tu gagnes</strong>. Rappel de la règle : si tu célèbres ta réussite en retirant ton doigt, tu dois le remettre en jeu. Un visage impassible, toujours.</li>
</ul>
</div>

<h2>✅ Le résumé pour gagner au jeu du doigt</h2>
<div class="panel">
<ol>
<li>Décide d'abord de ton propre doigt, puis annonce la moitié des autres, plus 1 si tu gardes le tien.</li>
<li>Ajuste selon les habitudes : plus de « retireurs » autour de la table, annonce plus bas.</li>
<li>N'annonce jamais un nombre incompatible avec ton choix, ni un extrême sans bonne raison.</li>
<li>Reste imprévisible quand tu n'es pas lanceur.</li>
<li>Ne célèbre pas. Jamais.</li>
</ol>
<p>Envie de changer les règles une fois que tu maîtrises tout ça ? Découvre <a href="/mini-jeux/jeu-du-doigt/variantes/">10 variantes du jeu du doigt</a>. Et pour jouer avec tes amis, le jeu du doigt fait partie des <a href="/mini-jeux/">mini-jeux</a> d'<a href="/">apéruno</a>, dans les modes Chill, Bar et Harr : l'appli annonce le mini-jeu et ses règles, vous jouez autour d'un vrai verre, puis le lanceur indique le perdant dans l'appli.</p>
</div>
`,
  faq: [
    {
      q: "Quel est le meilleur nombre à annoncer au jeu du doigt ?",
      a: "Annonce la moitié des autres joueurs, plus 1 si tu gardes ton doigt. À 5 joueurs, cela donne 3 si tu gardes ton doigt ou 2 si tu le retires, avec 37,5 % de chances si les autres jouent au hasard.",
    },
    {
      q: "Le jeu du doigt est-il un jeu de hasard ?",
      a: "En partie seulement. Si tout le monde jouait vraiment au hasard, le meilleur lanceur réussirait entre 27 % et 50 % du temps, de 8 à 2 joueurs en jeu. Mais les joueurs ont des habitudes, et savoir les lire permet de faire mieux.",
    },
    {
      q: "Le lanceur a-t-il un avantage au jeu du doigt ?",
      a: "Oui : il connaît son propre choix, donc seul le comportement des autres est incertain. À 3 joueurs, il peut ainsi réussir une fois sur deux en annonçant le nombre du milieu.",
    },
    {
      q: "Faut-il garder ou retirer son doigt quand on est lanceur ?",
      a: "Mathématiquement, ça ne change rien : ton choix décale seulement l'annonce d'un cran. L'important est de varier pour que les autres ne puissent pas prévoir ton annonce.",
    },
  ],
};
