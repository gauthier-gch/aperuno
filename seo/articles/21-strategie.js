export default {
  game: "21",
  slug: "strategie",
  published: "2026-12-13",
  updated: "2026-12-13",
  title: "Stratégie du 21 : comment ne pas tomber sur 21 | apéruno",
  description: "Stratégie du jeu du 21 quand on n'a pas le droit de dire autant de nombres que le joueur précédent : pièges de fin de partie, repères à plusieurs et en duel.",
  h1: "Stratégie du 21 : comment ne pas tomber sur 21",
  lead: "Au 21, tout se joue sur les derniers nombres : celui qui doit parler sur <strong>20</strong> a perdu, et avec la règle qui interdit de dire <strong>autant de nombres que le joueur précédent</strong>, celui qui doit parler sur <strong>19 juste après un nombre seul</strong> a perdu aussi. La stratégie consiste donc à laisser l'un de ces deux pièges au joueur suivant. Ce guide suit la règle d'apéruno ; les règles complètes sont sur la page <a href=\"/mini-jeux/le-21/\">Le 21 : règles du jeu</a>.",
  body: `
<h2>⚖️ La règle qui change tout</h2>
<div class="panel">
<p>Chacun dit 1, 2 ou 3 nombres qui se suivent, mais <strong>jamais le même nombre de nombres que le joueur juste avant</strong>. Si ton voisin vient de dire deux nombres (« 5, 6 »), tu dois en dire un (« 7 ») ou trois (« 7, 8, 9 »).</p>
<p>Conséquence : tes choix dépendent toujours de <strong>deux informations</strong>, le dernier nombre dit et le nombre de nombres que le joueur précédent vient de dire. Les astuces qu'on trouve pour le 21 « libre », comme la fameuse règle des multiples de 4 (« s'il dit 1 nombre, j'en dis 3 ; s'il en dit 2, j'en dis 2 »), <strong>ne fonctionnent pas ici</strong> : répondre 2 à quelqu'un qui vient de dire 2 est interdit.</p>
</div>

<h2>🪤 Les deux positions perdantes</h2>
<div class="panel">
<ul>
<li><strong>Parler sur 20</strong> : quoi que tu dises, tu prononces 21. Perdu.</li>
<li><strong>Parler sur 19 quand le joueur précédent a dit un seul nombre</strong> : tu n'as pas le droit de dire « 20 » seul, et dire deux ou trois nombres te fait passer par 21. Perdu aussi.</li>
</ul>
<p>Tout le jeu consiste à <strong>laisser l'une de ces deux positions au joueur suivant</strong>.</p>
</div>

<h2>🏁 Fin de partie : quand peux-tu piéger le joueur suivant ?</h2>
<p>Voici, selon le nombre sur lequel tu dois parler et ce qu'a dit le joueur précédent, le coup qui piège à coup sûr le joueur suivant.</p>
<div class="panel">
<table>
<thead><tr><th>Tu parles sur…</th><th>Le précédent a dit 1 nombre</th><th>Le précédent a dit 2 nombres</th><th>Le précédent a dit 3 nombres</th></tr></thead>
<tbody>
<tr><td>17</td><td>Dis « 18, 19, 20 » ✅</td><td>Dis « 18, 19, 20 » ✅</td><td>Aucun piège possible</td></tr>
<tr><td>18</td><td>Dis « 19, 20 » ✅</td><td>Dis « 19 » seul ✅</td><td>Dis « 19 » seul ou « 19, 20 » ✅</td></tr>
<tr><td>19</td><td>Perdu ❌</td><td>Dis « 20 » ✅</td><td>Dis « 20 » ✅</td></tr>
<tr><td>20</td><td>Perdu ❌</td><td>Perdu ❌</td><td>Perdu ❌</td></tr>
</tbody>
</table>
<p>À retenir :</p>
<ul>
<li><strong>Arriver sur 18, c'est toujours gagné</strong> : soit tu peux dire « 19, 20 », soit tu peux t'arrêter sur « 19 » seul, et le suivant est coincé.</li>
<li><strong>Sur 17</strong>, fonce sur 20 en disant trois nombres… sauf si ton voisin vient lui-même d'en dire trois.</li>
<li><strong>Sur 19</strong>, dis « 20 », sauf si ton voisin vient de dire un seul nombre : là, c'est toi qui es piégé.</li>
<li><strong>En dessous de 17</strong>, aucun coup ne piège directement le joueur suivant : il faut préparer le terrain.</li>
</ul>
</div>

<h2>👥 À plusieurs : la bonne façon de penser</h2>
<div class="panel">
<p>Dans apéruno, on joue au moins à trois. Ton sort ne dépend donc que d'une chose : <strong>la position que te laisse le joueur juste avant toi</strong>. Tu ne peux pas tout contrôler, mais trois réflexes aident :</p>
<ol>
<li><strong>Piège le suivant dès que tu le peux</strong> (tableau ci-dessus) : c'est la seule victoire garantie.</li>
<li><strong>Sinon, offre le piège… au joueur suivant</strong>. Si tu laisses le compte sur 18, ton voisin pourra piéger le joueur d'après, et ce n'est pas toi : à trois joueurs ou plus, il y a quelqu'un entre vous. Par exemple, sur 15 (si ton voisin n'a pas dit trois nombres), dis « 16, 17, 18 » ; sur 16 (s'il n'a pas dit deux nombres), dis « 17, 18 » ; sur 17, dis « 18 » seul, quand la règle te le permet.</li>
<li><strong>Méfie-toi du joueur juste avant toi</strong> : si le compte lui arrive sur 17, 18 ou 19 avec les bonnes conditions, c'est toi qu'il peut piéger. Regarde toujours combien de nombres il vient de dire : c'est lui qui limite tes choix, et toi les siens au tour suivant.</li>
</ol>
<p>Ces repères supposent que les autres jouent bien. En vrai, beaucoup de joueurs disent toujours le même nombre de nombres ou paniquent à l'approche de 21 : observer les habitudes de la table vaut souvent mieux que tous les calculs.</p>
</div>

<h2>🧠 En duel : il existe une stratégie parfaite</h2>
<p>Si vous n'êtes plus que deux, le jeu peut se calculer entièrement en partant de la fin. Avec la règle d'apéruno, voici les positions où il faut <strong>terminer son tour</strong> pour être sûr de gagner :</p>
<div class="panel">
<table>
<thead><tr><th>Tu termines ton tour sur…</th><th>Condition</th><th>Pourquoi c'est bon</th></tr></thead>
<tbody>
<tr><td>4, 8, 12, 16, 20</td><td>Peu importe combien de nombres tu as dits</td><td>L'adversaire ne peut pas atteindre la position gagnante suivante</td></tr>
<tr><td>3, 7, 11, 15, 19</td><td>Tu as dit <strong>un seul</strong> nombre</td><td>L'adversaire n'a pas le droit de dire un seul nombre, donc il saute par-dessus le multiple de 4</td></tr>
<tr><td>5, 9, 13, 17</td><td>Tu as dit <strong>trois</strong> nombres</td><td>L'adversaire n'a pas le droit de dire trois nombres, donc il ne peut pas atteindre le multiple de 4 suivant</td></tr>
</tbody>
</table>
<p>Dans la pratique : vise un multiple de 4 quand la règle te le permet ; sinon, arrête-toi <strong>juste avant</strong> en disant un seul nombre, ou <strong>juste après</strong> en disant trois nombres. Avec deux joueurs qui ne se trompent pas, <strong>c'est le deuxième joueur qui gagne</strong> : si le premier dit « 1 », il répond « 2, 3, 4 » ; s'il dit « 1, 2 », il répond « 3 » seul ou « 3, 4, 5 » ; s'il dit « 1, 2, 3 », il répond « 4 ».</p>
</div>
<h3>Exemple de duel</h3>
<div class="panel">
<p>A dit « 1, 2 », B dit « 3 » (un seul nombre, il finit sur 3). A dit « 4, 5 », B dit « 6, 7, 8 ». A dit « 9 », B dit « 10, 11, 12 ». A dit « 13, 14 », B dit « 15, 16, 17 » (trois nombres, il finit sur 17). A dit « 18 », B dit « 19, 20 ». A doit dire 21. À aucun moment B n'a dit autant de nombres que A juste avant lui.</p>
</div>

<h2>🔁 Et dans le 21 sans cette règle ?</h2>
<div class="panel">
<p>Dans la version libre, où l'on peut répéter le même nombre de nombres, à deux joueurs il suffit de terminer sur 4, 8, 12, 16 puis 20 en complétant toujours jusqu'à 4 (l'adversaire dit 1 nombre, tu en dis 3, et ainsi de suite). Cette astuce <strong>ne marche pas avec la règle d'apéruno</strong>, justement parce qu'il faudrait souvent répéter le choix de l'adversaire. Et si les calculs te lassent, il reste la version où le perdant invente une règle : pioche dans nos <a href="/mini-jeux/le-21/idees-de-regles/">50 idées de règles pour le jeu du 21</a>.</p>
</div>

<h2>📱 Tester la stratégie dans apéruno</h2>
<p>Dans <a href="/">apéruno</a>, le 21 fait partie des <a href="/mini-jeux/">mini-jeux de soirée</a>, en modes Chill, Bar et Harr. L'appli annonce le mini-jeu et ses règles, puis on joue à l'oral : chacun dit 1, 2 ou 3 nombres, jamais autant que le joueur précédent, et celui qui tombe sur 21 perd et boit une gorgée (une boisson sans alcool fait aussi bien l'affaire). Toutes les règles sont sur la page <a href="/mini-jeux/le-21/">Le 21</a>.</p>
`,
  faq: [
    {
      q: "Existe-t-il une stratégie pour gagner au 21 ?",
      a: "À plusieurs, aucune stratégie ne garantit la victoire, mais la fin de partie se calcule : celui qui doit parler sur 20, ou sur 19 juste après un nombre seul, a perdu. Le but est de laisser l'une de ces positions au joueur suivant.",
    },
    {
      q: "Pourquoi l'astuce des multiples de 4 ne marche-t-elle pas au 21 d'apéruno ?",
      a: "Elle consiste à compléter jusqu'à 4 ce qu'a dit l'adversaire, par exemple répondre 2 nombres quand il en dit 2. Or la règle d'apéruno interdit de dire autant de nombres que le joueur précédent.",
    },
    {
      q: "Sur quel nombre est-on sûr de gagner au 21 ?",
      a: "Si le compte t'arrive sur 18, tu peux toujours piéger le joueur suivant : dis 19 et 20 si ton voisin a dit un seul nombre, sinon arrête-toi sur 19 en le disant seul.",
    },
    {
      q: "Vaut-il mieux commencer ou jouer en second au 21 ?",
      a: "En duel, avec la règle d'apéruno comme dans la version libre, le deuxième joueur peut gagner à coup sûr s'il ne fait aucune erreur. À trois joueurs ou plus, aucune place n'est avantagée à coup sûr.",
    },
  ],
};
