/* =========================================================================
   Article satellite C'est un 10 mais : astuces
   (/mini-jeux/c-est-un-10-mais/astuces/)
   Calibrer son défaut selon la note visée (échelle 1 à 9 sur un même
   personnage), bien estimer la note, et calcul des écarts (version apéruno)
   avec exemples chiffrés vérifiés.
   ========================================================================= */

export default {
  game: "dix",
  slug: "astuces",
  published: "2026-12-13",
  updated: "2026-12-13",
  title: "C'est un 10 mais : astuces pour faire deviner la note | apéruno",
  description: "Astuces pour « c'est un 10 mais » : calibrer son défaut selon la note visée (exemples de 1 à 9), bien estimer la note cachée et calculer les écarts.",
  h1: "C'est un 10 mais : astuces pour faire deviner (et deviner) la note",
  lead: "Pour faire deviner une note dans <strong>« c'est un 10 mais »</strong>, choisis un défaut dont la gravité fait consensus et colle-le à une échelle partagée : manie attendrissante pour un 9, agacement quotidien pour un 6, défaut rédhibitoire pour un 1. Pour deviner, vise la note que donnerait <strong>la moyenne du groupe</strong>, pas la tienne, et rapproche-toi de 5 quand le défaut est ambigu. Les règles complètes sont sur la page <a href=\"/mini-jeux/c-est-un-10-mais/\">C'est un 10 mais : règles du jeu et idées</a>.",
  body: `
<h2>🧭 Le principe à retenir : lanceur et devineurs sont dans le même camp</h2>
<p>Dans la version note cachée de « c'est un 10 mais », le lanceur n'a <strong>aucun intérêt à bluffer</strong>. Chaque devineur perd l'écart entre sa note et la carte, et le lanceur perd la moyenne de ces écarts : plus le groupe vise juste, moins tout le monde perd. Le lanceur doit donc être <strong>le plus clair possible</strong>, et les devineurs peuvent le prendre au mot.</p>

<h2>🎯 Astuces pour le lanceur : calibrer son défaut selon la note</h2>
<h3>Partir d'une échelle de référence</h3>
<p>Avant de chercher un défaut, situe ta carte sur une échelle simple. Elle n'a rien d'officiel, mais la plupart des groupes raisonnent ainsi :</p>
<div class="panel">
<table>
<thead><tr><th>Carte</th><th>Type de défaut</th><th>Question à se poser</th></tr></thead>
<tbody>
<tr><td>9</td><td>Manie attendrissante</td><td>Est-ce que ça pourrait presque être mignon ?</td></tr>
<tr><td>8</td><td>Petite manie un peu ridicule</td><td>Est-ce qu'on en rirait sans jamais s'en plaindre ?</td></tr>
<tr><td>7</td><td>Léger agacement</td><td>Est-ce que ça agace une fois par semaine ?</td></tr>
<tr><td>6</td><td>Agacement régulier</td><td>Est-ce que ça agace tous les jours, un peu ?</td></tr>
<tr><td>5</td><td>Vrai dilemme</td><td>Est-ce que la moitié du groupe partirait ?</td></tr>
<tr><td>4</td><td>Gros problème au quotidien</td><td>Est-ce que ça provoque des disputes ?</td></tr>
<tr><td>3</td><td>Problème de respect</td><td>Est-ce que ça manque d'égards pour les autres ?</td></tr>
<tr><td>2</td><td>Presque éliminatoire</td><td>Est-ce qu'on hésiterait à le présenter à ses amis ?</td></tr>
<tr><td>1</td><td>Rédhibitoire</td><td>Est-ce que plus rien ne peut rattraper ça ?</td></tr>
</tbody>
</table>
</div>

<h3>Une échelle de 1 à 9 sur un même personnage</h3>
<p>Le meilleur exercice pour calibrer : garder le même « 10 » et ne changer que le défaut. Imagine Sam, drôle, attentionné, qui cuisine divinement. C'est un 10 mais…</p>
<div class="panel">
<table>
<thead><tr><th>Note visée</th><th>Défaut de Sam</th></tr></thead>
<tbody>
<tr><td>9</td><td>il applaudit quand l'avion atterrit</td></tr>
<tr><td>8</td><td>il ne sait pas faire un créneau</td></tr>
<tr><td>7</td><td>il envoie des notes vocales de cinq minutes</td></tr>
<tr><td>6</td><td>il raconte ses rêves en détail chaque matin, pendant vingt minutes</td></tr>
<tr><td>5</td><td>il a toujours 45 minutes de retard, y compris à ton anniversaire</td></tr>
<tr><td>4</td><td>il annule vos plans au dernier moment, une fois sur deux</td></tr>
<tr><td>3</td><td>il mange tes restes dans le frigo et nie tout</td></tr>
<tr><td>2</td><td>il lit tes messages pendant que tu dors</td></tr>
<tr><td>1</td><td>il est méprisant avec les serveurs, à chaque restaurant</td></tr>
</tbody>
</table>
<p>Remarque comment la <strong>fréquence</strong> (« une fois sur deux », « chaque matin ») et la <strong>cible</strong> du défaut (soi-même, l'autre, des inconnus) font descendre la note. Ce sont tes deux meilleurs curseurs. Pour d'autres exemples classés par note, pioche dans <a href="/mini-jeux/c-est-un-10-mais/idees/">nos 150 idées de « c'est un 10 mais »</a>.</p>
</div>

<h3>Les erreurs qui dispersent les notes</h3>
<div class="panel">
<ul>
<li><strong>Le défaut qui divise</strong> : l'ananas sur la pizza, le foot à la télé, les chats. Certains mettront 9, d'autres 2. Parfait pour débattre, catastrophique pour faire deviner.</li>
<li><strong>Le défaut trop vague</strong> : « il est un peu bizarre » ne dit rien. Un défaut précis donne une note précise.</li>
<li><strong>Le défaut perso</strong> : ce qui t'insupporte, toi, n'insupporte pas forcément le groupe. Pense à la réaction moyenne.</li>
<li><strong>Le ton qui contredit le défaut</strong> : annoncer un défaut léger d'un air dramatique brouille les pistes. Le ton peut aider, s'il va dans le même sens.</li>
</ul>
<p>Dans apéruno, si ta carte ne t'inspire vraiment rien, tu peux demander une autre carte tant que personne n'a noté.</p>
</div>

<h2>🔍 Astuces pour les devineurs : bien estimer la note</h2>
<div class="panel">
<ul>
<li><strong>Pense à la moyenne du groupe</strong> : le lanceur cherche la note que le groupe donnerait, pas la tienne. Ton avis personnel n'est qu'un point de départ.</li>
<li><strong>Pense au lanceur</strong> : s'il adore les chats, « il n'aime pas les chats » est sans doute un 2 dans sa tête, même si tu t'en fiches.</li>
<li><strong>Écoute les détails</strong> : chaque précision (« tous les jours », « devant tes parents ») est là pour faire baisser la note. Un défaut sans détail est souvent un 8 ou un 9.</li>
<li><strong>Méfie-toi des défauts ambigus</strong> : si tu hésites entre deux notes éloignées, choisis le milieu. Hésiter entre 3 et 7 et répondre 5, c'est perdre au plus 2 si la carte est l'une des deux.</li>
<li><strong>Dans le doute total, réponds 5</strong> : la carte allant de 1 à 9, une note de 5 limite l'écart maximal à 4. Avec une note de 1 ou de 9, l'écart peut monter jusqu'à 8.</li>
</ul>
</div>

<h2>🧮 Le calcul des écarts, expliqué avec des exemples</h2>
<p>Dans la version apéruno, le calcul est simple et honnête : <strong>chaque devineur perd l'écart</strong> entre sa note et la carte (la différence, sans signe), et <strong>le lanceur perd la moyenne de tous les écarts</strong>, arrondie à l'entier le plus proche.</p>

<h3>Exemple 1 : une carte à 7, quatre devineurs</h3>
<div class="panel">
<table>
<thead><tr><th>Joueur</th><th>Note donnée</th><th>Écart avec la carte (7)</th></tr></thead>
<tbody>
<tr><td>Léa</td><td>6</td><td>1</td></tr>
<tr><td>Hugo</td><td>8</td><td>1</td></tr>
<tr><td>Inès</td><td>4</td><td>3</td></tr>
<tr><td>Tom</td><td>7</td><td>0</td></tr>
<tr><td><strong>Lanceur</strong></td><td>ne note pas</td><td>moyenne : (1 + 1 + 3 + 0) ÷ 4 = 1,25, arrondie à <strong>1</strong></td></tr>
</tbody>
</table>
<p>Tom a vu juste et ne perd rien, Léa et Hugo perdent 1, Inès perd 3, et le lanceur perd 1.</p>
</div>

<h3>Exemple 2 : quand la moyenne tombe pile au milieu</h3>
<div class="panel">
<p>Carte à 3, deux devineurs : l'un répond 4 (écart 1), l'autre répond 5 (écart 2). La moyenne vaut (1 + 2) ÷ 2 = 1,5, arrondie à <strong>2</strong> pour le lanceur : une moyenne qui tombe sur une demie est arrondie à l'entier supérieur.</p>
</div>

<h3>Ce que le calcul change à la stratégie</h3>
<div class="panel">
<ul>
<li><strong>Le lanceur paie pour un défaut flou</strong> : si les notes partent dans tous les sens, la moyenne des écarts grimpe et c'est lui qui trinque.</li>
<li><strong>Un seul devineur très loin pèse moins avec un grand groupe</strong> : à quatre devineurs, un écart de 4 ajoute 1 à la moyenne du lanceur ; à deux devineurs, il ajoute 2.</li>
<li><strong>Viser le milieu protège</strong> : répondre 5 à l'aveugle donne un écart moyen d'environ 2,2 si la carte est au hasard, contre 4 en répondant 1 ou 9. Mais un défaut bien choisi vaut toujours mieux que le hasard : écoute avant de te réfugier au milieu.</li>
</ul>
<p>Dans apéruno, les points perdus se comptent en gorgées, et toutes peuvent être prises avec une boisson sans alcool.</p>
</div>

<h2>📱 Mettre ces astuces en pratique dans apéruno</h2>
<p>Dans <a href="/">apéruno</a>, « C'est un 10 mais » est l'un des <a href="/mini-jeux/">mini-jeux de soirée</a> déclenchés par une carte Jeu. L'appli tire la carte du lanceur, recueille les notes de 1 à 9 sur les téléphones, dévoile la carte quand tout le monde a noté et calcule elle-même les écarts et la moyenne du lanceur. À toi de trouver le bon défaut, ou la bonne note.</p>
`,
  faq: [
    {
      q: "Comment faire deviner une note dans « c'est un 10 mais » ?",
      a: "Choisis un défaut précis dont la gravité fait consensus dans le groupe, puis ajuste avec la fréquence et la cible du défaut : plus il est fréquent et gêne les autres, plus la note baisse. Évite les défauts qui divisent, comme l'ananas sur la pizza.",
    },
    {
      q: "Quelle note donner quand on n'a aucune idée ?",
      a: "Réponds 5. Comme la carte va de 1 à 9, une note de 5 limite l'écart maximal à 4, alors qu'une note de 1 ou de 9 peut coûter jusqu'à 8.",
    },
    {
      q: "Combien perd le lanceur dans « c'est un 10 mais » ?",
      a: "Le lanceur perd la moyenne des écarts de tous les devineurs, arrondie. Par exemple, avec des écarts de 1, 1, 3 et 0, la moyenne vaut 1,25 et le lanceur perd 1.",
    },
    {
      q: "Le lanceur a-t-il intérêt à tromper les autres ?",
      a: "Non. Comme il perd la moyenne des écarts, le lanceur a tout intérêt à ce que le groupe trouve la bonne note. Son défaut doit être le plus clair possible.",
    },
  ],
};
