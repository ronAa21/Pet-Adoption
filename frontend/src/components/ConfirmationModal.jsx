import catPeek from "../assets/pet-cat-peek.png";

const css = `
.cm-backdrop { position: fixed; inset: 0; z-index: 60; display: flex; align-items: center; justify-content: center;
  padding: 24px; background: rgba(4, 40, 29, .55); backdrop-filter: blur(6px); animation: cm-fade .2s ease-out both; }
.cm-wrap { position: relative; width: 100%; max-width: 400px; margin-top: 70px; }
.cm-cat { position: absolute; left: 50%; bottom: calc(100% - 12px); transform: translateX(-50%); height: 150px; width: auto;
  pointer-events: none; user-select: none; filter: drop-shadow(0 10px 18px rgba(0, 30, 20, .35)); z-index: 1; }
.cm-card { position: relative; z-index: 2; box-sizing: border-box; padding: 28px 30px 30px; background: #FFFDF8;
  border-radius: 28px; box-shadow: 0 28px 70px -20px rgba(0, 32, 22, .65); text-align: center;
  animation: cm-pop .28s cubic-bezier(.34, 1.56, .64, 1) both; }
.cm-card h1 { margin: 0; font: 800 28px "Bricolage Grotesque", sans-serif; color: #12140F; }
.cm-card p { margin: 10px 0 0; color: #6B7280; font-weight: 600; font-size: 15px; }
.cm-actions { display: flex; gap: 14px; margin-top: 26px; }
.cm-actions button { flex: 1; height: 52px; border-radius: 999px; font: 800 15px Nunito, sans-serif; cursor: pointer;
  transition: background .15s; }
.cm-cancel { border: 1.5px solid #D6D3C8; background: #FFFDF8; color: #12140F; }
.cm-cancel:hover { background: #F3F0E8; }
.cm-confirm { border: 1.5px solid #12140F; background: #12140F; color: #fff; }
.cm-confirm:hover { background: #2A2C26; }
@keyframes cm-fade { from { opacity: 0; } to { opacity: 1; } }
@keyframes cm-pop { from { opacity: 0; transform: translateY(10px) scale(.96); } to { opacity: 1; transform: translateY(0) scale(1); } }
@media (prefers-reduced-motion: reduce) {
  .cm-backdrop, .cm-card { animation: none; }
}
@media (max-width: 480px) {
  .cm-cat { height: 120px; }
  .cm-card { padding: 24px 20px 24px; }
}
`;

function ConfirmationModal({ open, close, confirm, title, subtitle, confirmContent }) {
  if (!open) return null;

  return (
    <div className="cm-backdrop" onClick={close}>
      <style>{css}</style>
      <div
        className="cm-wrap"
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
      >
        <img className="cm-cat" src={catPeek} alt="" aria-hidden="true" />
        <div className="cm-card">
          <h1>{title}</h1>
          <p>{subtitle}</p>
          <div className="cm-actions">
            <button type="button" className="cm-cancel" onClick={close}>
              Cancel
            </button>
            <button
              type="button"
              className="cm-confirm"
              onClick={() => {
                confirm();
                close();
              }}
            >
              {confirmContent || "Confirm"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ConfirmationModal;
