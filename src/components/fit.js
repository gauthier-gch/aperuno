import { useLayoutEffect } from "react";

/* Réduit la police d'un texte qui déborde de sa boîte (noms de mini-jeux trop
   longs sur les cartes) : on part de la taille définie par le CSS et on
   diminue d'1 px jusqu'à ce que tout tienne (sans descendre sous `minPx`).
   `ref` : le texte (élément bloc, largeur 100 %) ; sa boîte = son parent,
   de hauteur bornée. */
export function useFitText(ref, key, minPx = 9) {
  useLayoutEffect(() => {
    const el = ref.current;
    const box = el && el.parentElement;
    if (!el || !box) return undefined;
    const overflows = () => {
      const cs = getComputedStyle(box);
      const boxH = box.clientHeight - (parseFloat(cs.paddingTop) || 0) - (parseFloat(cs.paddingBottom) || 0);
      if (boxH <= 0 || el.clientWidth <= 0) return false; // pas affiché
      return el.scrollWidth > el.clientWidth + 1 || el.offsetHeight > boxH + 1;
    };
    const fit = () => {
      el.style.fontSize = "";
      let size = parseFloat(getComputedStyle(el).fontSize) || 16;
      for (let guard = 0; overflows() && size > minPx && guard < 40; guard++) {
        size -= 1;
        el.style.fontSize = `${size}px`;
      }
    };
    // Réajuste seulement si ça déborde (pas de boucle avec nos propres changements).
    const check = () => { if (overflows()) fit(); };
    fit();
    // La police des cartes (Marcellus) peut arriver après le 1er rendu, et la
    // boîte peut changer de taille (CSS chargé, carte agrandie…).
    const fonts = document.fonts;
    if (fonts && fonts.addEventListener) fonts.addEventListener("loadingdone", fit);
    if (fonts && fonts.ready) fonts.ready.then(check);
    let ro = null;
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(check);
      ro.observe(box);
      ro.observe(el);
    }
    return () => {
      if (fonts && fonts.removeEventListener) fonts.removeEventListener("loadingdone", fit);
      if (ro) ro.disconnect();
    };
  }, [key, minPx]);
}
