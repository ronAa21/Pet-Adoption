import { useState } from "react";
import SiteNav from "./SiteNav";

const css = `
.find { min-height: 100vh; overflow: hidden; display: flex; flex-direction: column; align-items: center;
  gap: 16px; padding: 16px; box-sizing: border-box; font-family: Nunito, sans-serif; color: #12140F;
  background: radial-gradient(circle at 50% 40%, #22A876, #08684A 75%); }
.find-stack { display: grid; width: 100%; max-width: 440px; margin-bottom: 32px; }
.find-card { grid-area: 1 / 1; position: relative; min-width: 0; box-sizing: border-box; padding: 10px;
  background: #FFFDF8; border-radius: 32px; box-shadow: 0 18px 40px rgba(0,40,25,.28);
  transition: translate .4s .2s ease-out, scale .4s .2s ease-out; }
.find-card.depth-0 { z-index: 3; }
.find-card.depth-1 { z-index: 2; translate: 0 16px; scale: .95; }
.find-card.depth-2 { z-index: 1; translate: 0 32px; scale: .9; }
.shuffling .depth-1 { translate: 0 0; scale: 1; }
.shuffling .depth-2 { translate: 0 16px; scale: .95; }
.find-card img { display: block; width: 100%; height: min(360px, 45vh); object-fit: cover; border-radius: 24px; }
.find-info { padding: 14px 14px 0; }
.find-info h1 { margin: 0; font: 800 34px "Bricolage Grotesque", sans-serif; }
.find-tags { display: block; }
.find-tag { display: inline-block; margin-right: 8px; padding: 4px 12px; border-radius: 999px;
  background: #E7F6EF; color: #0B7A55; font-size: 14px; font-weight: 800; }
.find-info p { margin: 8px 0 0; color: #4B5F5D; }
.find-actions { display: flex; gap: 12px; padding: 16px 6px 6px; }
.find-actions button { flex: 1; height: 52px; border-radius: 999px; border: 1.5px solid #C5D3CF;
  background: transparent; color: #12140F; font: 800 16px Nunito, sans-serif; cursor: pointer; }
.find-actions button:hover { background: #EEF2EF; }
.find-actions button.primary { border-color: #0B7A55; background: #0B7A55; color: #fff; }
.find-actions button.primary:hover { background: #08684A; }
.find-status { margin: 0; min-height: 24px; color: #fff; font-weight: 800; }
.find-card.going-like { animation: find-right .9s cubic-bezier(.45,0,.35,1) forwards; }
.find-card.going-pass { animation: find-left .6s cubic-bezier(.5,0,.9,.6) forwards; }
.find-empty { margin-top: 20vh; color: #fff; font-size: 22px; font-weight: 800; }

/* liked: tuck in behind the deck. not now: wind up, then get thrown off */
@keyframes find-right { 45% { translate: 88% -12px; rotate: 9deg; z-index: 3; } 46% { z-index: 0; }
  100% { translate: 0 32px; rotate: 0deg; scale: .9; z-index: 0; } }
@keyframes find-left { 15% { translate: 24px 0; rotate: 4deg; }
  100% { translate: -100vw 120px; rotate: -38deg; opacity: 0; } }
@media (prefers-reduced-motion: reduce) {
  .find-card.going-like, .find-card.going-pass { animation-duration: .01s; }
  .find-card { transition: none; }
}
@media (max-width: 640px) {
  .find { padding-bottom: 96px; }
  .find-head { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 10px; }
  .find-info h1 { font-size: 30px; }
  .find-tags { display: flex; flex-wrap: wrap; gap: 8px; }
  .find-tag { margin-right: 0; padding: 4px 12px; font-size: 13px; }
  .find-tag.age { background: #FCEFD3; color: #8A5A00; }
  .find-info p { font-size: 15px; }
}
`;

export default function FindPets({ pets, onSwipe }) {
  const [index, setIndex] = useState(0);
  const [choice, setChoice] = useState(null); // "like" | "pass" while animating
  const [status, setStatus] = useState("");
  const pet = pets[index];

  function finish(e) {
    // ignore child animations bubbling up
    if (e.target !== e.currentTarget) return;
    onSwipe?.(pet, choice);
    setStatus(choice === "like" ? `${pet.name} marked as interested` : `${pet.name} skipped`);
    setChoice(null);
    setIndex((i) => i + 1);
  }

  return (
    <div className="find">
      <style>{css}</style>
      <SiteNav />

      {!pet ? (
        <p className="find-empty" role="status">No more pets for now. Check back soon!</p>
      ) : (
        <div className={choice ? "find-stack shuffling" : "find-stack"}>
          {pets.slice(index, index + 3).map((p, depth) => {
            const top = depth === 0;
            return (
              <article
                key={p.id}
                aria-hidden={!top}
                className={`find-card depth-${depth}${top && choice ? ` going-${choice}` : ""}`}
                onAnimationEnd={top ? finish : undefined}
              >
                <img src={p.image_url || p.photo} alt={p.name} />
                <div className="find-info">
                  <div className="find-head">
                    <h1>{p.name}</h1>
                    <div className="find-tags">
                      {p.age && <span className="find-tag age">{p.age} yrs</span>}
                      <span className="find-tag">{p.species || p.type}</span>
                    </div>
                  </div>
                  <p>{p.description}</p>
                </div>
                <div className="find-actions">
                  <button disabled={!top || !!choice} onClick={() => setChoice("pass")}>Not now</button>
                  <button className="primary" disabled={!top || !!choice} onClick={() => setChoice("like")}>I’m interested</button>
                </div>
              </article>
            );
          })}
        </div>
      )}
      <p className="find-status" role="status">{status}</p>
    </div>
  );
}
