/* =========================================================================
   Page pilier : Le 21 (/mini-jeux/le-21/)
   Guide complet : règle apéruno (interdit de répéter le même nombre de
   nombres que le joueur précédent), version classique et ses variantes
   selon les groupes, variante des règles ajoutées, astuces, FAQ.
   Mettre à jour `updated` à chaque modification du contenu.
   ========================================================================= */

export const le21 = {
  id: "21",
  published: "2026-12-13",
  updated: "2026-12-13",
  title: "Le 21 : règles du jeu et version avec règles ajoutées | apéruno",
  description: "Règles du jeu du 21 : compter jusqu'à 21 en disant 1, 2 ou 3 nombres, qui perd, sens inversé, variante où l'on invente des règles et astuces pour gagner.",
  h1: "Le 21 : les règles du jeu (et la version avec règles ajoutées)",
  lead: "<strong>Le 21</strong> est un jeu de comptage oral qui se joue de 2 à 12 joueurs environ, sans matériel. À tour de rôle, chaque joueur dit <strong>1, 2 ou 3 nombres qui se suivent</strong> en partant de 1 ; celui qui est obligé de dire <strong>21</strong> perd la manche. Selon les groupes, on y ajoute des changements de sens ou des règles inventées en cours de partie, ce qui transforme un simple comptage en vrai casse-tête. Une manche dure moins d'une minute.",
  body: `
<h2>🔢 Le 21 en bref</h2>
<div class="panel">
<ul>
<li><strong>Joueurs</strong> : 2 à 12 environ (idéal entre 4 et 8)</li>
<li><strong>Durée</strong> : 30 secondes à 2 minutes par manche</li>
<li><strong>Matériel</strong> : aucun</li>
<li><strong>Âge</strong> : dès 7 ou 8 ans, dès qu'on sait compter jusqu'à 21</li>
<li><strong>Autres noms</strong> : jeu du 21, « compter jusqu'à 21 », 21 avec règles</li>
<li><strong>Type</strong> : jeu de soirée, jeu d'apéro entre amis, jeu de réflexion express</li>
</ul>
</div>

<h2>📜 Comment jouer au 21 ? La règle de base</h2>
<p>Le principe commun à toutes les versions est très simple :</p>
<div class="panel">
<ol>
<li><strong>Les joueurs se placent en cercle</strong>. Un premier joueur est désigné.</li>
<li><strong>Il commence à compter</strong> à partir de 1 : il peut dire « 1 », « 1, 2 » ou « 1, 2, 3 ».</li>
<li><strong>Le joueur suivant reprend</strong> là où le précédent s'est arrêté et dit à son tour 1, 2 ou 3 nombres consécutifs. Si le premier a dit « 1, 2 », le suivant peut dire « 3 », « 3, 4 » ou « 3, 4, 5 ».</li>
<li><strong>On continue</strong> jusqu'à ce que quelqu'un soit obligé de dire 21.</li>
<li><strong>Celui qui dit 21 perd</strong> la manche : gage, point de pénalité ou gorgée dans la version apéro (sans alcool si on préfère).</li>
</ol>
<p>Exemple à trois joueurs : Léa dit « 1, 2, 3 », Tom dit « 4 », Inès dit « 5, 6 »… et ainsi de suite jusqu'à 21. Si Tom arrive à dire « 18, 19, 20 », Inès n'a plus le choix : elle doit dire « 21 ».</p>
</div>

<h2>🔁 La version classique et ses variantes selon les groupes</h2>
<p>Le 21 se transmet surtout de bouche à oreille, et il n'existe pas de version officielle. Voici les règles qu'on rencontre le plus souvent, à combiner selon les envies du groupe.</p>
<div class="panel">
<table>
<thead><tr><th>Ce que dit le joueur</th><th>Effet le plus courant</th></tr></thead>
<tbody>
<tr><td>1 nombre</td><td>Le jeu continue dans le même sens</td></tr>
<tr><td>2 nombres</td><td>Le sens de rotation s'inverse : c'est le joueur précédent qui reprend</td></tr>
<tr><td>3 nombres</td><td>Dans certains groupes, on saute le joueur suivant</td></tr>
</tbody>
</table>
<p>Avec ces règles, le 21 devient beaucoup plus chaotique : le compte peut faire des allers-retours entre deux joueurs, et il faut suivre en permanence qui doit parler. Une hésitation ou une erreur de sens compte souvent comme une faute. D'autres groupes jouent sans aucun changement de sens : chacun dit simplement 1 à 3 nombres, toujours dans le même sens.</p>
</div>

<h2>✨ La variante des règles ajoutées : celui qui dit 21 invente une règle</h2>
<p>C'est la version la plus célèbre en soirée. Celui qui dit 21 perd la manche, mais il gagne un pouvoir : <strong>inventer une nouvelle règle</strong> qui s'applique pour toutes les manches suivantes.</p>
<div class="panel">
<ul>
<li><strong>Le principe</strong> : la règle remplace en général un nombre. Par exemple, « le 7 se remplace par un clap dans les mains ». Désormais, au lieu de dire « 7 », on doit taper dans ses mains.</li>
<li><strong>Les règles s'accumulent</strong> : après quelques manches, le 3 est devenu un miaulement, le 12 un mot inventé, le 15 est interdit… et compter jusqu'à 21 devient un vrai défi de concentration.</li>
<li><strong>Qui se trompe perd</strong> : dire un nombre remplacé, oublier un geste ou se tromper de sens fait perdre la manche, et on recommence à 1.</li>
</ul>
<p>Pour trouver l'inspiration, nous avons rassemblé <a href="/mini-jeux/le-21/idees-de-regles/">50 idées de règles pour le jeu du 21</a>, classées par difficulté.</p>
</div>

<h2>⚖️ La version d'apéruno : interdit de répéter</h2>
<div class="panel">
<p>Dans apéruno, le 21 se joue avec une contrainte supplémentaire qui change tout :</p>
<ul>
<li>Chaque joueur dit <strong>1, 2 ou 3 nombres qui se suivent</strong>.</li>
<li>Il est <strong>interdit de dire le même nombre de nombres que le joueur précédent</strong>. Si le joueur d'avant a dit deux nombres (« 5, 6 »), tu dois en dire un (« 7 ») ou trois (« 7, 8, 9 »).</li>
<li>Celui qui tombe sur <strong>21</strong> perd.</li>
</ul>
<p>Cette règle empêche de jouer en pilote automatique : tu ne choisis plus librement, et parfois le nombre que tu aurais voulu atteindre devient inaccessible. Les pièges de fin de partie sont expliqués dans notre guide <a href="/mini-jeux/le-21/strategie/">Stratégie du 21 : comment ne pas tomber sur 21</a>.</p>
</div>

<h2>❌ Qui perd au jeu du 21 ?</h2>
<div class="panel">
<p>Dans toutes les versions, <strong>le joueur qui dit 21 perd la manche</strong>. Dans les versions avec règles, on perd aussi en cas de faute : nombre interdit prononcé, geste oublié, mauvais nombre de nombres, hésitation trop longue ou erreur de sens. Le perdant reçoit le gage convenu, puis on recommence une manche à partir de 1, souvent lancée par lui.</p>
</div>

<h2>🧠 Astuces pour ne pas tomber sur 21</h2>
<div class="panel">
<ul>
<li><strong>Vise 20</strong> : si tu dis 20, le suivant est obligé de dire 21. Tout le jeu consiste à te donner la possibilité de dire 20.</li>
<li><strong>Connais les deux pièges</strong> : avec la règle d'apéruno, celui qui doit parler sur 20, ou sur 19 juste après un nombre seul, a perdu. Et si le compte t'arrive sur 18, tu peux toujours y envoyer le joueur suivant. Le détail est dans notre <a href="/mini-jeux/le-21/strategie/">guide de stratégie</a>.</li>
<li><strong>Oublie l'astuce des multiples de 4</strong> qu'on lit partout : elle demande souvent de dire autant de nombres que le joueur précédent, ce que la règle d'apéruno interdit.</li>
<li><strong>À plusieurs, compte les joueurs</strong> : regarde combien de joueurs parleront avant toi, et anticipe sur quels nombres le compte peut arriver à ton tour.</li>
<li><strong>Avec des règles ajoutées</strong>, relis mentalement la liste des nombres remplacés avant chaque manche, et prépare ton geste avant ton tour.</li>
<li><strong>Quand tu inventes une règle</strong>, place-la sur un nombre qui tombera souvent sur les autres… ou choisis une règle que toi seul maîtrises.</li>
</ul>
</div>

<h2>🎲 Autres variantes du 21</h2>
<div class="panel">
<ul>
<li><strong>Le 31 ou le 50</strong> : même principe avec un nombre cible plus élevé, pour des manches plus longues.</li>
<li><strong>Le compte à rebours</strong> : on part de 21 et celui qui dit 1 perd.</li>
<li><strong>Le chrono</strong> : 3 secondes maximum pour parler, sinon c'est perdu.</li>
<li><strong>Le 21 en équipes</strong> : deux équipes alternent, et les coéquipiers n'ont pas le droit de se concerter. Une bonne façon de jouer à 10 ou 12 sans attendre trop longtemps son tour.</li>
<li><strong>Le 21 multiples</strong> : les multiples de 3 (ou de 7) sont remplacés par un mot, comme au jeu du Fizz Buzz.</li>
</ul>
</div>

<h2>📱 Jouer au 21 dans apéruno</h2>
<p>Dans <a href="/">apéruno</a>, le 21 fait partie des <a href="/mini-jeux/">mini-jeux de soirée</a> déclenchés par une carte Jeu. L'appli annonce le mini-jeu et rappelle ses règles, puis tout se joue à l'oral : chacun dit 1, 2 ou 3 nombres qui se suivent, sans jamais dire le même nombre de nombres que le joueur précédent. Celui qui tombe sur 21 perd et boit une gorgée (une boisson sans alcool convient parfaitement). Le joueur qui a lancé le mini-jeu indique ensuite le perdant dans l'appli. Le 21 est présent dans les modes Chill, Bar et Harr.</p>
<p>Pour aller plus loin : <a href="/mini-jeux/le-21/strategie/">la stratégie pour ne pas tomber sur 21</a> et <a href="/mini-jeux/le-21/idees-de-regles/">50 idées de règles à ajouter</a>. Les règles générales d'apéruno sont sur la page <a href="/regles/">règles du jeu</a>.</p>
`,
  faq: [
    {
      q: "Quelles sont les règles du jeu du 21 ?",
      a: "Les joueurs comptent à tour de rôle à partir de 1, en disant chacun 1, 2 ou 3 nombres consécutifs. Celui qui est obligé de dire 21 perd la manche. Selon les groupes, on ajoute des changements de sens ou des règles inventées.",
    },
    {
      q: "Que se passe-t-il quand on dit 2 nombres au 21 ?",
      a: "Dans beaucoup de groupes, dire 2 nombres inverse le sens de rotation : c'est le joueur précédent qui reprend le compte. Ce n'est pas une règle universelle, il vaut mieux se mettre d'accord avant de commencer.",
    },
    {
      q: "Quelle est la variante du 21 où l'on invente des règles ?",
      a: "Celui qui dit 21 perd la manche mais invente une règle qui s'applique ensuite, par exemple remplacer le 7 par un clap dans les mains. Les règles s'accumulent au fil des manches et rendent le comptage de plus en plus difficile.",
    },
    {
      q: "Quelle est la règle du 21 dans apéruno ?",
      a: "Chaque joueur dit 1, 2 ou 3 nombres qui se suivent, mais il est interdit de dire le même nombre de nombres que le joueur précédent. Celui qui tombe sur 21 perd.",
    },
    {
      q: "Existe-t-il une stratégie pour gagner au 21 ?",
      a: "À plusieurs, aucune stratégie ne garantit la victoire, mais la fin de partie se calcule : avec la règle d'apéruno, celui qui doit parler sur 20, ou sur 19 juste après un nombre seul, a perdu. Si le compte t'arrive sur 18, tu peux toujours piéger le joueur suivant.",
    },
    {
      q: "Combien de joueurs faut-il pour jouer au 21 ?",
      a: "On peut jouer dès 2 joueurs, mais le jeu est plus animé entre 4 et 8. Au-delà d'une douzaine, chacun parle rarement et la partie perd en rythme.",
    },
  ],
};
