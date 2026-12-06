import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import { ErrorBoundary } from "./ErrorBoundary.jsx";
import { PullToRefresh } from "./components/PullToRefresh.jsx";
import { Splash } from "./components/Splash.jsx";
import "./styles.css";
import { initLang } from "./i18n.js";

/* À chaque mise à jour majeure (changement de règles / format d'état), on
   purge le code de salon mémorisé : les anciennes parties en cours ne sont plus
   compatibles, ça évite de recharger un état périmé. L'identité du joueur
   (aperuno_client_id) est conservée. Les assets sont versionnés par Vite. */
const APP_VERSION = "8";
try {
  if (localStorage.getItem("aperuno_version") !== APP_VERSION) {
    localStorage.removeItem("aperuno_code");
    localStorage.setItem("aperuno_version", APP_VERSION);
  }
} catch (e) { /* localStorage indisponible : on ignore */ }

/* L'écran de chargement HTML (index.html) laisse place au même écran en
   React : on reprend là où sa jauge en était. */
let splashStart = 0;
try {
  const f = document.getElementById("boot-fill");
  if (f && f.parentElement) splashStart = Math.min(85, (100 * f.getBoundingClientRect().width) / f.parentElement.getBoundingClientRect().width) || 0;
} catch (e) { /* ignore */ }

/* Langue mémorisée (EN / ES) : dictionnaire chargé avant le premier rendu. */
initLang().finally(() => {
  createRoot(document.getElementById("root")).render(
    <ErrorBoundary><App /><PullToRefresh /><Splash start={splashStart} /></ErrorBoundary>
  );
});
