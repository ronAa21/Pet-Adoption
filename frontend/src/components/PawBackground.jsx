const paws = [
  // left trail
  { x: "8%", y: "78%", size: 76, turn: 25 },
  { x: "17%", y: "63%", size: 64, turn: 40 },
  { x: "12%", y: "48%", size: 52, turn: 15 },
  // right side
  { x: "76%", y: "75%", size: 88, turn: -20, yellow: true },
  { x: "86%", y: "58%", size: 68, turn: 8, yellow: true },
];

const css = `
  .paw-bg {
    position: fixed; inset: 0; z-index: -1;
    overflow: hidden; pointer-events: none;
    background: radial-gradient(circle at 50% 40%, #22A876, #08684A 75%);
  }
  .paw { position: absolute; left: var(--x); top: var(--y); fill: #FFFDF8; }
  .paw.yellow { fill: #FFD36B; }
  .paw-0 { --x: 8%; --y: 78%; }
  .paw-1 { --x: 17%; --y: 63%; }
  .paw-2 { --x: 12%; --y: 48%; }
  .paw-3 { --x: 76%; --y: 75%; }
  .paw-4 { --x: 86%; --y: 58%; }

  /* Mobile: paws frame the corners of the screen like the mockup */
  @media (max-width: 640px) {
    .paw-0 { --x: 8%; --y: 89%; width: 42px; height: 42px; }
    .paw-1 { --x: 27%; --y: 87%; width: 38px; height: 38px; }
    .paw-2 { --x: 9%; --y: 7%; width: 34px; height: 34px; fill: #FFD36B; }
    .paw-3 { --x: 77%; --y: 89%; width: 42px; height: 42px; }
    .paw-4 { --x: 84%; --y: 13%; width: 40px; height: 40px; }
  }

  @media (prefers-reduced-motion: no-preference) {
    .paw { animation: paw-step 3.2s ease-out infinite both; }
  }
  @keyframes paw-step {
    0%        { opacity: 0; scale: .6; }
    12%       { opacity: 1; scale: 1.08; }
    20%, 70%  { opacity: 1; scale: 1; }
    90%, 100% { opacity: 0; scale: 1; }
  }
`;

export default function PawBackground() {
  return (
    <div className="paw-bg" aria-hidden="true">
      <style>{css}</style>
      {paws.map((paw, i) => (
        <svg
          key={i}
          className={`paw paw-${i}${paw.yellow ? " yellow" : ""}`}
          viewBox="0 0 100 100"
          width={paw.size}
          height={paw.size}
          style={{
            rotate: `${paw.turn}deg`,
            animationDelay: `${i * 0.4}s`,
          }}
        >
          <ellipse cx="50" cy="68" rx="26" ry="22" />
          <ellipse cx="16" cy="44" rx="11" ry="15" />
          <ellipse cx="37" cy="22" rx="11" ry="15" />
          <ellipse cx="63" cy="22" rx="11" ry="15" />
          <ellipse cx="84" cy="44" rx="11" ry="15" />
        </svg>
      ))}
    </div>
  );
}
