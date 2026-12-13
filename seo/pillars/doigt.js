/* =========================================================================
   Page pilier : Jeu du doigt (/mini-jeux/jeu-du-doigt/)
   Guide complet : règles du jeu du doigt (jeu du verre), déroulé d'un tour,
   fin de partie, règle de la célébration, variantes, astuces, FAQ.
   Le corps est en HTML (balises simples), la FAQ alimente aussi le JSON-LD
   FAQPage. Mettre à jour `updated` à chaque modification du contenu.
   ========================================================================= */

export const doigt = {
  id: "doigt",
  published: "2026-12-13",
  updated: "2026-12-13",
  title: "Jeu du doigt : règles du jeu du verre et variantes | apéruno",
  description: "Règles du jeu du doigt (ou jeu du verre) : déroulé d'un tour avec exemple, quand on devine juste, fin de partie, célébration, variantes et astuces.",
  h1: "Jeu du doigt : les règles du jeu du verre",
  lead: "Le <strong>jeu du doigt</strong> est un jeu de soirée de bluff et de réflexes qui se joue de 3 à 10 joueurs autour d'un simple verre. Chaque joueur pose un doigt sur le bord du verre ; à tour de rôle, un joueur compte « 1, 2, 3 » et annonce combien de doigts resteront sur le verre, pendant que les autres décident en une fraction de seconde de retirer ou non le leur. Celui qui devine juste sort du jeu, et <strong>le dernier doigt resté sur le verre perd</strong>. Une partie dure de 2 à 5 minutes.",
  body: `
<h2>🧾 Le jeu du doigt en bref</h2>
<div class="panel">
<ul>
<li><strong>Joueurs</strong> : 3 à 10 (idéal entre 4 et 6, pour que tout le monde touche le verre)</li>
<li><strong>Durée</strong> : 2 à 5 minutes par partie</li>
<li><strong>Matériel</strong> : un verre (vide ou plein), c'est tout</li>
<li><strong>Type</strong> : bluff, réflexes et lecture des autres</li>
<li><strong>Autres noms</strong> : jeu du verre, selon les groupes ; une version proche se joue avec les pouces sur la table</li>
</ul>
</div>

<h2>📜 Comment jouer au jeu du doigt ?</h2>
<p>Les règles du jeu du doigt tiennent en quelques lignes, ce qui en fait un classique des apéros entre amis : on l'explique en trente secondes et on enchaîne les parties.</p>
<div class="panel">
<ol>
<li><strong>Mise en place.</strong> Placez un verre au centre de la table. Chaque joueur pose <strong>un doigt</strong> (souvent l'index) sur le bord du verre.</li>
<li><strong>Le compte.</strong> Le joueur dont c'est le tour, le <strong>lanceur</strong>, compte à voix haute : « 1, 2, 3… ».</li>
<li><strong>L'annonce.</strong> Sur le « 3 », il annonce un nombre : combien de doigts, <u>le sien compris</u>, resteront sur le verre.</li>
<li><strong>Le choix.</strong> Au même moment, chaque joueur (le lanceur aussi) décide de <strong>laisser son doigt</strong> sur le verre ou de <strong>le retirer</strong>. Retirer son doigt ne fait pas sortir du jeu : on le repose pour le tour suivant.</li>
<li><strong>Le verdict.</strong> On compte les doigts restés sur le verre. Si le nombre correspond à l'annonce, le lanceur a gagné son tour.</li>
<li><strong>Au suivant.</strong> Tout le monde repose son doigt et le rôle de lanceur passe au joueur suivant, dans le sens des aiguilles d'une montre.</li>
</ol>
</div>
<p>Le lanceur peut annoncer n'importe quel nombre entre 0 et le nombre de joueurs encore en jeu. Annoncer plus de doigts qu'il n'y a de joueurs est évidemment perdu d'avance. En cas de contestation (un doigt qui bouge après l'annonce, un geste ambigu), le groupe tranche à main levée et l'on rejoue le tour : mieux vaut fixer cette règle avant de commencer.</p>

<h2>🔢 Exemple d'un tour avec 5 joueurs</h2>
<div class="panel">
<p>Léa, Hugo, Inès, Sam et Tom ont chacun un doigt sur le verre. C'est à Léa de lancer.</p>
<ul>
<li>Léa compte « 1, 2, 3 » et annonce <strong>« 2 ! »</strong>. Elle a décidé de laisser son doigt.</li>
<li>Hugo et Sam retirent leur doigt ; Inès et Tom laissent le leur.</li>
<li>Il reste <strong>3 doigts</strong> sur le verre (Léa, Inès, Tom). Raté : Léa garde son doigt en jeu.</li>
</ul>
<p>C'est au tour d'Hugo. Il annonce <strong>« 1 ! »</strong> en retirant son doigt. Tout le monde le retire sauf Sam : il reste <strong>1 doigt</strong>. Gagné ! Hugo <strong>retire définitivement</strong> son doigt et sort de la partie. Les quatre autres continuent.</p>
</div>

<h2>✅ Que se passe-t-il quand on devine juste ?</h2>
<div class="panel">
<p>Quand le lanceur annonce le bon nombre, il <strong>retire définitivement son doigt</strong> du verre : il est sauvé et regarde la suite. Les joueurs restants reposent leur doigt et la partie continue avec un joueur de moins.</p>
<p>Chaque réussite réduit donc le nombre de doigts possibles : à 5 joueurs, on annonce entre 0 et 5 ; à 2 joueurs, il ne reste que 0, 1 ou 2. Plus la partie avance, plus il devient facile de deviner, et plus la tension monte.</p>
<p>Quand le lanceur se trompe, rien ne se passe : il garde son doigt et le tour passe au suivant.</p>
</div>

<h2>🏁 Qui perd au jeu du doigt ?</h2>
<div class="panel">
<p>La partie se joue jusqu'à ce qu'il ne reste qu'<strong>un seul doigt</strong> sur le verre. Le dernier joueur qui n'a pas réussi à retirer le sien <strong>perd la partie</strong> et reçoit le gage : une gorgée, un défi ou un point de pénalité, selon ce qui a été décidé avant de commencer.</p>
<p>Le duel final, à deux joueurs, est souvent le moment le plus tendu : chacun a une chance sur deux environ de trouver, et un seul bon tour suffit pour laisser l'autre seul face au verre.</p>
</div>

<h2>🎉 La règle de la célébration</h2>
<div class="panel">
<p>C'est la règle qui fait le sel du jeu : <strong>si tu célèbres ta réussite en retirant ton doigt, tu dois le remettre en jeu</strong>. Un cri de victoire, un bras levé, un « yes ! » trop bruyant, et ton doigt retourne sur le verre comme si de rien n'était.</p>
<p>Elle oblige à rester humble et attentif jusqu'au bout, et elle relance souvent une partie qui semblait pliée. Mettez-vous d'accord avant de commencer sur ce qui compte comme une célébration (un sourire discret passe, une danse non).</p>
</div>

<h2>🎲 Variantes du jeu du doigt</h2>
<div class="panel">
<ul>
<li><strong>Version avec les pouces</strong> : pas de verre. Chacun pose ses poings fermés sur la table, et l'on annonce combien de pouces seront levés. Même principe ; selon les groupes, on joue avec un seul pouce ou avec les deux.</li>
<li><strong>Version gages</strong> : au lieu d'une gorgée, le perdant tire un gage (imiter quelqu'un, chanter un refrain, raconter une anecdote).</li>
<li><strong>Annonces interdites</strong> : interdit d'annoncer 0, ou de répéter l'annonce du joueur précédent.</li>
<li><strong>Version express</strong> : le lanceur ne compte plus jusqu'à 3, il annonce directement. Réservé aux réflexes affûtés.</li>
<li><strong>Version apéro</strong> : le perdant boit une gorgée, avec ou sans alcool selon chacun.</li>
</ul>
<p>Retrouvez dix idées détaillées dans notre article <a href="/mini-jeux/jeu-du-doigt/variantes/">10 variantes du jeu du doigt</a>.</p>
</div>

<h2>🧠 Astuces pour ne pas finir dernier</h2>
<div class="panel">
<ul>
<li><strong>Annonce un nombre du milieu</strong> : si les autres décident un peu au hasard, les totaux extrêmes (tout le monde ou personne) sont les moins probables.</li>
<li><strong>Observe les habitudes</strong> : certains retirent toujours leur doigt quand ils sont lanceurs, d'autres jamais. Note qui est prévisible.</li>
<li><strong>Varie ton propre choix</strong> : si tu laisses toujours ton doigt, les autres vont s'en servir contre toi.</li>
<li><strong>Garde une tête de joueur de poker</strong>, surtout quand tu réussis : la règle de la célébration guette.</li>
</ul>
<p>Pour aller plus loin, avec les vraies probabilités de chaque annonce, lisez <a href="/mini-jeux/jeu-du-doigt/astuces/">nos astuces pour gagner au jeu du doigt</a>.</p>
</div>

<h2>📱 Jouer au jeu du doigt dans apéruno</h2>
<p>Dans <a href="/">apéruno</a>, le jeu du doigt fait partie des <a href="/mini-jeux/">mini-jeux de soirée</a> déclenchés par une carte Jeu, dans les modes Chill, Bar et Harr. Il se joue physiquement, autour d'un vrai verre : l'appli annonce le mini-jeu et rappelle ses règles, puis, une fois la partie terminée, le lanceur indique le perdant dans l'appli.</p>
<div class="panel">
<p><strong>La règle apéruno</strong> : chaque joueur pose un doigt sur le verre. Le lanceur compte 1, 2, 3 puis annonce combien de doigts resteront ; les autres retirent ou non leur doigt. Si le lanceur devine juste, il retire définitivement son doigt. Le dernier à pouvoir retirer son doigt perd et boit (une gorgée qui peut toujours être remplacée par une boisson sans alcool). Attention : si tu célèbres ta réussite en retirant ton doigt, tu dois le remettre en jeu.</p>
</div>
`,
  faq: [
    {
      q: "Quelles sont les règles du jeu du doigt ?",
      a: "Chaque joueur pose un doigt sur un verre. Le lanceur compte jusqu'à 3 et annonce combien de doigts resteront, pendant que chacun retire ou laisse son doigt. S'il devine juste, il retire définitivement son doigt ; le dernier doigt resté sur le verre perd.",
    },
    {
      q: "Combien de joueurs faut-il pour le jeu du doigt ?",
      a: "Il faut au moins 3 joueurs pour que le jeu ait de l'intérêt, et jusqu'à une dizaine tant que tout le monde peut toucher le verre. Le jeu est le plus rythmé entre 4 et 6 joueurs.",
    },
    {
      q: "Quelle est la différence entre le jeu du doigt et le jeu du verre ?",
      a: "Selon les groupes, c'est le même jeu sous deux noms : on l'appelle jeu du doigt parce qu'on pose un doigt, ou jeu du verre parce qu'on le pose sur un verre. Une version proche se joue avec les pouces sur la table.",
    },
    {
      q: "Le lanceur compte-t-il son propre doigt ?",
      a: "Oui. L'annonce porte sur le nombre total de doigts restés sur le verre, celui du lanceur compris. Le lanceur choisit lui aussi de laisser ou de retirer son doigt.",
    },
    {
      q: "Que se passe-t-il si on célèbre sa victoire ?",
      a: "Si tu célèbres ta réussite en retirant ton doigt, tu dois le remettre en jeu. Cette règle oblige à rester discret et peut relancer une partie qui semblait jouée.",
    },
    {
      q: "Peut-on jouer au jeu du doigt sans alcool ?",
      a: "Oui. Le perdant peut recevoir un gage, un point de pénalité ou boire une gorgée de soda ou d'eau. Le jeu fonctionne exactement de la même façon.",
    },
  ],
};
