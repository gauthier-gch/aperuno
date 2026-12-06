import React, { useEffect, useRef, useState } from "react";
import { LANGS, setLang, useLang, t } from "../i18n.js";

/* Drapeau de la langue du téléphone, à côté du profil (tous les écrans).
   Un appui ouvre le choix Français / English / Español. Ne concerne QUE ce
   téléphone : chaque joueur d'un salon a sa propre langue. */
export function LangChip({ inline }) {
  const lang = useLang();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const cur = LANGS.find((l) => l.id === lang) || LANGS[0];

  // Fermeture au toucher en dehors du menu.
  useEffect(() => {
    if (!open) return;
    const close = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [open]);

  return (
    <div className={"lang-chip" + (inline ? " inline" : "")} ref={ref}>
      <button className="lang-btn" onClick={() => setOpen((o) => !o)} aria-label={t("Langue")} aria-expanded={open}>
        <span className="flag">{cur.flag}</span>
      </button>
      {open && (
        <div className="lang-menu pop" role="menu">
          {LANGS.map((l) => (
            <button key={l.id} role="menuitemradio" aria-checked={l.id === lang}
              className={"lang-item" + (l.id === lang ? " on" : "")}
              onClick={() => { setOpen(false); setLang(l.id); }}>
              <span className="flag">{l.flag}</span> {l.name}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
