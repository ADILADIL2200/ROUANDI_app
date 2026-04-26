import { useState } from "react";
import axios from "axios";
import "./ExternalTechnicianModal.css";

const INITIAL = {
  nom_intervenant: "",
  nom_societe: "",
  telephone: "",
  email: "",
  adresse: "",
  reference_bon: "",
};

export default function AddExternalTechnicianModal({ onClose }) {
  const [form, setForm]       = useState(INITIAL);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState(null);
  const [success, setSuccess] = useState(false);

  function handleChange(e) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    if (!form.nom_intervenant.trim() || !form.nom_societe.trim()) {
      setError("Nom intervenant et nom société sont obligatoires.");
      return;
    }

    try {
      setLoading(true);

      const token = localStorage.getItem("token");

      await axios.post(
        "http://localhost:8000/api/storeExternalProvider",
        form,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        }
      );

      setSuccess(true);
      setForm(INITIAL);
      setTimeout(() => onClose(), 1500);

    } catch (err) {
      setError(
        err.response?.data?.message ?? "Une erreur est survenue. Réessayez."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="etech-backdrop" onClick={onClose}>
      <div
        className="etech-modal"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="etech-header">
          <div>
            <p className="etech-eyebrow">Nouvelle entrée</p>
            <h2 className="etech-title">Technicien externe</h2>
          </div>
          <button className="etech-close" onClick={onClose} aria-label="Fermer">
            ×
          </button>
        </div>

        {/* Error */}
        {error && <div className="etech-error">{error}</div>}

        {/* Success */}
        {success && (
          <div className="etech-success">
            Technicien externe enregistré avec succès.
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} noValidate>
          <div className="etech-grid">
            <div className="etech-field">
              <label>
                Nom intervenant <span className="req">*</span>
              </label>
              <input
                name="nom_intervenant"
                value={form.nom_intervenant}
                onChange={handleChange}
                placeholder="Ex: Mohamed Alami"
                autoFocus
              />
            </div>

            <div className="etech-field">
              <label>
                Nom société <span className="req">*</span>
              </label>
              <input
                name="nom_societe"
                value={form.nom_societe}
                onChange={handleChange}
                placeholder="Ex: TechServices SARL"
              />
            </div>

            <div className="etech-field">
              <label>Téléphone</label>
              <input
                name="telephone"
                type="tel"
                value={form.telephone}
                onChange={handleChange}
                placeholder="06 00 00 00 00"
              />
            </div>

            <div className="etech-field">
              <label>Email</label>
              <input
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                placeholder="contact@societe.ma"
              />
            </div>

            <div className="etech-field etech-full">
              <label>Adresse</label>
              <input
                name="adresse"
                value={form.adresse}
                onChange={handleChange}
                placeholder="Adresse complète"
              />
            </div>

            <div className="etech-field etech-full">
              <label>Référence bon</label>
              <input
                name="reference_bon"
                value={form.reference_bon}
                onChange={handleChange}
                placeholder="Ex: BON-2024-001"
              />
            </div>
          </div>

          <div className="etech-footer">
            <button type="button" className="etech-btn-cancel" onClick={onClose}>
              Annuler
            </button>
            <button type="submit" className="etech-btn-submit" disabled={loading}>
              {loading ? "Enregistrement…" : "Enregistrer"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}