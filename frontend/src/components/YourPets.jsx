import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../Axios";
import PawLoader from "./PawLoader";
import SiteNav from "./SiteNav";

const STATUS = {
  pending: { label: "Waiting for owner's approval", className: "pending" },
  approved: { label: "Approved — the owner said yes!", className: "approved" },
  rejected: { label: "Not approved this time", className: "rejected" },
};

const css = `
.yp { width: 100%; max-width: 700px; margin-top: 28px; }
.yp h1 { margin: 0; font: 800 40px "Bricolage Grotesque", sans-serif; color: #fff; }
.yp-sub { margin: 8px 0 0; font-weight: 700; font-size: 16px; color: #EAF7F1; }
.yp-list { margin-top: 26px; display: flex; flex-direction: column; gap: 14px; }
.yp-card { display: grid; grid-template-columns: 104px minmax(0, 1fr) auto; align-items: center; gap: 18px;
  padding: 12px 24px 12px 12px; background: #FFFDF8; border-radius: 26px; box-shadow: 0 18px 40px rgba(0,40,25,.22); }
.yp-card img { grid-area: 1 / 1; width: 104px; height: 104px; object-fit: cover; border-radius: 22px; background: #E7F6EF; }
.yp-info { grid-area: 1 / 2; min-width: 0; }
.yp-info h2 { margin: 0; font: 800 24px "Bricolage Grotesque", sans-serif; color: #12140F; }
.yp-info p { margin: 2px 0 0; color: #6B7280; font-weight: 700; font-size: 15px; text-transform: capitalize; }
.yp-status { grid-area: 1 / 3; display: inline-flex; align-items: center; gap: 8px; padding: 9px 16px; border-radius: 999px;
  font-weight: 800; font-size: 14px; white-space: nowrap; }
.yp-status::before { content: ""; width: 8px; height: 8px; border-radius: 50%; background: var(--dot, currentColor); }
.yp-status.pending { background: #FCEFD3; color: #8A5A00; --dot: #D97706; }
.yp-status.approved { background: #DDF5E8; color: #0B7A55; --dot: #0B7A55; }
.yp-status.rejected { background: #FDE7E4; color: #B42318; --dot: #C0392B; }
.yp-empty { margin-top: 26px; padding: 36px 24px; text-align: center; background: #FFFDF8; border-radius: 26px;
  box-shadow: 0 18px 40px rgba(0,40,25,.22); color: #4B5F5D; font-weight: 700; }
.yp-empty p { margin: 0 0 16px; }
.yp-empty button { height: 48px; padding: 0 28px; border: 0; border-radius: 999px; background: #0B7A55; color: #fff;
  font: 800 15px Nunito, sans-serif; cursor: pointer; }
.yp-empty button:hover { background: #08684A; }
@media (max-width: 560px) {
  .yp { margin-top: 18px; }
  .yp h1 { font-size: 40px; }
  .yp-sub { font-size: 15px; }
  .yp-list { margin-top: 20px; gap: 12px; }
  .yp-card { grid-template-columns: 84px minmax(0, 1fr); column-gap: 14px; row-gap: 8px; padding: 12px 14px 12px 12px;
    border-radius: 24px; }
  .yp-card img { grid-area: 1 / 1 / 3 / 2; align-self: start; width: 84px; height: 84px; border-radius: 18px; }
  .yp-info { grid-area: 1 / 2; align-self: end; }
  .yp-info h2 { font-size: 26px; }
  .yp-status { grid-area: 2 / 2; justify-self: start; padding: 8px 13px; font-size: 13px; }
}
`;

function YourPets() {
  const [pets, setPets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    api.get("/pet/your-pets")
      .then((res) => { if (active) setPets(res.data || []); })
      .catch((err) => { console.error(err); if (active) setError("Failed to load your pets."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  if (loading) {
    return <PawLoader message="Checking on your pets…" />;
  }

  return (
    <div className="site">
      <SiteNav />
      <style>{css}</style>
      <main className="yp">
        <h1>Your pets</h1>
        <p className="yp-sub">Pets you're interested in adopting.</p>

        {error ? (
          <p className="yp-sub" role="alert">{error}</p>
        ) : pets.length === 0 ? (
          <div className="yp-empty">
            <p>You haven't liked any pets yet.</p>
            <button type="button" onClick={() => navigate("/swipe")}>Find pets</button>
          </div>
        ) : (
          <div className="yp-list">
            {pets.map((pet) => {
              const status = STATUS[pet.status] || STATUS.pending;
              return (
                <article key={pet.id} className="yp-card">
                  <img src={pet.image_url} alt={pet.name} />
                  <div className="yp-info">
                    <h2>{pet.name}</h2>
                    <p>{pet.species}</p>
                  </div>
                  <span className={`yp-status ${status.className}`}>{status.label}</span>
                </article>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}

export default YourPets;
