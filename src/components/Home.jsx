import React, { useState } from "react";
import { sendSuggestion } from "../analytics.js";
import {
  GAMES, MODE_INFO, SUGGEST_EMAIL, SUPPORT_URL, APP_NAME, CONTACT_EMAIL, LEGAL_UPDATED,
  SITE_NAME, LEGAL_EDITOR, LEGAL_PUBLISHER, LEGAL_HOST, INSTAGRAM_URL, TIKTOK_URL,
  activeSeasonalGames,
} from "../game/constants.js";
import { SEASONS, seasonDates } from "../game/seasons.js";
import { RuleDiagram, hasRuleDiagram } from "./RuleDiagram.jsx";
import { Overlay, RichText } from "./common.jsx";
import { Logo, Snow, XMAS } from "./Logo.jsx";
import { t, tr, getLang, N_ } from "../i18n.js";
import { gameName, gameRule } from "../i18n/labels.js";

/* Texte traduit avec **gras** et des {éléments} JSX insérés (mots colorés…).
   Les {clés} absentes de `el` restent telles quelles. */
function rich(s, el = {}, bClass) {
  return String(s).split(/(\*\*[^*]+\*\*|\{\w+\})/g).map((x, i) => {
    if (x.startsWith("**") && x.endsWith("**") && x.length > 4) return <b key={i} className={bClass}>{x.slice(2, -2)}</b>;
    const m = /^\{(\w+)\}$/.exec(x);
    if (m && m[1] in el) return <React.Fragment key={i}>{el[m[1]]}</React.Fragment>;
    return x;
  });
}

/* Pages juridiques : seul le texte français fait foi. */
function FrenchOnlyNote() {
  if (getLang() === "fr") return null;
  return <p className="muted mb" style={{ fontStyle: "italic" }}>🇫🇷 {t("Ce texte juridique est disponible uniquement en français.")}</p>;
}


/* Logos officiels (tracés Simple Icons, viewBox 24×24), en couleur du texte. */
const IG_PATH = "M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.9005 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077";
const TT_PATH = "M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z";
function SocialIcon({ d }) {
  return <svg className="social-ic" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d={d} /></svg>;
}

const suggestMailto = (msg = "") => `mailto:${SUGGEST_EMAIL}` +
  `?subject=${encodeURIComponent("apéruno — suggestion d'amélioration")}` +
  `&body=${encodeURIComponent(t("Salut !\n\nVoici mon idée pour améliorer apéruno :") + "\n\n" + msg)}`;

export function Home({ go }) {
  return (
    <div className="fade">
      {XMAS && <Snow />}
      <div style={{ position: "relative", marginTop: 24, marginBottom: 30 }}>
        <span className="apr-deco" style={{ left: 6, top: -6 }}>🍸</span>
        <span className="apr-deco" style={{ right: 10, top: 64 }}>🃏</span>
        <span className="apr-deco" style={{ left: 30, top: 86 }}>🍻</span>
        <Logo />
        <h1 className="apr-logo">
          <span className="a">apéruno</span>
          <span className="sub">{t("On se tue chill ou harr ?")}</span>
        </h1>
        <p className="muted home-pitch">
          {t("Le jeu à boire multijoueur en ligne et gratuit : crée un salon, invite tes potes et jouez ensemble depuis vos téléphones.")}
        </p>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <button className="btn btn-primary" onClick={() => go("create")}><span className="ico">🎴</span> {t("Créer une partie")}</button>
        <button className="btn btn-blue" onClick={() => go("join")}><span className="ico">🔗</span> {t("Rejoindre une partie")}</button>
        <button className="btn btn-ghost" onClick={() => go("rules")}><span className="ico">📜</span> {t("Règles & mini-jeux")}</button>
        <button className="btn btn-ghost" onClick={() => go("install")}><span className="ico">📱</span> {t("Installe l'app sur ton tél")}</button>
        <button className="btn btn-ghost" onClick={() => go("suggest")}><span className="ico">💡</span> {t("Suggérer une amélioration")}</button>
        <a className="btn btn-support" href={SUPPORT_URL} target="_blank" rel="noopener noreferrer" style={{ textDecoration: "none" }}><span className="ico">❤️</span> {t("Soutenir le projet")}</a>
      </div>

      <div className="social-row">
        <p className="muted dim">{t("Suis-nous 👇")}</p>
        <div className="social-links">
          <a className="social-btn" href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" aria-label={t("apéruno sur Instagram")}>
            <SocialIcon d={IG_PATH} /> Instagram
          </a>
          <a className="social-btn" href={TIKTOK_URL} target="_blank" rel="noopener noreferrer" aria-label={t("apéruno sur TikTok")}>
            <SocialIcon d={TT_PATH} /> TikTok
          </a>
        </div>
      </div>

      <div className="home-foot">
        <p className="muted dim">{t("🔞 Réservé aux 18 ans et plus — l'abus d'alcool est dangereux pour la santé, à consommer avec modération.")}</p>
        <p className="muted dim">
          <a onClick={() => go("terms")} className="foot-link">{t("CGU")}</a>
          <span> · </span>
          <a onClick={() => go("privacy")} className="foot-link">{t("Confidentialité")}</a>
          <span> · </span>
          <a onClick={() => go("legal")} className="foot-link">{t("Mentions légales")}</a>
        </p>
        {/* Vrais liens (crawlables) vers les pages de règles statiques, générées
            au build par seo/pages.js. */}
        <p className="muted dim">
          <a href="/regles/" className="foot-link">{t("Règles du jeu")}</a>
          <span> · </span>
          <a href="/mini-jeux/" className="foot-link">{t("Les mini-jeux à boire")}</a>
        </p>
      </div>
    </div>
  );
}

/* Porte d'âge affichée à l'arrivée : le joueur déclare sur l'honneur être
   majeur avant d'accéder au jeu (qui met en scène la consommation d'alcool). */
export function AgeGate({ onConfirm }) {
  const [refused, setRefused] = useState(false);

  if (refused) {
    return (
      <div className="overlay">
        <div className="sheet pop" style={{ textAlign: "center" }}>
          <div style={{ fontSize: 46 }}>🔞</div>
          <h2 className="h-title" style={{ marginTop: 8 }}>{t("Accès réservé aux majeurs")}</h2>
          <p className="muted mb">
            {rich(t("{app} est un jeu de soirée qui met en scène la consommation d'alcool, **strictement réservé aux personnes de 18 ans et plus**. Reviens quand tu seras majeur(e) 🍸"), { app: APP_NAME }, "w")}
          </p>
          <button className="btn btn-ghost" onClick={() => setRefused(false)}>{t("← Retour")}</button>
        </div>
      </div>
    );
  }

  return (
    <div className="overlay">
      <div className="sheet pop" style={{ textAlign: "center" }}>
        <div style={{ fontSize: 48 }}>🔞</div>
        <h2 className="h-title" style={{ marginTop: 8 }}>{t("Tu es bien majeur(e) ?")}</h2>
        <p className="muted mb">
          {rich(t("{app} est un jeu de soirée qui met en scène la consommation d'alcool. Il est **strictement réservé aux personnes de 18 ans et plus**. L'abus d'alcool est dangereux pour la santé, à consommer avec modération."), { app: APP_NAME }, "w")}
        </p>
        <p className="muted dim mb">
          {rich(t("En continuant, je déclare sur l'honneur être âgé(e) d'au moins 18 ans et accepter les **CGU** d'{app}."), { app: APP_NAME })}
        </p>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <button className="btn btn-primary" onClick={onConfirm}>
            {t("✅ Je confirme être majeur(e) sur l'honneur")}
          </button>
          <button className="btn btn-ghost" onClick={() => setRefused(true)}>
            {t("Je n'ai pas 18 ans")}
          </button>
        </div>
      </div>
    </div>
  );
}

/* Affichée juste après la porte d'âge, uniquement aux joueurs qui jouent
   depuis le navigateur (pas depuis le raccourci écran d'accueil). */
export function InstallPrompt({ onInstall, onClose }) {
  return (
    <div className="overlay">
      <div className="sheet pop" style={{ textAlign: "center" }}>
        <div style={{ fontSize: 48 }}>📱</div>
        <h2 className="h-title" style={{ marginTop: 8 }}>{t("Tu galères à retrouver le jeu ?")}</h2>
        <p className="muted mb">{t("Installe le raccourci écran sur ton tel, ça prend 2 secondes 🤠")}</p>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <button className="btn btn-primary" onClick={onInstall}>{t("J'installe le raccourci 😎")}</button>
          <button className="btn btn-ghost" onClick={onClose}>{t("Fermer")}</button>
        </div>
      </div>
    </div>
  );
}

export function Terms({ back }) {
  return (
    <div className="fade">
      <button className="btn btn-ghost btn-sm back" onClick={back}>{t("← Retour")}</button>
      <h2 className="h-title">{t("Conditions d'utilisation")}</h2>
      <FrenchOnlyNote />
      <p className="muted dim mb">{t("Dernière mise à jour : {date}", { date: t(LEGAL_UPDATED) })}</p>

      <div className="panel mb">
        <p className="b w mb-sm">🔞 Réservé aux majeurs</p>
        <p className="muted">{APP_NAME} est un jeu de soirée qui met en scène la consommation d'alcool. Il est <b>strictement réservé aux personnes de 18 ans et plus</b>. En utilisant l'application, tu déclares être majeur(e).</p>
      </div>

      <div className="panel mb">
        <p className="b w mb-sm">🍹 Consommation responsable</p>
        <p className="muted">L'abus d'alcool est dangereux pour la santé. Bois avec modération, jamais sous la contrainte, et arrête quand tu veux. Ne joue pas si tu es enceinte, si tu dois conduire, si tu prends des médicaments incompatibles ou si tu as un problème avec l'alcool. Chaque joueur reste seul responsable de ce qu'il boit. Les « gorgées », « secs » et « cul secs » proposés par le jeu peuvent toujours être remplacés par une boisson sans alcool.</p>
      </div>

      <div className="panel mb">
        <p className="b w mb-sm">📋 Usage de l'application</p>
        <p className="muted">{APP_NAME} est fourni gratuitement, « en l'état », sans garantie. Tu t'engages à ne pas en détourner l'usage et à ne pas y publier de contenu illicite, haineux ou portant atteinte à autrui (notamment dans les prénoms et photos). L'éditeur peut faire évoluer ou interrompre le service à tout moment.</p>
      </div>

      <div className="panel mb">
        <p className="b w mb-sm">👤 Compte joueur</p>
        <p className="muted">Tu peux jouer en <b>invité</b>, sans compte. Le compte (Google ou e-mail + mot de passe) est <b>facultatif et gratuit</b> : il sert à retrouver ton profil et tes statistiques. Tu es responsable de la confidentialité de ton mot de passe. Tu peux supprimer ton compte à tout moment depuis ton profil ; l'éditeur peut supprimer un compte en cas d'usage abusif (prénom ou photo illicites, notamment).</p>
      </div>

      <div className="panel mb">
        <p className="b w mb-sm">⚖️ Responsabilité</p>
        <p className="muted">L'éditeur décline toute responsabilité quant aux conséquences directes ou indirectes liées à l'utilisation du jeu et à la consommation d'alcool. L'utilisation se fait sous ta seule responsabilité.</p>
      </div>

      <div className="panel">
        <p className="b w mb-sm">✉️ Éditeur & contact</p>
        <p className="muted">Éditeur : {APP_NAME}. Contact : <a href={`mailto:${CONTACT_EMAIL}`} className="foot-link">{CONTACT_EMAIL}</a>. Les présentes conditions sont soumises au droit français.</p>
      </div>
    </div>
  );
}

export function Legal({ back }) {
  return (
    <div className="fade">
      <button className="btn btn-ghost btn-sm back" onClick={back}>{t("← Retour")}</button>
      <h2 className="h-title">{t("Mentions légales")}</h2>
      <FrenchOnlyNote />
      <p className="muted dim mb">{t("Dernière mise à jour : {date}", { date: t(LEGAL_UPDATED) })}</p>

      <div className="panel mb">
        <p className="b w mb-sm">✍️ Éditeur du site</p>
        <p className="muted">
          Le site <b>{SITE_NAME}</b> ({APP_NAME}) est édité par {LEGAL_EDITOR},
          personne physique. Contact :{" "}
          <a href={`mailto:${CONTACT_EMAIL}`} className="foot-link">{CONTACT_EMAIL}</a>.
        </p>
      </div>

      <div className="panel mb">
        <p className="b w mb-sm">📰 Directeur de la publication</p>
        <p className="muted">{LEGAL_PUBLISHER}.</p>
      </div>

      <div className="panel mb">
        <p className="b w mb-sm">☁️ Hébergeur</p>
        <p className="muted">{LEGAL_HOST}.</p>
      </div>

      <div className="panel mb">
        <p className="b w mb-sm">© Propriété intellectuelle</p>
        <p className="muted">
          Sauf mention contraire, l'ensemble des contenus de {APP_NAME} (nom, logo,
          textes, visuels, code) est protégé par le droit de la propriété
          intellectuelle et reste la propriété de son éditeur. Toute reproduction ou
          réutilisation sans autorisation est interdite.
        </p>
      </div>

      <div className="panel">
        <p className="b w mb-sm">⚖️ Droit applicable</p>
        <p className="muted">
          Le présent site est soumis au droit français. Pour toute question, écris à{" "}
          <a href={`mailto:${CONTACT_EMAIL}`} className="foot-link">{CONTACT_EMAIL}</a>.
        </p>
      </div>
    </div>
  );
}

export function Privacy({ back }) {
  return (
    <div className="fade">
      <button className="btn btn-ghost btn-sm back" onClick={back}>{t("← Retour")}</button>
      <h2 className="h-title">{t("Politique de confidentialité")}</h2>
      <FrenchOnlyNote />
      <p className="muted dim mb">{t("Dernière mise à jour : {date}", { date: t(LEGAL_UPDATED) })}</p>

      <div className="panel mb">
        <p className="b w mb-sm">👤 Responsable</p>
        <p className="muted">Le responsable du traitement est {APP_NAME}. Pour toute question ou pour exercer tes droits : <a href={`mailto:${CONTACT_EMAIL}`} className="foot-link">{CONTACT_EMAIL}</a>.</p>
      </div>

      <div className="panel mb">
        <p className="b w mb-sm">🗂️ Données collectées</p>
        <p className="muted">
          <b className="w">Pour tous les joueurs</b><br />
          • le <b>prénom</b> que tu saisis ;<br />
          • une <b>photo de profil</b>, <b>facultative</b> ;<br />
          • un <b>identifiant d'appareil</b> (stocké dans ton navigateur) et un <b>identifiant Firebase</b> (anonyme pour un invité) ;<br />
          • l'<b>historique de tes parties</b> : date, mode de jeu, nombre de joueurs, partie terminée ou non, victoire ;<br />
          • des <b>données techniques</b> gérées par notre hébergeur (adresse IP, journaux) nécessaires au fonctionnement.<br />
          <b className="w">Si tu crées un compte</b> (facultatif)<br />
          • ton <b>adresse e-mail</b> (ou ton compte <b>Google</b> : nom, e-mail, photo) ;<br />
          • ton <b>mot de passe</b>, géré par Firebase Authentication : il n'est jamais stocké en clair et nous n'y avons pas accès ;<br />
          • ton <b>prénom</b> et ta <b>photo de profil</b> par défaut.<br />
          Nous n'enregistrons <b>pas</b> ce que tu bois pendant les parties : le récap des gorgées s'efface avec le salon.
        </p>
      </div>

      <div className="panel mb">
        <p className="b w mb-sm">🎯 Finalités & base légale</p>
        <p className="muted">
          • <b>Faire fonctionner le jeu</b> multijoueur en temps réel (exécution du service).<br />
          • <b>Ton compte</b> : te reconnecter automatiquement, pré-remplir ton prénom et ta photo, t'afficher ton profil et tes statistiques (exécution du service que tu demandes en créant un compte).<br />
          • <b>Mesure d'audience</b> : compter les parties et les joueurs, d'une soirée à l'autre, pour améliorer le jeu (intérêt légitime). Tu peux t'y opposer en effaçant tes données depuis ton profil.<br />
          • L'ajout d'une <b>photo</b> repose sur ton <b>consentement</b> : tu peux jouer sans photo, et ne pas en ajouter n'empêche rien.
        </p>
      </div>

      <div className="panel mb">
        <p className="b w mb-sm">☁️ Hébergement & partage</p>
        <p className="muted">Les données sont hébergées via <b>Google Firebase</b> (Firestore / Authentification). Un suivi des parties (date, mode, prénoms et identifiants des joueurs) est aussi tenu dans un tableur privé <b>Google Sheets</b>, accessible au seul éditeur. Les <b>suggestions</b> envoyées via le formulaire (message, et prénom / e-mail si tu les indiques) y sont aussi enregistrées et nous sont transmises par e-mail (Gmail), uniquement pour te répondre et améliorer le jeu. Le prénom et la photo que tu choisis sont visibles par les autres joueurs du <b>même salon</b>. Ton profil et ton historique ne sont visibles que par toi. Nous ne vendons ni ne louons tes données, et ne les utilisons pas à des fins publicitaires.</p>
      </div>

      <div className="panel mb">
        <p className="b w mb-sm">⏳ Conservation</p>
        <p className="muted">
          • Les <b>salons</b> (prénoms, photos, état de partie) sont <b>supprimés automatiquement</b> après environ <b>12 h d'inactivité</b>.<br />
          • <b>Invité</b> : ta photo n'est <b>jamais conservée</b> au-delà du salon. Ton identifiant anonyme, ton prénom et ton historique de parties sont effacés <b>25 mois après ta dernière visite</b>.<br />
          • <b>Compte</b> : ton profil et tout ton historique sont conservés tant que tu reviens jouer, et effacés après <b>3 ans sans visite</b>.<br />
          • Les identifiants stockés dans ton navigateur restent tant que tu ne les effaces pas (vider les données du site les supprime).
        </p>
      </div>

      <div className="panel">
        <p className="b w mb-sm">🔐 Tes droits</p>
        <p className="muted">Tu disposes d'un droit d'accès, de rectification, d'effacement, de portabilité et d'opposition. Depuis <b>ton profil</b> (icône en haut à droite), tu peux à tout moment modifier ton prénom et ta photo, te déconnecter, et <b>supprimer ton compte</b> (ou effacer tes données d'invité) : tout est effacé immédiatement. Pour toute autre demande, écris à <a href={`mailto:${CONTACT_EMAIL}`} className="foot-link">{CONTACT_EMAIL}</a>. Tu peux aussi saisir la <b>CNIL</b> (cnil.fr). Nous n'utilisons pas de cookies publicitaires, seulement du stockage local technique (session de connexion, préférences).</p>
      </div>
    </div>
  );
}

function CopyLink() {
  const [done, setDone] = useState(false);
  const copy = () => {
    try { navigator.clipboard && navigator.clipboard.writeText(window.location.href); } catch (e) {}
    setDone(true); setTimeout(() => setDone(false), 1800);
  };
  return (
    <a onClick={copy} style={{ color: "var(--gold)", textDecoration: "underline", cursor: "pointer" }}>
      {done ? t("lien copié ✅") : t("en cliquant ici")}
    </a>
  );
}

const SUGGEST_MAX = 3000;

/* Formulaire de suggestion (même envoi / même e-mail partout) :
   - page « Suggérer une amélioration » du menu (Suggest) ;
   - fenêtre « Ton avis m'intéresse ! » en fin de partie (SuggestModal). */
function SuggestForm({ onSent }) {
  const [message, setMessage] = useState("");
  const [name, setName] = useState(() => { try { return localStorage.getItem("aperuno_name") || ""; } catch (e) { return ""; } });
  const [contact, setContact] = useState("");
  const [website, setWebsite] = useState(""); // pot de miel (invisible)
  const [state, setState] = useState("idle"); // idle | sending | error
  const [err, setErr] = useState("");

  async function submit(e) {
    e.preventDefault();
    const msg = message.trim();
    if (msg.length < 5) return setErr(N_("Écris-nous un peu plus que ça 🙂")); // clé traduite au rendu
    setErr(""); setState("sending");
    try {
      await sendSuggestion({ message: msg, name: name.trim(), contact: contact.trim(), website });
      onSent();
    } catch (e2) { setState("error"); }
  }

  return (
    <form onSubmit={submit} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <textarea className="input" rows={7} maxLength={SUGGEST_MAX} required
        placeholder={t("Ton idée…")} value={message} onChange={(e) => setMessage(e.target.value)}
        style={{ resize: "vertical", minHeight: 140 }} />
      <p className="muted dim" style={{ textAlign: "right", marginTop: -6 }}>{message.length}/{SUGGEST_MAX}</p>
      <input className="input" placeholder={t("Ton prénom (facultatif)")} maxLength={40}
        value={name} onChange={(e) => setName(e.target.value)} />
      <input className="input" type="email" placeholder={t("Ton e-mail, pour te répondre (facultatif)")} maxLength={120}
        value={contact} onChange={(e) => setContact(e.target.value)} />
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true"
        value={website} onChange={(e) => setWebsite(e.target.value)}
        style={{ position: "absolute", left: "-9999px", width: 1, height: 1, opacity: 0 }} />
      {err && <p className="muted" style={{ color: "#ff8a8a" }}>{t(err)}</p>}
      {state === "error" && (
        <p className="muted" style={{ color: "#ff8a8a" }}>
          {rich(t("Oups, l'envoi a échoué. Réessaie, ou {link}."), { link: <a className="foot-link" href={suggestMailto(message)}>{t("envoie-la par e-mail")}</a> })}
        </p>
      )}
      <button className="btn btn-primary" type="submit" disabled={state === "sending"}>
        {state === "sending" ? t("Envoi…") : t("Envoyer 🚀")}
      </button>
      <p className="muted dim center">{t("Ton message (et ton e-mail si tu le donnes) sert uniquement à te répondre et à améliorer le jeu.")}</p>
    </form>
  );
}

export function Suggest({ back }) {
  const [sent, setSent] = useState(false);

  if (sent) return (
    <div className="fade">
      <button className="btn btn-ghost btn-sm back" onClick={back}>{t("← Retour")}</button>
      <h2 className="h-title">{t("Merci ! 🍻")}</h2>
      <p className="muted mb">{t("Ta suggestion est bien partie. On lit tout, promis.")}</p>
      <button className="btn btn-primary" onClick={back}>{t("Retour à l'accueil")}</button>
    </div>
  );

  return (
    <div className="fade">
      <button className="btn btn-ghost btn-sm back" onClick={back}>{t("← Retour")}</button>
      <h2 className="h-title">{t("Suggérer une amélioration 💡")}</h2>
      <p className="muted mb">{t("Une idée de mini-jeu, un bug, une règle à changer ? Dis-nous tout !")}</p>
      <SuggestForm onSent={() => setSent(true)} />
    </div>
  );
}

/* Fin de partie : même formulaire, dans une fenêtre fermable (croix). */
export function SuggestModal({ onClose }) {
  const [sent, setSent] = useState(false);
  return (
    <Overlay onClose={onClose}>
      {sent ? (
        <div style={{ textAlign: "center" }}>
          <h2 className="h-title">{t("Merci ! 🍻")}</h2>
          <p className="muted mb">{t("Ta suggestion est bien partie. On lit tout, promis.")}</p>
          <button className="btn btn-primary" onClick={onClose}>{t("Fermer")}</button>
        </div>
      ) : (
        <>
          <h2 className="h-title">{t("Ton avis m'intéresse ! 💬")}</h2>
          <p className="muted mb">{t("Une idée de mini-jeu, un bug, une règle à changer ?")}</p>
          <SuggestForm onSent={() => setSent(true)} />
        </>
      )}
    </Overlay>
  );
}

export function Install({ back }) {
  const Step = ({ n, children }) => (
    <div className="step"><span className="step-n">{n}</span><span>{children}</span></div>
  );
  return (
    <div className="fade">
      <button className="btn btn-ghost btn-sm back" onClick={back}>{t("← Retour")}</button>
      <h2 className="h-title">{t("Installe apéruno 📱")}</h2>
      <p className="muted mb">{t("💡 Ajoute Apéruno à ton écran d'accueil pour l'ouvrir comme une vraie app !")}</p>

      <div className="panel mb">
        <p className="b w mb-sm"> {t("Sur iPhone (Safari)")}</p>
        <Step n="1">{rich(t("Ouvre le lien du jeu dans **Safari** (copie-colle l'adresse {copy} si besoin)."), { copy: <CopyLink /> })}</Step>
        <Step n="2">{rich(t("Appuie sur le bouton **Partager** {hint}."), { hint: <span className="dim">{t("(le carré avec une flèche ↑, en bas de l'écran)")}</span> })}</Step>
        <Step n="3">{rich(t("Fais défiler et choisis **« Sur l'écran d'accueil »**."))}</Step>
        <Step n="4">{rich(t("Appuie sur **Ajouter** — l'icône apéruno apparaît sur ton écran d'accueil ! 🍸"))}</Step>
      </div>

      <div className="panel">
        <p className="b w mb-sm">{t("🤖 Sur Android (Chrome)")}</p>
        <Step n="1">{rich(t("Ouvre le lien du jeu dans **Chrome** (copie-colle l'adresse {copy} si besoin)."), { copy: <CopyLink /> })}</Step>
        <Step n="2">{rich(t("Appuie sur les **⋮ trois petits points** (en haut à droite)."))}</Step>
        <Step n="3">{rich(t("Choisis **« Ajouter à l'écran d'accueil »** (ou « Installer l'application »)."))}</Step>
        <Step n="4">{rich(t("Confirme avec **Ajouter**. 🍸"))}</Step>
      </div>
    </div>
  );
}

export function Rules({ back }) {
  // Mini-jeux classiques (toujours là) + éphémère(s) de la période en cours.
  const classics = GAMES.filter((g) => !g.seasonal);
  const seasonal = activeSeasonalGames();
  const C = (color, txt) => <b style={{ color }}>{txt}</b>;
  return (
    <div className="fade">
      <button className="btn btn-ghost btn-sm back" onClick={back}>{t("← Retour")}</button>
      <h2 className="h-title">{t("Règles")}</h2>
      <div className="panel mb">
        <p className="muted"><b className="w">{t("🎯 Objectif :")}</b> {t("Se débarrasser de toutes ses cartes. Le premier à vider son jeu gagne et distribue un cul sec 🥃.")}</p>
      </div>
      <div className="panel mb">
        <p className="muted">
          <b className="w">{t("Chaque tour :")}</b><br />
          {rich(t("1️⃣ Tu **pioches** obligatoirement une carte — ou tu **récupères** celle du dessus de la défausse ♻️."))}<br />
          {rich(t("2️⃣ Puis tu **joues** une carte — ou tu en **défausses** une de ton choix 🗑️."))}<br /><br />
          {rich(t("🍻 Une {gorgee} se **distribue** : tu choisis le joueur qui boit. Il peut la refuser avec un {joker} ou la renvoyer avec une {relance}."), {
            gorgee: C("#ff6f86", t("carte gorgée")), joker: C("#27d17c", t("Joker")), relance: C("#ff9b2f", t("Relance")),
          })}<br /><br />
          {rich(t("♻️ Toutes les cartes se récupèrent dans la défausse, sauf les **mini-jeux** et les **échanges de main**, et chaque carte **une seule fois** par partie (une carte non récupérable apparaît grisée)."))}<br /><br />
          {rich(t("Comme tu pioches puis joues, pour réduire ta main il faut poser **plusieurs cartes d'un coup** ou jouer en réaction :"))}<br />
          • {rich(t("{same} → empile-les (2 × « 2 gorgées » = 4 gorgées)."), { same: C("#ff6f86", t("Cartes identiques")) })}<br />
          • {rich(t("{swap} → tu échanges toute ta main avec un adversaire."), { swap: C("#00c6c6", t("Échange de main")) })}<br />
          • {rich(t("{joker} / {relance} → se jouent en réaction (et quittent ta main)."), { joker: C("#27d17c", t("Joker")), relance: C("#ff9b2f", t("Relance")) })}
        </p>
      </div>
      <div className="panel mb">
        <p className="muted">
          {rich(t("{jeu} lancent un mini-jeu. En général, le **perdant du mini-jeu boit**."), { jeu: C("#37a6ff", t("Les cartes Jeu")) })}
        </p>
      </div>
      <h2 className="h-title" style={{ marginTop: 28 }}>{t("🎮 Les modes de jeu")}</h2>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        <div className="panel" style={{ padding: 14 }}>
          <b className="apr-serif" style={{ fontSize: 18 }}>{MODE_INFO.chill.emoji} {MODE_INFO.chill.name}</b>
          <p className="muted" style={{ marginTop: 6 }}>{t(MODE_INFO.chill.blurb)}</p>
        </div>
        <div className="panel bar-mini" style={{ padding: 14 }}>
          <b className="apr-serif" style={{ fontSize: 18 }}>{MODE_INFO.bar.emoji} {MODE_INFO.bar.name}</b>
          <p className="muted" style={{ marginTop: 6 }}>{t(MODE_INFO.bar.blurb)}</p>
        </div>
        <div className="panel harr-mini" style={{ padding: 14 }}>
          <b className="apr-serif" style={{ fontSize: 18 }}>{MODE_INFO.harr.emoji} {MODE_INFO.harr.name}</b>
          <p className="muted" style={{ marginTop: 6 }}>{t(MODE_INFO.harr.blurb)}</p>
        </div>
        <div className="panel" style={{ padding: 14 }}>
          <b className="apr-serif" style={{ fontSize: 18 }}>{MODE_INFO.premium.emoji} {MODE_INFO.premium.name}</b>
          <p className="muted" style={{ marginTop: 6 }}>{t(MODE_INFO.premium.blurb)}</p>
          <p className="muted dim" style={{ marginTop: 6 }}>{t("L'hôte règle le nombre de Jokers, +2, +4 (jusqu'à 5× la quantité habituelle), le nombre de chaque mini-jeu (0 à 10) et les gorgées infligées au perdant d'un mini-jeu. Les cartes gorgée/shot et Échange restent aux valeurs Harr.")}</p>
        </div>
      </div>
      {seasonal.length > 0 && (
        <>
          <h2 className="h-title" style={{ marginTop: 28 }}>✨ {seasonal.length > 1 ? t("Les mini-jeux éphémères") : t("Le mini-jeu éphémère du moment")}</h2>
          <p className="muted dim mb">{seasonal.length > 1 ? t("Présents dans le paquet uniquement pendant leur période — cartes bleu clair 💙") : t("Présent dans le paquet uniquement pendant sa période — cartes bleu clair 💙")}</p>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {seasonal.map((g) => {
              const se = SEASONS[g.seasonal];
              return (
                <div className="panel seasonal-mini" key={g.id} style={{ padding: 14 }}>
                  <div className="space">
                    <b className="apr-serif" style={{ fontSize: 18 }}>{gameName(g)}</b>
                    <span className="chip season-chip" style={{ flex: "0 0 auto" }}>{se.emoji} {t(se.name)}</span>
                  </div>
                  <p className="dim" style={{ marginTop: 4 }}>{tr(seasonDates(se.id))}</p>
                  <RichText className="muted mt" text={gameRule(g)} />
                </div>
              );
            })}
          </div>
        </>
      )}
      <h2 className="h-title" style={{ marginTop: 28 }}>{t("🎲 Les {n} mini-jeux", { n: classics.length })}</h2>
      <p className="muted dim mb">{t("🔥 = réservé au mode Harr · « in-app » = piloté par l'appli, « hors-app » = à l'oral / physique.")}</p>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {[...classics].sort((a, b) => gameName(a).localeCompare(gameName(b), getLang())).map((g) => {
          const horsApp = HORS_APP_KINDS.includes(g.kind);
          return (
            <div className={"panel" + (g.harrOnly ? " harr-mini" : "")} key={g.id} style={{ padding: 14 }}>
              <div className="space">
                <b className="apr-serif" style={{ fontSize: 18 }}>{gameName(g)}</b>
                <div className="row" style={{ gap: 6, flex: "0 0 auto" }}>
                  <span className="chip">{horsApp ? t("hors-app") : t("in-app")}</span>
                  {g.harrOnly && <span className="chip harr-chip">🔥 Harr</span>}
                </div>
              </div>
              <RichText className="muted mt" text={gameRule(g)} />
              {hasRuleDiagram(g.id) && <div className="mt"><RuleDiagram id={g.id} /></div>}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* Un jeu est « hors-app » quand l'appli ne fait que le lancer/annoncer (le jeu
   se joue à l'oral ou physiquement) ; sinon il est piloté « in-app ». */
const HORS_APP_KINDS = ["offapp", "facilitator", "regard", "inapp_connexion"];
