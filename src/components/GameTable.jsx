import React, { useState, useRef, useEffect } from "react";
import { MYID, othersFromMe } from "../me.js";
import { ProfileChip } from "./Account.jsx";
import { LangChip } from "./LangChip.jsx";
import { CARD_INFO, GAMES, cardMeta } from "../game/constants.js";
import { seasonDates } from "../game/seasons.js";
import { CardFace } from "./CardFace.jsx";
import { useFitText } from "./fit.js";
import { Overlay, Ava, RichText } from "./common.jsx";
import { sortedHand, recoverError, REACT_FORCE_DELAY } from "../game/engine.js";
import { Minigame } from "../minigames/index.jsx";
import { RuleDiagram } from "./RuleDiagram.jsx";
import { t, tn, tr } from "../i18n.js";
import { drinkLabel, cardLabel, gameRule } from "../i18n/labels.js";

/* Main du joueur. Appui court → règles de la carte. Appui long → la carte
   grossit et se « décolle » : on la fait glisser à gauche / à droite pour
   changer sa place ; les autres cartes s'écartent. Au lâcher, le nouvel ordre
   est enregistré (coup reorderHand). */
const LONG_PRESS_MS = 380;
const MOVE_SLOP = 10; // px : au-delà avant l'appui long → c'est un défilement

function Hand({ hand, onOpen, onReorder, footer }) {
  const handRef = useRef(null);
  const g = useRef(null);            // geste en cours
  const suppressClick = useRef(false);
  const [drag, setDrag] = useState(null); // { id, from, to, dx }
  const [settling, setSettling] = useState(false); // coupe l'animation au lâcher

  // Pendant un glissé, on bloque le défilement natif de la main (et de la page).
  useEffect(() => {
    const el = handRef.current;
    if (!el) return;
    const onTouchMove = (e) => { if (g.current && g.current.active && e.cancelable) e.preventDefault(); };
    const onMenu = (e) => e.preventDefault(); // pas de menu contextuel à l'appui long
    el.addEventListener("touchmove", onTouchMove, { passive: false });
    el.addEventListener("contextmenu", onMenu);
    return () => { el.removeEventListener("touchmove", onTouchMove); el.removeEventListener("contextmenu", onMenu); };
  }, []);
  useEffect(() => () => g.current && clearTimeout(g.current.timer), []);

  const update = (x) => {
    const st = g.current;
    const el = handRef.current;
    // Défilement auto quand on approche du bord de la main.
    const r = el.getBoundingClientRect();
    if (x < r.left + 36) el.scrollLeft -= 12;
    else if (x > r.right - 36) el.scrollLeft += 12;
    const dx = x - st.x + (el.scrollLeft - st.scroll);
    const to = Math.max(0, Math.min(hand.length - 1, Math.round(st.from + dx / st.step)));
    setDrag({ id: st.id, from: st.from, to, dx });
  };

  const onDown = (e, c, i) => {
    if (e.button && e.button !== 0) return;
    suppressClick.current = false; // le navigateur n'émet pas toujours de clic après un appui long
    const target = e.currentTarget;
    const pid = e.pointerId;
    const st = { id: c.id, from: i, x: e.clientX, y: e.clientY, active: false, timer: null };
    st.timer = setTimeout(() => {
      const el = handRef.current;
      const cards = el.querySelectorAll(".card");
      const step = cards.length > 1
        ? cards[1].getBoundingClientRect().left - cards[0].getBoundingClientRect().left : 104;
      st.active = true; st.step = step; st.scroll = el.scrollLeft;
      try { target.setPointerCapture(pid); } catch (err) {}
      try { if (navigator.vibrate) navigator.vibrate(15); } catch (err) {}
      setDrag({ id: c.id, from: i, to: i, dx: 0 });
    }, LONG_PRESS_MS);
    g.current = st;
  };
  const onMove = (e) => {
    const st = g.current;
    if (!st) return;
    if (!st.active) {
      if (Math.abs(e.clientX - st.x) > MOVE_SLOP || Math.abs(e.clientY - st.y) > MOVE_SLOP) {
        clearTimeout(st.timer); g.current = null; // c'était un défilement
      }
      return;
    }
    update(e.clientX);
  };
  const end = (commit) => {
    const st = g.current;
    g.current = null;
    if (!st) return;
    clearTimeout(st.timer);
    if (!st.active) return;
    suppressClick.current = true; // l'appui long ne doit pas ouvrir la carte
    if (commit && drag && drag.to !== drag.from) {
      const ids = hand.map((c) => c.id);
      const [moved] = ids.splice(drag.from, 1);
      ids.splice(drag.to, 0, moved);
      onReorder(ids);
    }
    setSettling(true);
    setDrag(null);
    requestAnimationFrame(() => requestAnimationFrame(() => setSettling(false)));
  };

  const styleFor = (i, c) => {
    const id = c.id;
    if (!drag) return settling ? { transition: "none" } : undefined;
    // carte soulevée : fond opaque (le dégradé est translucide) pour masquer celles qu'elle survole
    if (id === drag.id) return { transform: `translateX(${drag.dx}px) scale(1.12)`, transition: "none", zIndex: 5, backgroundColor: cardMeta(c).color };
    const { from, to } = drag;
    const step = g.current ? g.current.step : 104;
    if (from < to && i > from && i <= to) return { transform: `translateX(${-step}px)`, transition: "transform .18s" };
    if (to < from && i >= to && i < from) return { transform: `translateX(${step}px)`, transition: "transform .18s" };
    return { transition: "transform .18s" };
  };

  return (
    <div className={"hand" + (drag ? " dragging" : "")} ref={handRef}>
      {hand.map((c, i) => (
        <CardFace key={c.id} c={c} className={drag && drag.id === c.id ? "lifted" : ""} style={styleFor(i, c)}
          onPointerDown={(e) => onDown(e, c, i)} onPointerMove={onMove}
          onPointerUp={() => end(true)} onPointerCancel={() => end(false)}
          onClick={() => {
            if (suppressClick.current) { suppressClick.current = false; return; }
            onOpen(c);
          }} />
      ))}
      {footer}
    </div>
  );
}

function CardSheet({ mode, card, hand, canPlay, close, onActionStack, onJeu, onEchange }) {
  const m = cardMeta(card);
  const g = card.type === "jeu" ? GAMES.find((x) => x.id === card.gameId) : null;
  const rule = g ? gameRule(g, mode) : t(CARD_INFO[card.type]);
  const sameCount = card.type === "action"
    ? hand.filter((c) => c.sips === card.sips && c.unit === card.unit).length : 1;
  const [qty, setQty] = useState(1);
  const ids = card.type === "action"
    ? hand.filter((c) => c.sips === card.sips && c.unit === card.unit).slice(0, qty).map((c) => c.id)
    : [card.id];
  const total = card.type === "action" ? card.sips * qty : 0;

  return (
    <Overlay onClose={close}>
      <div className="cardhead">
        <div className="mini-card" style={{ background: `linear-gradient(160deg,${m.color},${m.color}cc)`, boxShadow: `0 8px 20px ${m.glow}` }}>{m.ic}</div>
        <div>
          <span className="chip" style={{ borderColor: m.color }}>{t(m.tag)}</span>
          {m.season && <span className="chip season-chip" style={{ marginLeft: 6 }}>{m.season.emoji} {t(m.season.name)}</span>}
          <h3 className="h-title" style={{ margin: "6px 0 0" }}>{cardLabel(card)}</h3>
        </div>
      </div>
      {m.season && <p className="dim mb">{t("✨ Mini-jeu éphémère, {dates}.", { dates: seasonDates(m.season.id) })}</p>}
      <RichText className="muted mb" text={rule} />
      {g && <RuleDiagram id={g.id} />}
      {!canPlay && <p className="muted dim mb">{t("Ce n'est pas ton tour (ou tu dois d'abord piocher) — tu peux seulement consulter la règle.")}</p>}

      {canPlay && card.type === "action" && (
        <div className="col-gap">
          {sameCount > 1 && (
            <div className="space">
              <span className="muted">{t("Empiler des « {card} » identiques :", { card: cardLabel(card) })}</span>
              <div className="row" style={{ alignItems: "center" }}>
                <button className="btn btn-ghost btn-sm auto" disabled={qty <= 1} onClick={() => setQty((q) => Math.max(1, q - 1))}>−</button>
                <b style={{ minWidth: 18, textAlign: "center" }}>{qty}</b>
                <button className="btn btn-ghost btn-sm auto" disabled={qty >= sameCount} onClick={() => setQty((q) => Math.min(sameCount, q + 1))}>+</button>
              </div>
            </div>
          )}
          <button className="btn btn-primary" onClick={() => onActionStack(ids)}>{t("Distribuer — {drink} 🍻", { drink: drinkLabel(total, card.unit) })}</button>
        </div>
      )}
      {canPlay && card.type === "jeu" && <button className="btn btn-blue" onClick={onJeu}>{t("Lancer ce jeu 🎲")}</button>}
      {canPlay && card.type === "echange" && <button className="btn" style={{ background: "linear-gradient(135deg,#00c6c6,#0094c6)" }} onClick={onEchange}>{t("Échanger ma main 🔄")}</button>}
      {canPlay && card.type === "joker" && <p className="muted" style={{ color: "#27d17c" }}>{t("Garde-la : elle se déclenchera quand on t'enverra une gorgée.")}</p>}
      {canPlay && card.type === "plus" && <p className="muted" style={{ color: "#ff9b2f" }}>{t("Se joue en réaction quand on t'envoie une gorgée : tu renvoies la peine +{v} à un autre joueur.", { v: card.value })}</p>}
    </Overlay>
  );
}

/* Bouton « gorgées prises » du lanceur : seulement si le joueur visé ne
   répond pas au bout de REACT_FORCE_DELAY (sinon il ne peut pas jouer son
   joker / sa relance). */
function ReactForce({ reaction, act, busy }) {
  const [, tick] = useState(0);
  const left = Math.ceil(((reaction.at || 0) + REACT_FORCE_DELAY - Date.now()) / 1000);
  useEffect(() => {
    if (left <= 0) return;
    const i = setTimeout(() => tick((x) => x + 1), 1000);
    return () => clearTimeout(i);
  });
  if (left > 0) return <p className="muted dim mt">{t("Joueur absent ? Tu pourras valider à sa place dans {s} s.", { s: left })}</p>;
  return (
    <>
      <p className="muted dim mt mb">{t("Le joueur visé est absent et ne répond pas ?")}</p>
      <button className="btn btn-primary" disabled={busy} onClick={() => act({ type: "reactForce" })}>
        {t("✅ Valider « gorgées prises »")}
      </button>
    </>
  );
}

export function GameTable({ room, act, flash, leave, busy, online = {}, onProfile }) {
  const me = room.players.find((p) => p.id === MYID) || { hand: [] };
  const meIdx = room.players.findIndex((p) => p.id === MYID);
  const turnId = room.players[room.current] && room.players[room.current].id;
  const isMyTurn = turnId === MYID && !room.minigame && !room.reaction;
  const drawn = room.turn && room.turn.drawn;
  const mustDraw = isMyTurn && !drawn;
  const canPlay = isMyTurn && drawn;
  const top = room.discard[0];
  const topRef = useRef(null);
  useFitText(topRef, top ? top.id + cardLabel(top) : ""); // nom trop long : police réduite
  const [sheet, setSheet] = useState(null);
  const [target, setTarget] = useState(null);     // { cardIds } -> à qui la gorgée
  const [swap, setSwap] = useState(null);          // { cardId } -> échange de main
  const [discardPick, setDiscardPick] = useState(false); // choix de la carte à défausser
  const [reactPlus, setReactPlus] = useState(null);
  const [playerMenu, setPlayerMenu] = useState(null); // joueur sur lequel agir (passer / virer)
  const [kickConfirm, setKickConfirm] = useState(null); // confirmation avant de virer un joueur
  const [confirmLeave, setConfirmLeave] = useState(false); // confirmation avant de quitter
  const [drawReveal, setDrawReveal] = useState(null);      // carte piochée à révéler
  const pendingDraw = useRef(false);
  const drawFrom = useRef("deck"); // "deck" | "discard" (texte de la révélation)
  const prevHandIds = useRef(me.hand.map((c) => c.id));
  const isSorted = sortedHand(me.hand).every((c, i) => c.id === me.hand[i].id);
  const turnName = room.players[room.current] ? room.players[room.current].name : "";

  const requestLeave = () => setConfirmLeave(true);

  // Début de mon tour (je dois piocher) → le téléphone vibre. Initialisé à
  // false pour vibrer aussi quand je commence la partie. Pas d'API de
  // vibration sur iPhone (Safari) : la pioche mise en évidence prend le relais.
  const wasMustDraw = useRef(false);
  useEffect(() => {
    if (mustDraw && !wasMustDraw.current) {
      try { if (navigator.vibrate) navigator.vibrate([250, 120, 250]); } catch (e) {}
    }
    wasMustDraw.current = mustDraw;
  }, [mustDraw]);

  // Détecte ma carte piochée pour l'animer avant qu'elle rejoigne la main.
  const handKey = me.hand.map((c) => c.id).join(",");
  useEffect(() => {
    const ids = me.hand.map((c) => c.id);
    if (pendingDraw.current) {
      const added = me.hand.filter((c) => !prevHandIds.current.includes(c.id));
      if (added.length) { setDrawReveal(added[added.length - 1]); pendingDraw.current = false; }
    }
    prevHandIds.current = ids;
  }, [handKey]);
  useEffect(() => {
    if (!drawReveal) return;
    const tm = setTimeout(() => setDrawReveal(null), 1700);
    return () => clearTimeout(tm);
  }, [drawReveal]);

  const copyCode = () => {
    try { navigator.clipboard && navigator.clipboard.writeText(room.code); } catch (e) {}
    flash(t("Code {code} copié — partage-le pour rejoindre en cours de route 📋", { code: room.code }));
  };

  // Carte gorgée : on choisit toujours le joueur qui boit.
  function playActionStack(ids) { setSheet(null); setTarget({ cardIds: ids }); }
  function sendAction(targetId) { const tg = target; setTarget(null); act({ type: "action", cardIds: tg.cardIds, targetId }); }
  function playJeu(c) { setSheet(null); act({ type: "playJeu", cardId: c.id }); }
  function openEchange(c) { setSheet(null); setSwap({ cardId: c.id }); }
  function sendEchange(targetId) { const sw = swap; setSwap(null); act({ type: "echange", cardId: sw.cardId, targetId }); }
  function sendDiscard(cardId) { setDiscardPick(false); act({ type: "discardCard", cardId }); }
  // Récupérer la carte du dessus de la défausse (à la place de la pioche).
  const topErr = recoverError(top);
  function takeDiscard() {
    if (!mustDraw || busy) return;
    if (topErr) { flash(tr(topErr)); return; }
    pendingDraw.current = true; drawFrom.current = "discard";
    act({ type: "drawDiscard" });
  }

  return (
    <div className="fade">
      <div className="space" style={{ marginBottom: 6 }}>
        <span className="apr-logo" style={{ textAlign: "left" }}><span className="a" style={{ fontSize: 24 }}>apéruno</span></span>
        <div className="row" style={{ alignItems: "center", gap: 8 }}>
          <button className="chip code-chip auto" onClick={copyCode} title={t("Copier le code")}>🔑 {room.code}</button>
          <button className="btn btn-ghost auto quit-btn" onClick={requestLeave}>{t("Quitter la partie")}</button>
          <LangChip inline />
          {onProfile && <ProfileChip inline onClick={onProfile} />}
        </div>
      </div>

      <div className={"turnbar " + (isMyTurn ? "mine" : "") + (mustDraw ? " draw" : "")}>
        {mustDraw ? t("🃏 À toi — pioche d'abord une carte !")
          : canPlay ? t("🎯 À toi — joue une carte !")
          : t("Au tour de {name}", { name: turnName })}
      </div>
      {!room.minigame && !room.reaction && (
        <p className="muted dim center" style={{ marginBottom: 10 }}>{t("Un joueur absent ? Touche son avatar pour passer son tour ou le retirer du salon.")}</p>
      )}

      <div className="opps">
        {othersFromMe(room.players).map((p) => (
          <div className={"opp" + (p.id === (room.players[room.current] || {}).id ? " turn" : "")} key={p.id}
            onClick={() => !room.minigame && !room.reaction && setPlayerMenu(p)}
            style={!room.minigame && !room.reaction ? { cursor: "pointer" } : undefined}>
            <div className="av-wrap"><Ava p={p} size={40} online={online[p.id] !== false} /></div>
            <div className="stack">
              {Array.from({ length: Math.min(p.hand.length, 4) }).map((_, k) => (
                <div className="mini" key={k} style={{ left: k * 3, top: k * 2 }} />
              ))}
            </div>
            <div className="nm">{p.name}</div>
            <div className="cnt">{tn(p.hand.length, "{n} carte", "{n} cartes")}</div>
          </div>
        ))}
      </div>

      <div className="center-zone">
        <div className="pile">
          <div className={"pile-card pile-back" + (mustDraw && !busy ? " draw-now" : "")}
            onClick={() => { if (mustDraw && !busy) { pendingDraw.current = true; drawFrom.current = "deck"; act({ type: "drawTurn" }); } }}>{room.deck.length}</div>
          {mustDraw && !busy
            ? <div className="pile-lbl draw-lbl"><span className="draw-hand">👆</span>{t("Touche pour piocher")}</div>
            : <div className="pile-lbl">{t("Pioche")}</div>}
        </div>
        <div className="pile">
          {top
            ? <div className={"pile-card pile-discard" + (topErr ? " locked" : mustDraw && !busy ? " can-take" : "")}
                title={topErr ? tr(topErr) : t("Carte récupérable")}
                onClick={takeDiscard}
                style={{ background: `linear-gradient(160deg,${cardMeta(top).color},${cardMeta(top).color}cc)`, fontSize: 12, padding: 6, textAlign: "center", overflow: "hidden" }}><span className="fit" ref={topRef}>{cardLabel(top)}</span></div>
            : <div className="pile-card pile-empty">{t("vide")}</div>}
          {mustDraw && !busy && top && !topErr
            ? <div className="pile-lbl draw-lbl">{t("ou récupère-la ♻️")}</div>
            : <div className="pile-lbl">{t("Défausse")}</div>}
        </div>
      </div>

      {/* Ma photo de profil (avec la couronne de la Galette / les lunettes du bronzé). */}
      {me.id && (
        <div className={"me-ava" + (isMyTurn ? " turn" : "")}>
          <Ava p={me} size={52} online={online[me.id] !== false} />
          <div className="nm">{me.name}</div>
        </div>
      )}
      <div className="space" style={{ alignItems: "baseline" }}>
        <b className="apr-serif" style={{ fontSize: 18 }}>{t("Ta main")}</b>
        <span className="muted dim">{tn(me.hand.length, "{n} carte · maintiens pour déplacer", "{n} cartes · maintiens pour déplacer")}</span>
      </div>
      <Hand hand={me.hand} onOpen={setSheet} onReorder={(ids) => act({ type: "reorderHand", ids })}
        footer={me.hand.length > 1 && !isSorted && (
          <button className="sort-btn" disabled={busy} onClick={(e) => {
            // on revient au début de la main pour voir le résultat du tri
            const h = e.currentTarget.parentElement;
            act({ type: "sortHand" });
            requestAnimationFrame(() => h && h.scrollTo({ left: 0, behavior: "smooth" }));
          }}>
            <span className="ic">↕️</span>{t("Trier mes cartes")}
          </button>
        )} />

      {canPlay && (
        <button className="btn btn-ghost mt" disabled={busy || me.hand.length <= 1} onClick={() => setDiscardPick(true)}>
          {t("Défausser une carte 🗑️")}
        </button>
      )}

      {sheet && (
        <CardSheet mode={room.mode} card={sheet} hand={me.hand} canPlay={canPlay} 
          close={() => setSheet(null)}
          onActionStack={playActionStack}
          onJeu={() => playJeu(sheet)} onEchange={() => openEchange(sheet)} />
      )}

      {discardPick && canPlay && (
        <Overlay onClose={() => setDiscardPick(false)}>
          <h3 className="h-title">{t("Quelle carte défausser ? 🗑️")}</h3>
          <p className="muted mb">{t("Elle part dans la défausse et ton tour se termine.")}</p>
          <div className="wrap">
            {me.hand.map((c) => (
              <button key={c.id} className="btn btn-ghost btn-sm auto" disabled={busy} onClick={() => sendDiscard(c.id)}>
                <span style={{ color: cardMeta(c).color }}>{cardMeta(c).ic}</span> {cardLabel(c)}
              </button>
            ))}
          </div>
        </Overlay>
      )}

      {playerMenu && (() => {
        const isCurrent = room.players[room.current] && room.players[room.current].id === playerMenu.id;
        return (
          <Overlay onClose={() => setPlayerMenu(null)}>
            <div className="center-col">
              <Ava p={playerMenu} size={64} />
              <h3 className="h-title">{playerMenu.name}</h3>
              {isCurrent && (
                <>
                  <p className="muted mb">{t("C'est son tour — s'il/elle est absent(e), tu peux le sauter.")}</p>
                  <button className="btn btn-primary" disabled={busy}
                    onClick={() => { setPlayerMenu(null); act({ type: "skipCurrent" }); }}>{t("⏭️ Passer son tour")}</button>
                </>
              )}
              <p className="muted dim mt mb">{t("A quitté la pièce ? Retire-le/la du salon (ses cartes retournent dans la pioche).")}</p>
              <button className="btn" style={{ background: "linear-gradient(135deg,#ff5c7a,#e8401e)" }} disabled={busy}
                onClick={() => { setKickConfirm(playerMenu); setPlayerMenu(null); }}>{t("🚪 Virer du salon")}</button>
            </div>
          </Overlay>
        );
      })()}

      {kickConfirm && (
        <Overlay onClose={() => setKickConfirm(null)}>
          <div className="center-col">
            <div style={{ fontSize: 44 }}>🚪</div>
            <h3 className="h-title">{t("Virer {name} ?", { name: kickConfirm.name })}</h3>
            <p className="muted mb">{t("Ce joueur sera retiré définitivement du salon. À utiliser s'il/elle a quitté la pièce sans quitter le jeu.")}</p>
            <button className="btn btn-primary" disabled={busy}
              onClick={() => { const id = kickConfirm.id; setKickConfirm(null); act({ type: "removePlayer", targetId: id }); }}>{t("Oui, virer du salon")}</button>
          </div>
        </Overlay>
      )}

      {target && (
        <Overlay onClose={() => setTarget(null)}>
          <h3 className="h-title">{t("Qui boit ? 🍻")}</h3>
          <p className="muted mb">{t("La gorgée part chez…")}</p>
          <div className="wrap">
            {othersFromMe(room.players).map((p) => (
              <button key={p.id} className="btn btn-ghost btn-sm auto" onClick={() => sendAction(p.id)}>
                <Ava p={p} size={24} /> {p.name}
              </button>
            ))}
          </div>
        </Overlay>
      )}

      {swap && (
        <Overlay onClose={() => setSwap(null)}>
          <h3 className="h-title">{t("Échanger ta main avec… 🔄")}</h3>
          <p className="muted mb">{t("Vous échangez intégralement vos mains.")}</p>
          <div className="wrap">
            {othersFromMe(room.players).map((p) => (
              <button key={p.id} className="btn btn-ghost btn-sm auto" onClick={() => sendEchange(p.id)}>
                <Ava p={p} size={24} /> {p.name} <span className="dim">({p.hand.length})</span>
              </button>
            ))}
          </div>
        </Overlay>
      )}

      {room.reaction && room.reaction.targetId === MYID && !reactPlus && (() => {
        const joker = me.hand.find((c) => c.type === "joker");
        const p2 = me.hand.find((c) => c.type === "plus" && c.value === 2);
        const p4 = me.hand.find((c) => c.type === "plus" && c.value === 4);
        const bonus = room.reaction.bonus;
        // Quantité dans la langue du téléphone (anciens salons : baseLabel FR).
        const baseText = room.reaction.total != null
          ? drinkLabel(room.reaction.total, room.reaction.unit) : t(room.reaction.baseLabel);
        return (
          <Overlay>
            <h3 className="h-title">{t("🎯 Tu es visé !")}</h3>
            <p className="muted mb">{bonus > 0
              ? tn(bonus, "« {drink} » + {n} gorgée de relances. Que fais-tu ?", "« {drink} » + {n} gorgées de relances. Que fais-tu ?", { drink: baseText })
              : t("« {drink} ». Que fais-tu ?", { drink: baseText })}</p>
            <div className="col-gap">
              <button className="btn btn-primary" disabled={busy} onClick={() => act({ type: "reactDrink", choice: "subir" })}>{t("Subir 🍻")}</button>
              {joker && <button className="btn" style={{ background: "linear-gradient(135deg,#27d17c,#15a85e)" }} disabled={busy} onClick={() => act({ type: "reactDrink", choice: "joker" })}>{t("Refuser (joker) 🃏")}</button>}
              {p2 && <button className="btn" style={{ background: "linear-gradient(135deg,#ff9b2f,#ff7a00)" }} onClick={() => setReactPlus(2)}>{t("Renvoyer +2 ⏫")}</button>}
              {p4 && <button className="btn" style={{ background: "linear-gradient(135deg,#ff6a2f,#e8401e)" }} onClick={() => setReactPlus(4)}>{t("Renvoyer +4 ⏫")}</button>}
            </div>
          </Overlay>
        );
      })()}

      {room.reaction && room.reaction.targetId === MYID && reactPlus && (
        <Overlay>
          <h3 className="h-title">{t("+{v} vers qui ? ⏫", { v: reactPlus })}</h3>
          <p className="muted mb">{t("La peine repart avec +{v} gorgées en plus.", { v: reactPlus })}</p>
          <div className="wrap">
            {othersFromMe(room.players).map((p) => (
              <button key={p.id} className="btn btn-ghost btn-sm auto" onClick={() => { const v = reactPlus; setReactPlus(null); act({ type: "reactDrink", choice: "plus", value: v, nextId: p.id }); }}>
                <Ava p={p} size={24} /> {p.name}
              </button>
            ))}
          </div>
          <button className="btn btn-ghost btn-sm mt" onClick={() => setReactPlus(null)}>{t("← Retour")}</button>
        </Overlay>
      )}

      {room.reaction && room.reaction.targetId !== MYID && (
        <Overlay>
          <div className="center-col">
            <p className="muted">{t("🎯 {name} décide : subir, joker ou relancer…", { name: (room.players.find((p) => p.id === room.reaction.targetId) || {}).name || t("Un joueur") })}</p>
            {room.reaction.byId === MYID && <ReactForce reaction={room.reaction} act={act} busy={busy} />}
          </div>
        </Overlay>
      )}

      {room.minigame && <Minigame room={room} act={act} flash={flash} busy={busy} leave={requestLeave} />}

      {drawReveal && (
        <div className="overlay draw-overlay" onClick={() => setDrawReveal(null)}>
          <div className="center-col">
            <p className="muted mb">{drawFrom.current === "discard" ? t("Tu as récupéré…") : t("Tu as pioché…")}</p>
            <div className="reveal-card">
              <CardFace c={drawReveal} onClick={() => {}} />
            </div>
            <p className="dim mt">{t("elle rejoint ta main 🂠")}</p>
          </div>
        </div>
      )}

      {confirmLeave && (
        <Overlay onClose={() => setConfirmLeave(false)}>
          <div className="center-col">
            <div style={{ fontSize: 44 }}>⚠️</div>
            <h3 className="h-title">{t("Quitter le salon ?")}</h3>
            <p className="muted mb">{t("Attention, tu vas quitter le salon. Tu es sûr(e) ?")}</p>
            <button className="btn btn-primary" onClick={() => { setConfirmLeave(false); leave(); }}>{t("Oui, quitter")}</button>
          </div>
        </Overlay>
      )}
    </div>
  );
}
