/* =========================================================================
   Page pilier : Undercover (/mini-jeux/undercover/)
   Remplace la page mini-jeu générique par un guide complet : règles
   classiques, rôles, répartition, idées de mots, stratégies, variantes, FAQ.
   Le corps est en HTML (balises simples), la FAQ alimente aussi le JSON-LD
   FAQPage. Mettre à jour `updated` à chaque modification du contenu.
   ========================================================================= */

export const undercover = {
  id: "imposteur",
  published: "2026-12-13",
  updated: "2026-12-13",
  title: "Undercover : règles du jeu, Mister White et idées de mots | apéruno",
  description: "Règles complètes d'Undercover (jeu de l'imposteur) : rôles, Mister White, répartition selon le nombre de joueurs, idées de mots, stratégies et variantes.",
  h1: "Undercover : les règles du jeu (et de Mister White)",
  lead: "<strong>Undercover</strong> est un jeu d'ambiance et de déduction qui se joue de 3 à 20 joueurs, sans matériel. Tous les joueurs reçoivent le même mot secret, sauf un ou plusieurs <strong>undercovers</strong>, qui ont un mot proche, et parfois <strong>Mister White</strong>, qui n'a aucun mot. Chacun décrit son mot à tour de rôle, puis le groupe vote pour éliminer les intrus. Une partie dure environ 10 minutes.",
  body: `
<h2>🧾 Undercover en bref</h2>
<div class="panel">
<ul>
<li><strong>Joueurs</strong> : 3 à 20 (idéal entre 5 et 10)</li>
<li><strong>Durée</strong> : 5 à 15 minutes par manche</li>
<li><strong>Matériel</strong> : aucun (des papiers ou une appli pour distribuer les mots)</li>
<li><strong>Âge</strong> : dès 10 ans avec des mots adaptés</li>
<li><strong>Autres noms</strong> : jeu de l'imposteur, Mister White, « l'intrus »</li>
</ul>
</div>

<h2>🎭 Les trois rôles</h2>
<div class="panel">
<p><strong>Les civils</strong> sont majoritaires et partagent tous le même mot, par exemple <em>Plage</em>. Leur but : repérer et éliminer les intrus.</p>
<p><strong>L'undercover</strong> reçoit un mot proche mais différent, par exemple <em>Piscine</em>. Au début, <u>il ne sait pas qu'il est l'undercover</u> : il doit le comprendre en écoutant les autres, puis se fondre dans la masse.</p>
<p><strong>Mister White</strong> ne reçoit aucun mot, mais il sait qu'il est Mister White. Il doit bluffer à partir de ce qu'il entend. S'il est éliminé, il a une dernière chance : <strong>deviner le mot des civils</strong>. S'il trouve, il gagne seul.</p>
</div>

<h2>🔁 Déroulé d'une partie</h2>
<div class="panel">
<p><strong>1. Distribution.</strong> Chaque joueur découvre son mot en secret (sur un papier ou sur son téléphone). Mister White voit seulement son rôle.</p>
<p><strong>2. Description.</strong> À tour de rôle, chacun donne <strong>un indice</strong> sur son mot : un mot ou une courte phrase, sans jamais prononcer le mot lui-même. Mister White ne commence jamais, sinon il n'aurait rien pour bluffer.</p>
<p><strong>3. Débat et vote.</strong> Après un tour de parole, on discute, puis tout le monde vote pour la personne qu'il pense être un intrus. Le joueur qui a le plus de voix est <strong>éliminé</strong> et révèle son rôle.</p>
<p><strong>4. On recommence.</strong> Les joueurs encore en jeu refont un tour d'indices, puis un vote, jusqu'à la fin de la partie.</p>
</div>

<h2>🏆 Qui gagne ?</h2>
<div class="panel">
<ul>
<li><strong>Les civils</strong> gagnent quand tous les undercovers et Mister White sont éliminés.</li>
<li><strong>Les undercovers</strong> gagnent s'ils restent en jeu jusqu'à être aussi nombreux que les civils.</li>
<li><strong>Mister White</strong> gagne s'il devine le mot des civils au moment de son élimination, ou s'il survit jusqu'à la fin.</li>
</ul>
<p>En cas d'égalité au vote, on débat à nouveau et on revote entre les ex æquo, ou un joueur désigné tranche.</p>
</div>

<h2>👥 Combien d'undercovers et de Mister White ?</h2>
<p>La répartition la plus courante selon le nombre de joueurs :</p>
<div class="panel">
<table>
<thead><tr><th>Joueurs</th><th>Civils</th><th>Undercovers</th><th>Mister White</th></tr></thead>
<tbody>
<tr><td>3</td><td>2</td><td>1</td><td>0</td></tr>
<tr><td>4</td><td>2</td><td>1</td><td>1</td></tr>
<tr><td>5</td><td>3</td><td>1</td><td>1</td></tr>
<tr><td>6 à 9</td><td>3 à 6</td><td>2</td><td>1</td></tr>
<tr><td>10 et plus</td><td>le reste</td><td>2 ou 3</td><td>1 ou 2</td></tr>
</tbody>
</table>
<p>À 3 joueurs, on joue sans Mister White. Au-delà, plus il y a de monde, plus on peut ajouter d'intrus, tant que les civils restent les plus nombreux.</p>
</div>

<h2>💡 Idées de mots pour Undercover</h2>
<p>Une bonne paire de mots est <strong>assez proche</strong> pour que l'undercover ne se trahisse pas au premier tour, mais <strong>assez différente</strong> pour que les indices finissent par diverger. Quelques exemples par thème :</p>
<div class="panel">
<table>
<thead><tr><th>Thème</th><th>Mot des civils</th><th>Mot de l'undercover</th></tr></thead>
<tbody>
<tr><td>Nourriture</td><td>Croissant</td><td>Pain au chocolat</td></tr>
<tr><td>Nourriture</td><td>Raclette</td><td>Fondue</td></tr>
<tr><td>Nourriture</td><td>Pizza</td><td>Burger</td></tr>
<tr><td>Boissons</td><td>Café</td><td>Thé</td></tr>
<tr><td>Animaux</td><td>Requin</td><td>Dauphin</td></tr>
<tr><td>Animaux</td><td>Chat</td><td>Lapin</td></tr>
<tr><td>Lieux</td><td>Plage</td><td>Piscine</td></tr>
<tr><td>Lieux</td><td>Camping</td><td>Hôtel</td></tr>
<tr><td>Lieux</td><td>Montagne</td><td>Volcan</td></tr>
<tr><td>Transports</td><td>Train</td><td>Métro</td></tr>
<tr><td>Transports</td><td>Vélo</td><td>Trottinette</td></tr>
<tr><td>Sport</td><td>Tennis</td><td>Ping-pong</td></tr>
<tr><td>Sport</td><td>Ski</td><td>Snowboard</td></tr>
<tr><td>Films &amp; séries</td><td>Harry Potter</td><td>Le Seigneur des anneaux</td></tr>
<tr><td>Héros</td><td>Batman</td><td>Spider-Man</td></tr>
<tr><td>Applis</td><td>Instagram</td><td>TikTok</td></tr>
<tr><td>Musique</td><td>Guitare</td><td>Violon</td></tr>
<tr><td>Fêtes</td><td>Mariage</td><td>Anniversaire</td></tr>
<tr><td>Maison</td><td>Douche</td><td>Baignoire</td></tr>
<tr><td>Métiers</td><td>Pompier</td><td>Policier</td></tr>
</tbody>
</table>
<p>Pour corser la partie, choisissez des paires très proches (<em>Fourchette / Cuillère</em>, <em>Lune / Soleil</em>). Pour des débutants, des paires plus éloignées (<em>Chien / Loup</em>).</p>
</div>

<h2>🧠 Stratégies pour gagner</h2>
<h3>Quand tu es civil</h3>
<div class="panel">
<ul>
<li>Donne des indices <strong>ni trop précis</strong> (Mister White devinerait le mot) <strong>ni trop vagues</strong> (on te soupçonnerait).</li>
<li>Repère les indices « à côté » : un joueur qui reste très général cache souvent quelque chose.</li>
<li>Méfie-toi de celui qui reprend presque mot pour mot l'indice d'un autre : c'est un réflexe classique de Mister White.</li>
</ul>
</div>
<h3>Quand tu es undercover</h3>
<div class="panel">
<ul>
<li>Au premier tour, reste sur un indice qui marche pour <strong>plusieurs mots proches</strong> du tien : tu ne sais pas encore si tu es dans la majorité.</li>
<li>Dès que tu as compris le mot des civils, aligne tes indices sur le leur.</li>
<li>Participe au débat et accuse quelqu'un : un joueur trop silencieux attire les votes.</li>
</ul>
</div>
<h3>Quand tu es Mister White</h3>
<div class="panel">
<ul>
<li>Écoute les premiers indices et cherche le <strong>point commun</strong> : c'est ta meilleure piste pour le mot.</li>
<li>Donne un indice large, qui colle à ce thème sans prendre de risque (« ça se partage », « on en a tous déjà vu »).</li>
<li>Si tu es éliminé, ne panique pas : récapitule les indices des civils, la réponse est souvent évidente.</li>
</ul>
</div>
<h2>🎲 Variantes</h2>
<div class="panel">
<ul>
<li><strong>Sans Mister White</strong> : plus simple pour une première partie ou à 3 joueurs.</li>
<li><strong>Double undercover</strong> : deux undercovers avec le même mot, qui peuvent former une alliance sans le savoir.</li>
<li><strong>Thème imposé</strong> : tous les mots d'une partie tournent autour d'un thème (cinéma, cuisine, voyage…).</li>
<li><strong>Indices chronométrés</strong> : 5 secondes pour donner son indice, pour accélérer le rythme.</li>
<li><strong>Version apéro</strong> : les joueurs éliminés ont un petit gage (ou une gorgée, avec ou sans alcool).</li>
</ul>
</div>

<h2>📱 Jouer à Undercover dans apéruno</h2>
<p>Dans <a href="/">apéruno</a>, Undercover fait partie des <a href="/mini-jeux/">mini-jeux de soirée</a> déclenchés par une carte Jeu. L'appli s'occupe de tout sur les téléphones des joueurs : distribution secrète des rôles et des mots, ordre de parole (Mister White ne commence jamais), vote secret et dépouillement, tentative de Mister White. La répartition est automatique : un undercover et un Mister White à partir de 4 joueurs, deux undercovers à partir de 6. Les mots d'apéruno sont pensés pour une soirée entre adultes.</p>
`,
  faq: [
    {
      q: "Combien de joueurs faut-il pour jouer à Undercover ?",
      a: "Il faut au moins 3 joueurs (2 civils et 1 undercover, sans Mister White). Le jeu est le plus intéressant entre 5 et 10 joueurs, et peut aller jusqu'à une vingtaine.",
    },
    {
      q: "L'undercover sait-il qu'il est undercover ?",
      a: "Non. L'undercover reçoit simplement un mot, comme les civils. Il doit comprendre qu'il est l'intrus en remarquant que les indices des autres ne collent pas tout à fait à son mot. Seul Mister White connaît son rôle dès le départ.",
    },
    {
      q: "Que se passe-t-il quand Mister White est éliminé ?",
      a: "Il a une dernière chance : il propose le mot des civils. S'il le trouve, il gagne la partie seul. Sinon, la partie continue entre les joueurs restants.",
    },
    {
      q: "Quelle est la différence entre Undercover et Mister White ?",
      a: "C'est le même jeu. Undercover désigne le joueur qui a un mot proche, et Mister White celui qui n'a aucun mot. Selon les groupes, on appelle le jeu Undercover, Mister White ou le jeu de l'imposteur.",
    },
    {
      q: "Comment choisir de bons mots pour Undercover ?",
      a: "Prenez deux mots de la même famille qui partagent plusieurs caractéristiques mais pas toutes : Café et Thé, Plage et Piscine, Ski et Snowboard. Trop proches, personne ne trouve l'intrus ; trop éloignés, l'undercover est démasqué dès le premier tour.",
    },
    {
      q: "Peut-on jouer à Undercover sans application ?",
      a: "Oui : un meneur écrit les mots sur des papiers pliés et les distribue au hasard, en laissant un papier blanc pour Mister White. Une appli comme apéruno évite simplement d'avoir besoin d'un meneur qui ne joue pas.",
    },
  ],
};
