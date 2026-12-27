// [left %, top %] for each step, from bottom left to top right
const steps = [
  [15, 59], [25, 64], [36, 44], [46, 49], [56, 29], [66, 33], [77, 13],
];

const css = `
  .paw-loader {
    position: fixed; inset: 0; z-index: 50; overflow: hidden;
    background: radial-gradient(circle at 50% 40%, #22A876, #08684A 75%);
  }
  .paw-loader svg {
    position: absolute; left: var(--x); top: var(--y); rotate: 65deg; fill: #FFFDF8;
    width: clamp(44px, 7vw, 76px); height: clamp(44px, 7vw, 76px);
  }
  .paw-loader svg:nth-of-type(even) { fill: #FFD36B; }
  .paw-step-0 { --x: 15%; --y: 59%; }
  .paw-step-1 { --x: 25%; --y: 64%; }
  .paw-step-2 { --x: 36%; --y: 44%; }
  .paw-step-3 { --x: 46%; --y: 49%; }
  .paw-step-4 { --x: 56%; --y: 29%; }
  .paw-step-5 { --x: 66%; --y: 33%; }
  .paw-step-6 { --x: 77%; --y: 13%; }
  .paw-loader p {
    position: absolute; bottom: 10%; width: 100%; margin: 0;
    text-align: center; color: #fff; font: 800 20px Nunito, sans-serif;
  }

  /* Mobile: upright paws in a centered zigzag column */
  @media (max-width: 640px) {
    .paw-loader svg { rotate: 0deg; }
    .paw-step-0 { --x: 34%; --y: 15%; }
    .paw-step-1 { --x: 59%; --y: 24%; }
    .paw-step-2 { --x: 34%; --y: 34%; }
    .paw-step-3 { --x: 59%; --y: 43%; }
    .paw-step-4 { --x: 34%; --y: 53%; }
    .paw-step-5 { --x: 59%; --y: 62%; }
    .paw-step-6 { --x: 34%; --y: 72%; }
    .paw-loader p { bottom: 8%; }
  }

  @media (prefers-reduced-motion: no-preference) {
    .paw-loader svg { animation: paw-walk 3.2s ease-out infinite both; }
  }
  @keyframes paw-walk {
    0%        { opacity: 0; scale: .6; }
    12%       { opacity: 1; scale: 1.08; }
    20%, 70%  { opacity: 1; scale: 1; }
    90%, 100% { opacity: 0; scale: 1; }
  }
`;

export default function PawLoader({ message = "Taking you home…" }) {
  return (
    <div className="paw-loader">
      <style>{css}</style>

      {steps.map((_, i) => (
        <svg
          key={i}
          className={`paw-step-${i}`}
          viewBox="0 0 100 100"
          aria-hidden="true"
          style={{ animationDelay: `${i * 0.3}s` }}
        >
          <ellipse cx="50" cy="68" rx="26" ry="22" />
          <ellipse cx="16" cy="44" rx="11" ry="15" />
          <ellipse cx="37" cy="22" rx="11" ry="15" />
          <ellipse cx="63" cy="22" rx="11" ry="15" />
          <ellipse cx="84" cy="44" rx="11" ry="15" />
        </svg>
      ))}

      <p role="status">{message}</p>
    </div>
  );
}
