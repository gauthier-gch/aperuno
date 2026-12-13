/* =========================================================================
   Article satellite Undercover : astuces pour gagner
   (/mini-jeux/undercover/astuces-pour-gagner/)
   Stratégies avancées par rôle, erreurs classiques, lecture des joueurs,
   bluff, vote et égalités, exemples d'indices sur une paire donnée.
   ========================================================================= */

export default {
  game: "imposteur",
  slug: "astuces-pour-gagner",
  published: "2026-12-13",
  updated: "2026-12-13",
  title: "Comment gagner à Undercover : astuces et stratégies | apéruno",
  description: "Astuces pour gagner à Undercover en civil, en undercover ou en Mister White : bons et mauvais indices, bluff, lecture des joueurs, vote et égalités.",
  h1: "Comment gagner à Undercover : astuces pour être injouable",
  lead: "Pour gagner à <strong>Undercover</strong>, il faut donner des indices <strong>assez précis pour prouver que tu connais le mot, mais assez flous pour ne pas le livrer</strong>, puis voter avec méthode. La bonne stratégie change selon ton rôle : civil, undercover ou Mister White. Si tu découvres le jeu, commence par <a href=\"/mini-jeux/undercover/\">les règles d'Undercover</a> ; ici, on passe aux techniques qui font gagner.",
  body: `
<h2>🧩 La règle d'or : le bon niveau de précision</h2>
<p>Tout se joue sur un curseur. Un indice <strong>trop précis</strong> offre le mot à Mister White et alerte l'undercover. Un indice <strong>trop vague</strong> te rend suspect. Le bon indice est celui qui ne parle qu'aux joueurs qui ont ton mot, sans le nommer.</p>
<p>Pour tous les exemples de cette page, on prend la paire suivante : les civils ont <strong>Lion</strong>, l'undercover a <strong>Tigre</strong>.</p>
<div class="panel">
<table>
<thead><tr><th>Indice (civil, mot Lion)</th><th>Verdict</th><th>Pourquoi</th></tr></thead>
<tbody>
<tr><td>Animal</td><td>❌ Trop vague</td><td>N'importe qui peut le dire, tu passes pour Mister White</td></tr>
<tr><td>Crinière</td><td>❌ Trop précis</td><td>Mister White trouve « Lion » immédiatement</td></tr>
<tr><td>Le roi</td><td>❌ Trop précis</td><td>La référence au dessin animé est transparente</td></tr>
<tr><td>Félin</td><td>⚠️ Neutre</td><td>Vrai pour Lion et Tigre : ça ne départage personne</td></tr>
<tr><td>Savane</td><td>✅ Bon</td><td>Parlant pour les civils, mais l'undercover (Tigre) ne peut pas le reprendre sans mentir</td></tr>
<tr><td>Rugir en groupe</td><td>✅ Bon</td><td>Le lion vit en groupe, le tigre non : l'intrus aura du mal à suivre</td></tr>
</tbody>
</table>
</div>

<h2>👥 Astuces pour gagner quand tu es civil</h2>
<div class="panel">
<ul>
<li><strong>Vise la différence, pas le point commun.</strong> Un indice partagé par les deux mots (« félin ») ne sert à rien. Cherche ce qui n'appartient qu'à ton mot (« savane ») pour obliger l'undercover à se dévoiler.</li>
<li><strong>Dose selon ton rang de parole.</strong> En premier, reste mesuré : personne n'a encore parlé. En dernier, tu peux être plus pointu, car tu as entendu tout le monde.</li>
<li><strong>Note mentalement les indices.</strong> Au deuxième tour, compare : celui qui a dit « jungle » puis « orange » raconte une autre histoire que le reste du groupe.</li>
<li><strong>Méfie-toi des échos.</strong> Un joueur qui reformule l'indice précédent (« savane » puis « grandes plaines ») n'apporte rien de personnel : réflexe typique de Mister White.</li>
<li><strong>Ne crie pas victoire trop tôt.</strong> Si tu dis « c'est évident, c'est un lion ! », tu viens de donner le mot à Mister White.</li>
</ul>
</div>

<h2>🕵️ Astuces pour gagner quand tu es undercover</h2>
<p>L'undercover ne sait pas qu'il l'est : sa première mission est de le comprendre avant les autres.</p>
<div class="panel">
<ol>
<li><strong>Premier tour : joue la zone commune.</strong> Avec Tigre, dis « félin », « griffes » ou « chasseur » : ça marche aussi pour Lion, Panthère ou Guépard. Jamais « rayures », qui te condamne si tu es l'intrus.</li>
<li><strong>Écoute les décalages.</strong> Si quelqu'un dit « savane » ou « crinière » et que ça ne colle pas à ton mot, tu es très probablement l'undercover.</li>
<li><strong>Bascule sur le mot des civils.</strong> Dès que tu as deviné leur mot, donne des indices qui lui correspondent (« Afrique », « vit en groupe »), même s'ils sont faux pour toi.</li>
<li><strong>Prends part au débat.</strong> Accuse un joueur dont l'indice était flou. Un undercover silencieux attire les votes plus vite qu'un undercover bavard.</li>
<li><strong>Repère ton allié.</strong> À partir de 6 joueurs, il y a souvent deux undercovers avec le même mot. Si un autre joueur donne des indices « tigre », évite de l'accuser : à deux, la parité arrive plus vite.</li>
</ol>
</div>

<h2>👻 Astuces pour gagner quand tu es Mister White</h2>
<div class="panel">
<ul>
<li><strong>Parle le plus tard possible</strong> dans ton tour : chaque indice entendu avant toi est une information gratuite.</li>
<li><strong>Donne un indice « parapluie »</strong> qui couvre toute la catégorie suspectée : « impressionnant », « on le voit au zoo », « dangereux ».</li>
<li><strong>Ne reprends pas un mot déjà dit</strong> : c'est le signal que tout le monde guette.</li>
<li><strong>Accuse avec assurance</strong> au moment du débat : un Mister White qui accuse paraît sûr de son mot.</li>
</ul>
<p>Mister White a ses propres techniques de déduction : elles sont détaillées dans le guide <a href="/mini-jeux/undercover/mister-white/">Mister White : comment le jouer et deviner le mot</a>.</p>
</div>

<h2>🚫 Les erreurs classiques qui font perdre</h2>
<div class="panel">
<ul>
<li><strong>Donner un indice qui ne marche que pour son mot au premier tour</strong> quand on n'est pas sûr d'être civil.</li>
<li><strong>Rester silencieux pendant le débat</strong> : le groupe vote souvent contre celui qu'il n'a pas entendu.</li>
<li><strong>Changer d'indice à 180 degrés</strong> entre deux tours (« jungle » puis « savane ») : le revirement se voit.</li>
<li><strong>Voter par vengeance</strong> contre celui qui t'a accusé : tu gaspilles une voix et tu peux éliminer un civil.</li>
<li><strong>Prononcer le mot ou un dérivé</strong> (« lionceau » quand on a Lion) : c'est la fin de la partie pour ton camp.</li>
</ul>
</div>

<h2>👀 Comment lire les autres joueurs</h2>
<p>Undercover est autant un jeu de psychologie que de vocabulaire. Quelques signaux à surveiller :</p>
<div class="panel">
<ul>
<li><strong>L'hésitation avant l'indice</strong> : un civil trouve vite, quelqu'un qui cherche longtemps calcule peut-être un indice compatible avec plusieurs mots.</li>
<li><strong>Le joueur qui demande de répéter</strong> les indices précédents : il récolte des informations.</li>
<li><strong>Les indices « définition »</strong> (« c'est un animal sauvage ») : corrects mais creux, ils trahissent souvent celui qui n'a pas le mot.</li>
<li><strong>Les alliances soudaines</strong> : deux joueurs qui se défendent mutuellement peuvent partager le même mot d'undercover.</li>
<li><strong>Le rire nerveux</strong> au moment où quelqu'un donne un indice inattendu : souvent l'undercover qui vient de comprendre son rôle.</li>
</ul>
<p>Attention : ces signaux sont des indices, pas des preuves. Certains joueurs hésitent toujours, même avec le bon mot.</p>
</div>

<h2>🎭 Bluffer sans se faire prendre</h2>
<div class="panel">
<ol>
<li><strong>Reste constant</strong> : garde le même ton, le même temps de réflexion, que tu sois civil ou intrus.</li>
<li><strong>Construis une histoire</strong> : tes indices successifs doivent dessiner un seul objet cohérent (« savane », puis « vit en groupe », puis « on l'entend de loin »).</li>
<li><strong>Bluffe à l'envers</strong> : en civil, un indice légèrement décalé peut attirer Mister White sur une fausse piste… mais au risque d'être soupçonné. À réserver aux joueurs confiants.</li>
<li><strong>Défends-toi avec un détail</strong> : si on t'accuse, explique ton indice avec un exemple concret plutôt qu'avec un « je te jure ».</li>
</ol>
</div>

<h2>🗳️ Gérer le vote et les égalités</h2>
<div class="panel">
<p><strong>Compte les joueurs avant chaque vote.</strong> L'undercover gagne quand il atteint la parité avec les civils. Exemple : s'il reste 2 civils et 1 undercover, un vote qui élimine un civil donne 1 contre 1, et l'undercover gagne. À ce moment-là, les civils n'ont plus droit à l'erreur.</p>
<ul>
<li><strong>Coordonnez-vous en fin de partie</strong> : quand le nombre de joueurs est faible, les civils ont intérêt à se mettre d'accord sur une cible pendant le débat.</li>
<li><strong>Méfie-toi des égalités</strong> : un undercover peut chercher à disperser les voix pour éviter son élimination. Si deux joueurs sont à égalité, chacun doit plaider sa cause avec un argument précis.</li>
<li><strong>Ne vote pas « au hasard »</strong> pour éviter de te mouiller : une voix dispersée peut sauver l'intrus.</li>
</ul>
</div>

<h2>📱 Appliquer ces astuces dans apéruno</h2>
<p>Dans <a href="/">apéruno</a>, Undercover fait partie des <a href="/mini-jeux/">mini-jeux de soirée</a>. L'appli affiche l'ordre de parole (Mister White ne commence jamais) : regarde ta place dans l'ordre pour doser ton indice. Chaque joueur encore en jeu vote en secret sur son téléphone et le plus voté est éliminé ; en cas d'égalité, on tranche à l'oral et le lanceur désigne l'éliminé, d'où l'intérêt d'avoir un argument prêt. Les joueurs éliminés boivent une gorgée, avec ou sans alcool. Besoin de paires pour vous entraîner hors appli ? Piochez dans nos <a href="/mini-jeux/undercover/idees-de-mots/">150 idées de mots pour Undercover</a>.</p>
`,
  faq: [
    {
      q: "Quel est le meilleur indice à donner à Undercover ?",
      a: "Le meilleur indice décrit une caractéristique propre à ton mot sans le nommer et sans être trop évident. Avec Lion, « savane » est meilleur que « animal » (trop vague) ou « crinière » (trop précis).",
    },
    {
      q: "Comment savoir si je suis l'undercover ?",
      a: "Écoute les indices des autres joueurs : si plusieurs d'entre eux ne collent pas à ton mot, tu es probablement l'undercover. Aligne alors tes indices sur le mot que les autres semblent avoir.",
    },
    {
      q: "Comment repérer l'undercover à Undercover ?",
      a: "Compare les indices tour après tour : l'undercover donne souvent des indices très généraux au début, puis des indices légèrement décalés par rapport au reste du groupe. Un joueur qui change brusquement de piste est aussi suspect.",
    },
    {
      q: "Que faire en cas d'égalité au vote à Undercover ?",
      a: "Selon les règles classiques, on débat à nouveau et on revote entre les ex æquo. Dans apéruno, le groupe tranche à l'oral et le joueur qui a lancé le mini-jeu désigne l'éliminé.",
    },
  ],
};
