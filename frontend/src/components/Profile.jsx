import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import api from "../../Axios";
import PawLoader from "./PawLoader";
import SiteNav from "./SiteNav";
import ConfirmationModal from "./ConfirmationModal";

const SPECIES_OPTIONS = ["Cat", "Dog", "Bird", "Rabbit", "Other"];

const css = `
.pf { width: 100%; max-width: 1014px; margin-top: 24px; display: flex; align-items: flex-start; gap: 24px; }
.pf-card { box-sizing: border-box; background: #FFFDF8; border-radius: 28px; box-shadow: 0 18px 40px rgba(0,40,25,.22); }
.pf-id { width: 320px; flex-shrink: 0; padding: 28px 24px; text-align: center; }
.pf-id-head { display: flex; flex-direction: column; align-items: center; }
.pf-id-text { min-width: 0; text-align: center; }
.pf-avatar { display: flex; align-items: center; justify-content: center; width: 112px; height: 112px; margin: 0 auto;
  border-radius: 50%; background: #E7F6EF; }
.pf-avatar svg { width: 70px; height: 70px; fill: #0B7A55; }
.pf-name { margin: 18px 0 0; font: 800 22px "Bricolage Grotesque", sans-serif; color: #12140F; overflow-wrap: anywhere; }
.pf-email { margin: 4px 0 0; color: #6B7280; font-weight: 700; font-size: 14px; overflow-wrap: anywhere; }
.pf-role { margin: 10px 0 0; color: #0B7A55; font-weight: 800; font-size: 14px; }
.pf-logout { width: 100%; height: 48px; margin-top: 22px; border-radius: 999px; border: 1.5px solid #12140F;
  background: transparent; color: #12140F; font: 800 15px Nunito, sans-serif; cursor: pointer; }
.pf-logout:hover { background: #F3F0E8; }
.pf-main { flex: 1; min-width: 0; padding: 26px 28px 28px; }
.pf-main h2 { margin: 0; font: 800 26px "Bricolage Grotesque", sans-serif; color: #12140F; }
.pf-grid { margin-top: 18px; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; }
.pf-pet { position: relative; border: 1px solid #ECE8DC; border-radius: 18px; overflow: hidden; background: #FFFDF8; }
.pf-pet img { display: block; width: 100%; height: 170px; object-fit: cover; background: #E7F6EF; }
.pf-pet-body { padding: 12px 16px 14px; }
.pf-pet-body h3 { margin: 0; font: 800 20px "Bricolage Grotesque", sans-serif; color: #12140F; overflow-wrap: anywhere; }
.pf-pet-body p { margin: 2px 0 0; color: #6B7280; font-weight: 700; font-size: 13px; text-transform: capitalize; }
.pf-adopted { position: absolute; top: 10px; right: 10px; padding: 4px 10px; border-radius: 999px; background: #0B7A55;
  color: #fff; font-weight: 800; font-size: 12px; }
.pf-post { display: flex; align-items: center; justify-content: center; min-height: 230px; border: 1.5px dashed #0B7A55;
  border-radius: 18px; background: transparent; color: #0B7A55; font: 800 16px Nunito, sans-serif; cursor: pointer;
  transition: background .15s; }
.pf-post:hover { background: #F1FAF6; }

.pf-backdrop { position: fixed; inset: 0; z-index: 60; display: flex; align-items: center; justify-content: center;
  padding: 16px; background: rgba(0,0,0,.45); backdrop-filter: blur(4px); overflow-y: auto; }
.pf-modal { width: 100%; max-width: 420px; max-height: calc(100vh - 32px); overflow-y: auto; box-sizing: border-box;
  padding: 24px; background: #FFFDF8; border-radius: 28px; box-shadow: 0 24px 60px rgba(0,40,25,.4); }
.pf-modal h2 { margin: 0; font: 800 24px "Bricolage Grotesque", sans-serif; color: #12140F; }
.pf-modal-sub { margin: 4px 0 16px; color: #6B7280; font-weight: 700; font-size: 14px; }
.pf-field { margin-top: 12px; }
.pf-field label { display: block; margin-bottom: 6px; color: #12140F; font-weight: 800; font-size: 13px; }
.pf-input { width: 100%; box-sizing: border-box; height: 46px; padding: 0 14px; border: 1.5px solid #C5D3CF;
  border-radius: 14px; background: #fff; color: #12140F; font: 700 15px Nunito, sans-serif; outline: none; }
.pf-input:focus { border-color: #0B7A55; box-shadow: 0 0 0 3px rgba(11,122,85,.15); }
textarea.pf-input { height: auto; padding: 12px 14px; resize: vertical; min-height: 84px; }
.pf-input.invalid { border-color: #C0392B; }
.pf-field label.pf-upload { position: relative; display: flex; flex-direction: column; align-items: center; justify-content: center;
  gap: 6px; height: 132px; margin-bottom: 0; border: 1.5px dashed #0B7A55; border-radius: 16px; background: #F1FAF6;
  color: #0B7A55; font-weight: 800; font-size: 14px; text-align: center; cursor: pointer; overflow: hidden; }
.pf-upload:hover { background: #E7F6EF; }
.pf-upload input { position: absolute; width: 1px; height: 1px; opacity: 0; pointer-events: none; }
.pf-upload img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.pf-upload-hint { color: #4B5F5D; font-weight: 700; font-size: 12px; }
.pf-upload-change { position: absolute; left: 50%; bottom: 10px; transform: translateX(-50%); padding: 6px 14px;
  border-radius: 999px; background: rgba(255,253,248,.92); color: #0B7A55; font-weight: 800; font-size: 12px;
  white-space: nowrap; }
.pf-upload.uploading { opacity: .7; cursor: progress; }
.pf-row { display: flex; gap: 12px; }
.pf-row .pf-field { flex: 1; }
.pf-err { margin: 5px 0 0; color: #C0392B; font-weight: 700; font-size: 12.5px; }
.pf-modal-actions { display: flex; gap: 12px; margin-top: 20px; }
.pf-modal-actions button { flex: 1; height: 48px; border-radius: 999px; font: 800 15px Nunito, sans-serif; cursor: pointer; }
.pf-cancel { border: 1.5px solid #C5D3CF; background: transparent; color: #12140F; }
.pf-cancel:hover { background: #EEF2EF; }
.pf-submit { border: 1.5px solid #0B7A55; background: #0B7A55; color: #fff; }
.pf-submit:hover { background: #08684A; }
.pf-submit:disabled { opacity: .6; cursor: default; }
@media (max-width: 860px) {
  .pf { flex-direction: column; align-items: stretch; }
  .pf-id { width: 100%; }
}
@media (max-width: 640px) {
  .pf { margin-top: 16px; gap: 16px; }
  .pf-card { border-radius: 24px; }
  .pf-id { padding: 16px; text-align: left; }
  .pf-id-head { flex-direction: row; align-items: center; gap: 14px; }
  .pf-id-text { text-align: left; }
  .pf-avatar { width: 64px; height: 64px; margin: 0; flex-shrink: 0; }
  .pf-avatar svg { width: 40px; height: 40px; }
  .pf-name { margin: 0; font-size: 17px; }
  .pf-email { margin-top: 2px; font-size: 13px; }
  .pf-role { margin-top: 4px; font-size: 13px; }
  .pf-logout { margin-top: 14px; height: 46px; }
  .pf-main { padding: 18px 16px; }
  .pf-main h2 { font-size: 24px; }
  .pf-grid { grid-template-columns: 1fr; gap: 14px; margin-top: 14px; }
  .pf-pet { border-radius: 20px; }
  .pf-pet img { height: 190px; }
  .pf-post { min-height: 56px; border-radius: 999px; }
}
@media (max-width: 560px) {
  .pf-row { flex-direction: column; gap: 0; }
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

function capitalize(value) {
  if (!value) return "Pet";
  return value.charAt(0).toUpperCase() + value.slice(1);
}

const EMPTY_FORM = { name: "", species: "Dog", age: "", description: "", image_url: "" };

function Profile() {
  const [me, setMe] = useState(null);
  const [pets, setPets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [loadingMessage, setLoadingMessage] = useState(null);
  const [confirmLogout, setConfirmLogout] = useState(false);

  const [postOpen, setPostOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formErrors, setFormErrors] = useState({});
  const [posting, setPosting] = useState(false);
  const [uploading, setUploading] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    Promise.all([api.get("/pet/owner/info"), api.get("/pet/my-pets")])
      .then(([infoRes, petsRes]) => {
        if (!active) return;
        setMe(infoRes.data?.[0] || null);
        setPets(petsRes.data || []);
      })
      .catch((err) => { console.error(err); if (active) setError("Failed to load your profile."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  function handleLogout() {
    setConfirmLogout(false);
    localStorage.removeItem("token");
    setLoadingMessage("Logging you out…");
    setTimeout(() => navigate("/login", { replace: true }), 1400);
  }

  function openPost() {
    setForm(EMPTY_FORM);
    setFormErrors({});
    setUploading(false);
    setPostOpen(true);
  }

  async function handleFile(e) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setFormErrors((prev) => ({ ...prev, image_url: "Please choose an image file" }));
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setFormErrors((prev) => ({ ...prev, image_url: "Image must be 5 MB or smaller" }));
      return;
    }

    setFormErrors((prev) => ({ ...prev, image_url: undefined }));
    setUploading(true);
    try {
      const data = new FormData();
      data.append("image", file);
      const res = await api.post("/pet/upload", data, { headers: { "Content-Type": "multipart/form-data" } });
      setForm((prev) => ({ ...prev, image_url: res.data.url }));
    } catch (err) {
      console.error(err);
      setFormErrors((prev) => ({
        ...prev,
        image_url: err.response?.data?.message || "Couldn't upload that photo. Please try again.",
      }));
    } finally {
      setUploading(false);
    }
  }

  function setField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
    setFormErrors((prev) => ({ ...prev, [field]: undefined }));
  }

  async function submitPet(e) {
    e.preventDefault();

    const nextErrors = {};
    if (!form.name.trim()) nextErrors.name = "Name is required";
    if (!form.species) nextErrors.species = "Species is required";
    if (form.age !== "" && (!Number.isInteger(Number(form.age)) || Number(form.age) < 0 || Number(form.age) > 40)) {
      nextErrors.age = "Age must be a whole number between 0 and 40";
    }
    if (form.image_url.trim() && !/^https?:\/\//i.test(form.image_url.trim())) {
      nextErrors.image_url = "Image URL must start with http:// or https://";
    }

    setFormErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setPosting(true);
    try {
      const res = await api.post("/pet/pets", {
        name: form.name.trim(),
        species: form.species,
        age: form.age === "" ? null : Number(form.age),
        description: form.description.trim(),
        image_url: form.image_url.trim(),
      });
      setPets((prev) => [res.data, ...prev]);
      setPostOpen(false);
      toast.success("Pet posted", { description: `${res.data.name} is now up for adoption.` });
    } catch (err) {
      console.error(err);
      toast.error("Couldn't post your pet", {
        description: err.response?.data?.message || "Please try again.",
      });
    } finally {
      setPosting(false);
    }
  }

  if (loading) {
    return <PawLoader message="Fetching your profile…" />;
  }

  if (loadingMessage) {
    return <PawLoader message={loadingMessage} />;
  }

  if (error) {
    return <p className="text-center text-red-500 mt-10">{error}</p>;
  }

  return (
    <div className="site">
      <SiteNav />
      <style>{css}</style>

      <main className="pf">
        {/* Identity card */}
        <section className="pf-card pf-id">
          <div className="pf-id-head">
            <span className="pf-avatar"><PersonIcon /></span>
            <div className="pf-id-text">
              <h1 className="pf-name">{me?.username || me?.email}</h1>
              {me?.username && <p className="pf-email">{me?.email}</p>}
              <p className="pf-role">Pet enthusiast</p>
            </div>
          </div>
          <button type="button" className="pf-logout" onClick={() => setConfirmLogout(true)}>
            Log out
          </button>
        </section>

        {/* Pets posted for adoption */}
        <section className="pf-card pf-main">
          <h2>Up for adoption</h2>
          <div className="pf-grid">
            {pets.map((pet) => (
              <article key={pet.id} className="pf-pet">
                {pet.is_adopted ? <span className="pf-adopted">Adopted</span> : null}
                <img src={pet.image_url} alt={pet.name} />
                <div className="pf-pet-body">
                  <h3>{pet.name}</h3>
                  <p>
                    {capitalize(pet.species)}
                    {" · "}
                    {pet.age !== null && pet.age !== undefined ? `${pet.age} yrs` : "New listing"}
                  </p>
                </div>
              </article>
            ))}

            <button type="button" className="pf-post" onClick={openPost}>
              + Post a pet
            </button>
          </div>
        </section>
      </main>

      <ConfirmationModal
        open={confirmLogout}
        close={() => setConfirmLogout(false)}
        confirm={handleLogout}
        title="Log out?"
        subtitle="Don't forget your adoption."
        confirmContent="Log out"
      />

      {postOpen && (
        <div className="pf-backdrop" onClick={() => !posting && setPostOpen(false)}>
          <form className="pf-modal" onSubmit={submitPet} noValidate onClick={(e) => e.stopPropagation()}>
            <h2>Post a pet</h2>
            <p className="pf-modal-sub">Give a pet a second chance — list them for adoption.</p>

            <div className="pf-field">
              <label htmlFor="pet-name">Name</label>
              <input
                id="pet-name"
                className={`pf-input ${formErrors.name ? "invalid" : ""}`}
                placeholder="e.g. Buddy"
                value={form.name}
                onChange={(e) => setField("name", e.target.value)}
              />
              {formErrors.name && <p className="pf-err" role="alert">{formErrors.name}</p>}
            </div>

            <div className="pf-row">
              <div className="pf-field">
                <label htmlFor="pet-species">Species</label>
                <select
                  id="pet-species"
                  className={`pf-input ${formErrors.species ? "invalid" : ""}`}
                  value={form.species}
                  onChange={(e) => setField("species", e.target.value)}
                >
                  {SPECIES_OPTIONS.map((option) => (
                    <option key={option} value={option}>{option}</option>
                  ))}
                </select>
                {formErrors.species && <p className="pf-err" role="alert">{formErrors.species}</p>}
              </div>
              <div className="pf-field">
                <label htmlFor="pet-age">Age (years)</label>
                <input
                  id="pet-age"
                  type="number"
                  min="0"
                  max="40"
                  className={`pf-input ${formErrors.age ? "invalid" : ""}`}
                  placeholder="Optional"
                  value={form.age}
                  onChange={(e) => setField("age", e.target.value)}
                />
                {formErrors.age && <p className="pf-err" role="alert">{formErrors.age}</p>}
              </div>
            </div>

            <div className="pf-field">
              <label htmlFor="pet-description">Description</label>
              <textarea
                id="pet-description"
                className="pf-input"
                placeholder="Tell adopters what makes them special"
                value={form.description}
                onChange={(e) => setField("description", e.target.value)}
              />
            </div>

            <div className="pf-field">
              <label htmlFor="pet-photo">Photo</label>
              <label className={`pf-upload ${uploading ? "uploading" : ""}`} htmlFor="pet-photo">
                {form.image_url ? (
                  <>
                    <img src={form.image_url} alt="Selected pet" />
                    <span className="pf-upload-change">{uploading ? "Uploading..." : "Change photo"}</span>
                  </>
                ) : (
                  <>
                    <span>{uploading ? "Uploading..." : "Choose a photo from your files"}</span>
                    <span className="pf-upload-hint">JPG, PNG, WEBP or GIF · up to 5 MB</span>
                  </>
                )}
                <input
                  id="pet-photo"
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  onChange={handleFile}
                  disabled={uploading}
                />
              </label>
              {formErrors.image_url && <p className="pf-err" role="alert">{formErrors.image_url}</p>}
            </div>

            <div className="pf-modal-actions">
              <button type="button" className="pf-cancel" disabled={posting} onClick={() => setPostOpen(false)}>
                Cancel
              </button>
              <button type="submit" className="pf-submit" disabled={posting || uploading}>
                {posting ? "Posting..." : uploading ? "Uploading..." : "Post pet"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export default Profile;
