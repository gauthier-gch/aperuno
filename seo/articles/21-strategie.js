export default {
  game: "21",
  slug: "strategie",
  published: "2027-02-02",
  updated: "2027-02-02",
  title: "Comment ne jamais perdre au 21 : la stratégie | apéruno",
  description: "Stratégie pour gagner au jeu du 21 : raisonner à rebours, viser 4, 8, 12, 16 et 20, et ce que change la règle qui interdit de répéter son nombre de nombres.",
  h1: "Comment ne jamais perdre au 21 : la stratégie",
  lead: "Pour ne jamais perdre au 21, il faut <strong>raisonner à rebours</strong> : celui qui dit 20 gagne, celui qui dit 16 peut toujours dire 20, et ainsi de suite. Dans la version classique à deux joueurs (1 à 3 nombres par tour), il suffit de <strong>terminer son tour sur 4, 8, 12, 16 puis 20</strong>. Avec la règle d'apéruno, qui interdit de dire autant de nombres que le joueur précédent, les cibles changent un peu. Les règles du jeu sont détaillées sur la page <a href=\"/mini-jeux/le-21/\">Le 21 : règles du jeu</a>.",
  body: `
<h2>🔙 Le raisonnement à rebours : partir de la fin</h2>
<div class="panel">
<p>Au 21, celui qui dit 21 perd. La question n'est donc pas « comment éviter 21 ? » mais <strong>« comment être celui qui dit 20 ? »</strong>. Si tu termines ton tour sur 20, le joueur suivant n'a plus d'autre choix que de dire 21.</p>
<p>On remonte ensuite d'un cran :</p>
<ul>
<li>Pour être sûr de dire 20, il faut que le compte t'arrive sur 17, 18 ou 19 : tu complètes alors avec 3, 2 ou 1 nombres.</li>
<li>Pour que le compte t'arrive forcément sur 17, 18 ou 19, il faut que l'adversaire parte de <strong>16</strong> : il dit 1, 2 ou 3 nombres, et ne peut pas atteindre 20.</li>
<li>Même raisonnement pour 16 : il faut terminer sur <strong>12</strong>. Puis sur <strong>8</strong>, puis sur <strong>4</strong>.</li>
</ul>
<p>Les positions gagnantes sont donc <strong>4, 8, 12, 16 et 20</strong> : les multiples de 4. L'écart de 4 vient du fait qu'on peut dire au maximum 3 nombres : quoi que dise l'adversaire (1, 2 ou 3), tu complètes pour que vous ayez dit 4 nombres à vous deux.</p>
</div>

<h2>🎯 La stratégie gagnante de la version classique</h2>
<p>Dans la version classique à deux joueurs, où chacun dit librement 1, 2 ou 3 nombres et peut répéter le même choix, la règle d'or est simple : <strong>quand l'adversaire dit N nombres, dis-en 4 − N</strong>.</p>
<div class="panel">
<table>
<thead><tr><th>L'adversaire dit…</th><th>Tu dis…</th><th>Exemple (départ de 8)</th></tr></thead>
<tbody>
<tr><td>1 nombre</td><td>3 nombres</td><td>Il dit « 9 », tu dis « 10, 11, 12 »</td></tr>
<tr><td>2 nombres</td><td>2 nombres</td><td>Il dit « 9, 10 », tu dis « 11, 12 »</td></tr>
<tr><td>3 nombres</td><td>1 nombre</td><td>Il dit « 9, 10, 11 », tu dis « 12 »</td></tr>
</tbody>
</table>
</div>
<h3>Faut-il commencer ou laisser commencer ?</h3>
<div class="panel">
<p>Le joueur qui commence part de 0 et ne peut pas atteindre 4 (il dit au maximum « 1, 2, 3 »). C'est donc <strong>le deuxième joueur qui peut gagner à coup sûr</strong> : il complète jusqu'à 4, puis applique la règle du 4 − N. Si tu dois commencer, dis n'importe quoi et attends la première erreur adverse : dès que l'adversaire ne termine pas sur un multiple de 4, tu reprends le contrôle en y allant toi-même.</p>
<p>Exemple complet : A dit « 1, 2 », B dit « 3, 4 ». A dit « 5 », B dit « 6, 7, 8 ». A dit « 9, 10, 11 », B dit « 12 ». A dit « 13, 14 », B dit « 15, 16 ». A dit « 17 », B dit « 18, 19, 20 ». A est obligé de dire 21.</p>
</div>

<h2>👥 Et à plus de deux joueurs ?</h2>
<div class="panel">
<p>À trois joueurs ou plus, <strong>aucune stratégie ne garantit la victoire</strong>. Terminer sur 16 ne protège plus : le joueur suivant peut finir sur 17, 18 ou 19, et c'est le troisième, pas toi, qui pourra dire 20. Ce que tu peux faire :</p>
<ul>
<li><strong>Si le compte t'arrive sur 17, 18 ou 19</strong>, termine toujours sur 20 : c'est gagné pour toi.</li>
<li><strong>Si le compte t'arrive sur 20</strong>, c'est perdu, quoi que tu fasses.</li>
<li><strong>Entre 13 et 16</strong>, essaie d'imaginer les choix des joueurs qui parlent avant ton prochain tour : à trois joueurs, ce sont deux joueurs qui peuvent ajouter chacun 1 à 3 nombres.</li>
<li><strong>Observe les habitudes</strong> : beaucoup de joueurs disent toujours le même nombre de nombres. C'est souvent plus utile qu'un calcul.</li>
</ul>
</div>

<h2>⚖️ Ce que change la règle d'apéruno</h2>
<p>Dans apéruno, chacun dit 1, 2 ou 3 nombres qui se suivent, mais <strong>il est interdit de dire le même nombre de nombres que le joueur précédent</strong>. La règle du 4 − N casse aussitôt : si l'adversaire dit 2 nombres, tu ne peux pas répondre 2.</p>
<div class="panel">
<p>Une position ne dépend donc plus seulement du dernier nombre dit, mais aussi <strong>du nombre de nombres que vient de dire le joueur précédent</strong>. En reprenant le raisonnement à rebours avec cette contrainte, position par position, pour deux joueurs, on obtient trois types de bonnes positions où terminer son tour :</p>
<table>
<thead><tr><th>Tu termines ton tour sur…</th><th>Condition</th><th>Pourquoi c'est bon</th></tr></thead>
<tbody>
<tr><td>4, 8, 12, 16, 20</td><td>Aucune</td><td>Comme dans la version classique, l'adversaire ne peut pas atteindre le multiple de 4 suivant</td></tr>
<tr><td>3, 7, 11, 15, 19</td><td>Tu as dit <strong>un seul</strong> nombre</td><td>L'adversaire n'a pas le droit de dire un seul nombre, donc il saute par-dessus le multiple de 4</td></tr>
<tr><td>5, 9, 13, 17</td><td>Tu as dit <strong>trois</strong> nombres</td><td>L'adversaire n'a pas le droit de dire trois nombres, donc il ne peut pas atteindre le multiple de 4 suivant</td></tr>
</tbody>
</table>
<p>Dans la pratique : <strong>vise un multiple de 4 quand c'est permis</strong> ; si la contrainte t'en empêche, termine sur le nombre juste avant en disant un seul nombre, ou sur le nombre juste après en disant trois nombres.</p>
</div>

<h3>Quelques positions concrètes</h3>
<div class="panel">
<ul>
<li><strong>L'adversaire a dit « 5, 6 »</strong> (deux nombres). Tu voudrais dire « 7, 8 », mais c'est interdit. Solution : dis « 7 » seul (tu finis sur 7 avec un seul nombre : il ne pourra pas dire « 8 » seul) ou « 7, 8, 9 » (tu finis sur 9 avec trois nombres : il ne pourra pas dire « 10, 11, 12 »).</li>
<li><strong>L'adversaire a dit « 7 »</strong> (un seul nombre). Tu ne peux pas dire « 8 » seul : tu dois dire « 8, 9 » ou « 8, 9, 10 ». Les deux sont des positions perdantes si l'adversaire joue parfaitement. Il ne te reste qu'à espérer une erreur.</li>
<li><strong>L'adversaire a dit « 18, 19 »</strong> (deux nombres). Dis « 20 » seul : il doit dire 21.</li>
<li><strong>L'adversaire a dit « 19 »</strong> (un seul nombre). Tu n'as pas le droit de dire « 20 » seul : en disant deux ou trois nombres, tu passes forcément par 21. C'est perdu.</li>
</ul>
<p>Exemple de partie complète : A dit « 1, 2 », B dit « 3 ». A dit « 4, 5 », B dit « 6, 7, 8 ». A dit « 9 », B dit « 10, 11, 12 ». A dit « 13, 14 », B dit « 15, 16, 17 ». A dit « 18 », B dit « 19, 20 ». A doit dire 21. À aucun moment B n'a répété le nombre de nombres de A.</p>
</div>

<h3>Qui a l'avantage au départ ?</h3>
<div class="panel">
<p>Comme dans la version classique, avec deux joueurs qui ne font aucune erreur, <strong>c'est le deuxième joueur qui gagne</strong>. Si le premier dit « 1 », le second répond « 2, 3, 4 ». S'il dit « 1, 2 », le second répond « 3 » seul ou « 3, 4, 5 ». S'il dit « 1, 2, 3 », le second répond « 4 ».</p>
</div>

<h2>🧩 Pourquoi ça reste un casse-tête en vrai</h2>
<div class="panel">
<p>Ces calculs supposent <strong>deux joueurs</strong> qui jouent parfaitement. Autour d'une table de 5 ou 8 personnes, chacune contraint par le choix du joueur d'avant, il devient pratiquement impossible de tout prévoir : ta marge de manœuvre dépend des choix de tous ceux qui parlent avant toi. Les repères utiles restent les mêmes :</p>
<ul>
<li>Si le compte t'arrive entre 17 et 19 et que la contrainte te laisse atteindre 20, fonce.</li>
<li>Si le joueur avant toi a dit un seul nombre et s'est arrêté sur 19, ou a fini sur 20, c'est perdu pour toi.</li>
<li>En milieu de partie, ne t'épuise pas à calculer : regarde surtout combien de nombres a dit le joueur juste avant toi, puisque c'est lui qui limite tes choix.</li>
</ul>
<p>Et si les maths te lassent, il reste la version où le perdant invente une règle : pioche dans nos <a href="/mini-jeux/le-21/idees-de-regles/">50 idées de règles pour le jeu du 21</a>.</p>
</div>

<h2>📱 Tester la stratégie dans apéruno</h2>
<p>Dans <a href="/">apéruno</a>, le 21 fait partie des <a href="/mini-jeux/">mini-jeux de soirée</a>, en modes Chill, Bar et Harr. L'appli annonce le mini-jeu et ses règles, puis on joue à l'oral : celui qui tombe sur 21 perd et boit une gorgée (une boisson sans alcool fait aussi bien l'affaire). Toutes les règles sont sur la page <a href="/mini-jeux/le-21/">Le 21</a>.</p>
`,
  faq: [
    {
      q: "Quelle est la stratégie pour gagner au 21 ?",
      a: "Dans la version classique à deux joueurs, il faut terminer chaque tour sur un multiple de 4 : 4, 8, 12, 16 puis 20. Quand l'adversaire dit N nombres, tu en dis 4 moins N, et il finit obligé de dire 21.",
    },
    {
      q: "Vaut-il mieux commencer ou jouer en second au 21 ?",
      a: "À deux joueurs, il vaut mieux jouer en second : le premier ne peut pas atteindre 4, et le second peut alors enchaîner les multiples de 4 jusqu'à 20. C'est vrai aussi avec la règle d'apéruno.",
    },
    {
      q: "La stratégie des multiples de 4 marche-t-elle à plusieurs ?",
      a: "Non. À trois joueurs ou plus, les autres joueurs parlent entre tes tours et aucune stratégie ne garantit la victoire. Seul repère sûr : si le compte t'arrive sur 17, 18 ou 19, termine sur 20.",
    },
    {
      q: "Que change la règle qui interdit de répéter le même nombre de nombres ?",
      a: "On ne peut plus toujours compléter jusqu'au multiple de 4. À deux joueurs, il reste de bonnes positions : un multiple de 4, le nombre juste avant si tu as dit un seul nombre, ou le nombre juste après si tu en as dit trois.",
    },
  ],
};
