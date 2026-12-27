import { useEffect, useState } from "react";
import { toast } from "sonner";
import api from "../../Axios";
import PawLoader from "./PawLoader";
import SiteNav from "./SiteNav";

const css = `
.nt { width: 100%; max-width: 700px; margin-top: 28px; }
.nt h1 { margin: 0 0 22px; font: 800 40px "Bricolage Grotesque", sans-serif; color: #fff; }
.nt-section-title { margin: 22px 0 10px; color: #EAF7F1; font-size: 13px; font-weight: 800;
  letter-spacing: .08em; text-transform: uppercase; }
.nt-section-title:first-of-type { margin-top: 0; }
.nt-list { display: flex; flex-direction: column; gap: 14px; }
.nt-card { padding: 20px; background: #FFFDF8; border-radius: 26px; box-shadow: 0 18px 40px rgba(0,40,25,.22); }
.nt-head { display: flex; align-items: center; gap: 14px; }
.nt-avatar { display: flex; align-items: center; justify-content: center; width: 54px; height: 54px; flex-shrink: 0;
  border-radius: 50%; background: #E7F6EF; overflow: hidden; }
.nt-avatar svg { width: 30px; height: 30px; fill: #0B7A55; }
.nt-avatar img { width: 100%; height: 100%; object-fit: cover; }
.nt-text { min-width: 0; flex: 1; }
.nt-title { margin: 0; font: 800 20px "Bricolage Grotesque", sans-serif; color: #12140F; overflow-wrap: anywhere; }
.nt-sub { margin: 2px 0 0; color: #6B7280; font-weight: 700; font-size: 14px; }
.nt-tag { flex-shrink: 0; padding: 6px 12px; border-radius: 999px; font-weight: 800; font-size: 13px; white-space: nowrap; }
.nt-tag.approved { background: #DDF5E8; color: #0B7A55; }
.nt-tag.rejected { background: #FDE7E4; color: #B42318; }
.nt-btn { width: 100%; height: 46px; margin-top: 14px; border-radius: 999px; border: 1.5px solid #C5D3CF;
  background: transparent; color: #12140F; font: 800 15px Nunito, sans-serif; cursor: pointer; }
.nt-btn:hover { background: #EEF2EF; }
.nt-btn:disabled { opacity: .6; cursor: default; }
.nt-actions { display: flex; gap: 12px; margin-top: 12px; }
.nt-actions .nt-btn { flex: 1; margin-top: 0; }
.nt-btn.primary { border-color: #0B7A55; background: #0B7A55; color: #fff; }
.nt-btn.primary:hover { background: #08684A; }
.nt-empty { padding: 34px 24px; text-align: center; background: #FFFDF8; border-radius: 26px;
  box-shadow: 0 18px 40px rgba(0,40,25,.22); color: #4B5F5D; font-weight: 700; }
.nt-empty p { margin: 0; }
.nt-empty .nt-empty-sub { margin-top: 6px; color: #6B7280; font-weight: 600; font-size: 14px; }

.nt-backdrop { position: fixed; inset: 0; z-index: 60; display: flex; align-items: center; justify-content: center;
  padding: 16px; background: rgba(0,0,0,.45); backdrop-filter: blur(4px); }
.nt-modal { width: 100%; max-width: 360px; padding: 28px 24px 24px; box-sizing: border-box; text-align: center;
  background: #FFFDF8; border-radius: 28px; box-shadow: 0 24px 60px rgba(0,40,25,.4); }
.nt-modal .nt-avatar { width: 84px; height: 84px; margin: 0 auto 14px; }
.nt-modal .nt-avatar svg { width: 46px; height: 46px; }
.nt-modal h2 { margin: 0; font: 800 24px "Bricolage Grotesque", sans-serif; color: #12140F; overflow-wrap: anywhere; }
.nt-modal-email { margin: 4px 0 0; color: #6B7280; font-weight: 700; font-size: 14px; overflow-wrap: anywhere; }
.nt-modal-since { margin: 10px 0 0; color: #0B7A55; font-weight: 800; font-size: 13px; }
.nt-stats { display: flex; gap: 10px; margin-top: 18px; }
.nt-stat { flex: 1; padding: 12px 8px; border-radius: 18px; background: #E7F6EF; }
.nt-stat b { display: block; font: 800 22px "Bricolage Grotesque", sans-serif; color: #0B7A55; }
.nt-stat span { color: #4B5F5D; font-weight: 700; font-size: 12px; }
.nt-modal .nt-btn { margin-top: 18px; }
@media (max-width: 640px) {
  .nt { margin-top: 18px; }
  .nt h1 { font-size: 40px; margin-bottom: 18px; }
  .nt-section-title.req { display: none; }
  .nt-card { padding: 16px; border-radius: 24px; }
}
`;

function PersonIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="8" r="4" />
      <path d="M4 20c0-3.6 3.6-6 8-6s8 2.4 8 6v1H4v-1z" />
    </svg>
  );
}

function displayName(person) {
  return person.username || person.email || "Someone";
}

function capitalize(value) {
  if (!value) return "Pet";
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function Notifications() {
  const [requests, setRequests] = useState([]);
  const [updates, setUpdates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const [profile, setProfile] = useState(null); // { loading } | { data }

  useEffect(() => {
    let active = true;
    api.get("/pet/notifications")
      .then((res) => {
        if (!active) return;
        const data = res.data || {};
        setRequests(data.requests || []);
        setUpdates(data.updates || []);

        // Mark everything as seen and let the nav clear its red dot
        api.post("/pet/notifications/seen")
          .then(() => window.dispatchEvent(new Event("pawmatch:notifications-seen")))
          .catch(() => {});
      })
      .catch((err) => { console.error(err); if (active) setError("Failed to load your notifications."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  async function respond(request, action) {
    setBusyId(request.request_id);
    const requester = displayName({
      username: request.requester_username,
      email: request.requester_email,
    });

    try {
      await api.post(`/pet/requests/${request.request_id}/respond`, { action });
      setRequests((prev) => prev.filter((r) => r.request_id !== request.request_id));

      if (action === "accept") {
        toast.success("Request accepted", {
          description: `${requester} will be notified that ${request.pet_name} is theirs.`,
        });
      } else {
        toast("Request rejected", {
          description: `${requester} will be notified about your decision.`,
        });
      }
    } catch (err) {
      console.error(err);
      toast.error("Couldn't update the request", {
        description: err.response?.data?.message || "Please try again.",
      });
    } finally {
      setBusyId(null);
    }
  }

  async function viewProfile(requesterId) {
    setProfile({ loading: true });
    try {
      const res = await api.get(`/pet/users/${requesterId}`);
      setProfile({ data: res.data });
    } catch (err) {
      console.error(err);
      setProfile(null);
      toast.error("Couldn't load that profile");
    }
  }

  if (loading) {
    return <PawLoader message="Fetching your notifications…" />;
  }

  const empty = requests.length === 0 && updates.length === 0;

  return (
    <div className="site">
      <SiteNav />
      <style>{css}</style>
      <main className="nt">
        <h1>Notifications</h1>

        {error ? (
          <div className="nt-empty"><p role="alert">{error}</p></div>
        ) : empty ? (
          <div className="nt-empty">
            <p>You're all caught up!</p>
            <p className="nt-empty-sub">New adoption requests and updates about your requests will show up here.</p>
          </div>
        ) : (
          <>
            {requests.length > 0 && (
              <>
                <h2 className="nt-section-title req">Adoption requests</h2>
                <div className="nt-list">
                  {requests.map((request) => {
                    const requester = displayName({
                      username: request.requester_username,
                      email: request.requester_email,
                    });
                    const busy = busyId === request.request_id;
                    return (
                      <article key={request.request_id} className="nt-card">
                        <div className="nt-head">
                          <span className="nt-avatar">
                            {request.pet_image_url ? (
                              <img src={request.pet_image_url} alt={request.pet_name} />
                            ) : (
                              <PersonIcon />
                            )}
                          </span>
                          <div className="nt-text">
                            <h3 className="nt-title">{requester} liked {request.pet_name}</h3>
                            <p className="nt-sub">Wants to adopt · {capitalize(request.pet_species)}</p>
                          </div>
                        </div>
                        <button
                          type="button"
                          className="nt-btn"
                          disabled={busy}
                          onClick={() => viewProfile(request.requester_id)}
                        >
                          View profile
                        </button>
                        <div className="nt-actions">
                          <button
                            type="button"
                            className="nt-btn"
                            disabled={busy}
                            onClick={() => respond(request, "reject")}
                          >
                            Reject
                          </button>
                          <button
                            type="button"
                            className="nt-btn primary"
                            disabled={busy}
                            onClick={() => respond(request, "accept")}
                          >
                            Accept
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </>
            )}

            {updates.length > 0 && (
              <>
                <h2 className="nt-section-title">Your requests</h2>
                <div className="nt-list">
                  {updates.map((update) => {
                    const approved = update.status === "approved";
                    return (
                      <article key={update.request_id} className="nt-card">
                        <div className="nt-head">
                          <span className="nt-avatar">
                            {update.pet_image_url ? (
                              <img src={update.pet_image_url} alt={update.pet_name} />
                            ) : (
                              <PersonIcon />
                            )}
                          </span>
                          <div className="nt-text">
                            <h3 className="nt-title">
                              Your request for {update.pet_name} was {approved ? "approved" : "rejected"}
                            </h3>
                            <p className="nt-sub">
                              {approved
                                ? "The owner accepted your request. Get in touch to arrange the adoption."
                                : "The owner went with another family this time."}
                            </p>
                          </div>
                          <span className={`nt-tag ${approved ? "approved" : "rejected"}`}>
                            {approved ? "Approved" : "Not approved"}
                          </span>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </>
            )}
          </>
        )}
      </main>

      {profile && (
        <div className="nt-backdrop" onClick={() => setProfile(null)}>
          <div className="nt-modal" role="dialog" aria-modal="true" aria-label="Requester profile" onClick={(e) => e.stopPropagation()}>
            {profile.loading || !profile.data ? (
              <p className="nt-sub">Loading profile…</p>
            ) : (
              <>
                <span className="nt-avatar"><PersonIcon /></span>
                <h2>{profile.data.username || "PawMatch member"}</h2>
                <p className="nt-modal-email">{profile.data.email}</p>
                {profile.data.created_at && (
                  <p className="nt-modal-since">
                    Member since{" "}
                    {new Date(profile.data.created_at).toLocaleDateString(undefined, { month: "long", year: "numeric" })}
                  </p>
                )}
                <div className="nt-stats">
                  <div className="nt-stat">
                    <b>{profile.data.liked_count ?? 0}</b>
                    <span>Pets liked</span>
                  </div>
                  <div className="nt-stat">
                    <b>{profile.data.pets_count ?? 0}</b>
                    <span>Pets posted</span>
                  </div>
                </div>
                <button type="button" className="nt-btn" onClick={() => setProfile(null)}>Close</button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default Notifications;
