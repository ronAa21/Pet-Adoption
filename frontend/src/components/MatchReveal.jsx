const hearts = [
  ["-38vw", "-22vh", 44, "#FFD36B"], ["-30vw", "15vh", 30, "#FFFDF8"],
  ["-20vw", "-34vh", 28, "#FF7A8A"], ["22vw", "-33vh", 40, "#FFFDF8"],
  ["31vw", "14vh", 36, "#FF7A8A"], ["38vw", "-16vh", 30, "#FFD36B"],
  ["-15vw", "33vh", 34, "#FF7A8A"], ["16vw", "35vh", 28, "#FFD36B"],
];

const css = `
.match { position: fixed; inset: 0; z-index: 40; overflow: auto; display: flex;
  background: #063F2D; color: #fff; text-align: center; font-family: Nunito, sans-serif; }
.match-fx { position: absolute; inset: 0; overflow: hidden; pointer-events: none; }
.match-rays { position: absolute; left: calc(50% - 800px); top: calc(40% - 800px);
  width: 1600px; height: 1600px; border-radius: 50%;
  background: repeating-conic-gradient(rgba(255,211,107,.16) 0 8deg, transparent 8deg 20deg);
  -webkit-mask-image: radial-gradient(circle, #000 10%, transparent 60%);
  mask-image: radial-gradient(circle, #000 10%, transparent 60%); }
.match-heart { position: absolute; left: 50%; top: 40%; opacity: 0; }
.match-body { position: relative; margin: auto; padding: 24px 20px; }
.match-pic { width: min(320px, 70vw, 42vh); aspect-ratio: 1; border-radius: 50%;
  object-fit: cover; border: 8px solid #FFD36B; box-shadow: 0 0 80px rgba(255,211,107,.55); }
.match h1 { margin: 16px 0 8px; color: #FFD36B;
  font: 800 clamp(44px, 9vw, 72px)/1.05 "Bricolage Grotesque", sans-serif; }
.match p { margin: 0; font-size: 20px; font-weight: 700; }
.match-actions { display: flex; flex-wrap: wrap; justify-content: center; gap: 12px; margin-top: 24px; }
.match button { height: 54px; padding: 0 36px; border-radius: 999px; border: 2px solid #FFFDF8;
  background: transparent; color: #fff; font: 800 17px Nunito, sans-serif; cursor: pointer; }
.match button.primary { background: #FFFDF8; color: #12140F; }

@media (prefers-reduced-motion: no-preference) {
  .match-rays { animation: match-spin 30s linear infinite; }
  .match-pic { animation: match-pop .9s .3s ease-out both; }
  .match h1 { animation: match-pop .7s 1.1s ease-out both; }
  .match p { animation: match-rise .6s 1.6s ease-out both; }
  .match-actions { animation: match-rise .6s 2.1s ease-out both; }
  .match-heart { animation: match-burst 1.8s 1s ease-out both; }
}
@keyframes match-spin { to { rotate: 360deg; } }
@keyframes match-pop { 0% { opacity: 0; scale: .2; } 70% { scale: 1.1; } 100% { opacity: 1; scale: 1; } }
@keyframes match-rise { from { opacity: 0; translate: 0 30px; } }
@keyframes match-burst { 0% { opacity: 0; scale: .2; } 30% { opacity: 1; }
  100% { opacity: 0; translate: var(--dx) var(--dy); scale: 1.2; } }
`;

export default function MatchReveal({ pet, onMeet, onBrowse }) {
  const photo = pet.photo || pet.image_url;
  const species = pet.species || pet.type;
  const subtitle = pet.age && species
    ? `You matched with ${pet.name}, a ${pet.age}-year-old ${species}.`
    : `You matched with ${pet.name}.`;

  return (
    <div className="match" role="dialog" aria-modal="true" aria-labelledby="match-title">
      <style>{css}</style>
      <div className="match-fx" aria-hidden="true">
        <div className="match-rays" />
        {hearts.map(([dx, dy, size, color], i) => (
          <span key={i} className="match-heart" style={{ "--dx": dx, "--dy": dy, fontSize: size, color }}>♥</span>
        ))}
      </div>
      <div className="match-body">
        <img className="match-pic" src={photo} alt={pet.name} />
        <h1 id="match-title">It’s a match!</h1>
        <p>{subtitle}</p>
        <div className="match-actions">
          <button className="primary" onClick={onMeet} autoFocus>Meet {pet.name}</button>
          <button onClick={onBrowse}>Browse all pets</button>
        </div>
      </div>
    </div>
  );
}
