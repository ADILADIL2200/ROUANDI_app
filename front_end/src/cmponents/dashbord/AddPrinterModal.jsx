import { useEffect, useState } from "react";
import "./printer.css";
import axios from "axios";

const defaultForm = {
  code_interne: "",
  marque: "",
  modele: "",
  numero_serie: "",
  fabricant: "",
  fournisseur: "",
  prix_ht: "",
  type: "",
  site_id: "",
  service_departement: "",
  date_reception: "",
  date_livraison: "",
  date_acquisition: "",
  etat: "operationnelle",
  responsable_utilisateur: "",
  user_id: "",
  compteur_actuel: "",
  observations: "",
};

function StatusMessage({ success, error }) {
  if (!success && !error) return null;

  const style = {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    padding: "12px 16px",
    borderRadius: "8px",
    margin: "12px 0",
    fontWeight: 600,
    fontSize: "14px",
    background: success ? "#dcfce7" : "#fee2e2",
    color: success ? "#16a34a" : "#dc2626",
    border: `1px solid ${success ? "#bbf7d0" : "#fecaca"}`,
  };

  return (
    <div style={style}>
      <span style={{ fontSize: "20px" }}>{success ? "✅" : "❌"}</span>
      {success ? "Printer added successfully! Closing..." : error}
    </div>
  );
}

export default function AddPrinterModal({ onClose }) {
  const [form, setForm] = useState(defaultForm);
  const [sites, setSites] = useState([]);
  const [users, setUsers] = useState([]);
  const [error, setError] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState(null);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setFieldErrors((prev) => ({ ...prev, [e.target.name]: null }));
    setSubmitError(null);
  }

  async function handleSubmit() {
    const token = localStorage.getItem("token");
    setSubmitError(null);
    setFieldErrors({});
    setSubmitSuccess(false);
    setLoading(true);

    try {
      const response = await axios.post(
        "http://127.0.0.1:8000/api/createPrinter",
        form,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      console.log("Response:", response.data);
      setSubmitSuccess(true);
      setTimeout(() => onClose(), 2000);
    } catch (err) {
      if (err.response) {
        const status = err.response.status;
        const data = err.response.data;
        if (status === 422 && data.errors) {
          setFieldErrors(data.errors);
          setSubmitError("Please fix the highlighted fields below.");
        } else if (status === 401) {
          setSubmitError("Unauthorized: your session may have expired.");
        } else if (status === 403) {
          setSubmitError("Forbidden: you do not have permission.");
        } else if (status === 404) {
          setSubmitError("Error 404: endpoint not found.");
        } else if (status === 500) {
          setSubmitError(`Server error (500): ${data.message || "Internal server error."}`);
        } else {
          setSubmitError(`Error ${status}: ${data.message || "Unexpected error."}`);
        }
      } else if (err.request) {
        setSubmitError("No response from server. Check your connection.");
      } else {
        setSubmitError(`Unexpected error: ${err.message}`);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    async function fetchData() {
      const token = localStorage.getItem("token");
      if (!token) { setError("No token found. Please log in."); return; }

      try {
        const [siteRes, usersRes] = await Promise.all([
          axios.get("http://127.0.0.1:8000/api/getConnectedUserSite", {
            headers: { Authorization: `Bearer ${token}` },
          }),
          axios.get("http://127.0.0.1:8000/api/getUsersOfMySite", {
            headers: { Authorization: `Bearer ${token}` },
          }),
        ]);

        const sitesArray = siteRes.data.sites;
        setSites(sitesArray);
        setUsers(usersRes.data);

      } catch (err) {
        if (err.response) {
          setError(`Failed to load data (${err.response.status}): ${err.response.data?.message || "Server error"}`);
        } else if (err.request) {
          setError("No response from server while loading form data.");
        } else {
          setError(`Unexpected error: ${err.message}`);
        }
      }
    }

    fetchData();
  }, []);

  return (
    <div className="site-modal-overlay" onClick={onClose}>
      <div className="site-modal" onClick={(e) => e.stopPropagation()}>
        <div className="site-modal-header">
          <h2>Add Printer</h2>
          <button className="site-modal-close" onClick={onClose}>✕</button>
        </div>

        {error && <div className="site-alert site-alert-error">⚠️ {error}</div>}

        {/* ✅ Single unified status message */}
        <StatusMessage success={submitSuccess} error={submitError} />

        <div className="site-modal-form">

          <div className="site-form-row">
            <div className="site-form-group">
              <label>Code interne</label>
              <input name="code_interne" value={form.code_interne} onChange={handleChange}
                className={fieldErrors.code_interne ? "input-error" : ""} />
              {fieldErrors.code_interne && <span className="field-error">{fieldErrors.code_interne[0]}</span>}
            </div>
            <div className="site-form-group">
              <label>Marque</label>
              <input name="marque" value={form.marque} onChange={handleChange}
                className={fieldErrors.marque ? "input-error" : ""} />
              {fieldErrors.marque && <span className="field-error">{fieldErrors.marque[0]}</span>}
            </div>
          </div>

          <div className="site-form-row">
            <div className="site-form-group">
              <label>Modele</label>
              <input name="modele" value={form.modele} onChange={handleChange}
                className={fieldErrors.modele ? "input-error" : ""} />
              {fieldErrors.modele && <span className="field-error">{fieldErrors.modele[0]}</span>}
            </div>
            <div className="site-form-group">
              <label>Numero serie</label>
              <input name="numero_serie" value={form.numero_serie} onChange={handleChange}
                className={fieldErrors.numero_serie ? "input-error" : ""} />
              {fieldErrors.numero_serie && <span className="field-error">{fieldErrors.numero_serie[0]}</span>}
            </div>
          </div>

          <div className="site-form-row">
            <div className="site-form-group">
              <label>Fabricant</label>
              <input name="fabricant" value={form.fabricant} onChange={handleChange}
                className={fieldErrors.fabricant ? "input-error" : ""} />
              {fieldErrors.fabricant && <span className="field-error">{fieldErrors.fabricant[0]}</span>}
            </div>
            <div className="site-form-group">
              <label>Fournisseur</label>
              <input name="fournisseur" value={form.fournisseur} onChange={handleChange}
                className={fieldErrors.fournisseur ? "input-error" : ""} />
              {fieldErrors.fournisseur && <span className="field-error">{fieldErrors.fournisseur[0]}</span>}
            </div>
          </div>

          <div className="site-form-row">
            <div className="site-form-group">
              <label>Prix HT</label>
              <input type="number" step="0.01" name="prix_ht" value={form.prix_ht} onChange={handleChange}
                className={fieldErrors.prix_ht ? "input-error" : ""} />
              {fieldErrors.prix_ht && <span className="field-error">{fieldErrors.prix_ht[0]}</span>}
            </div>
            <div className="site-form-group">
              <label>Type</label>
              <input name="type" value={form.type} onChange={handleChange}
                className={fieldErrors.type ? "input-error" : ""} />
              {fieldErrors.type && <span className="field-error">{fieldErrors.type[0]}</span>}
            </div>
          </div>

          <div className="site-form-group">
            <label>Site</label>
            <select name="site_id" value={form.site_id} onChange={handleChange}
              className={fieldErrors.site_id ? "input-error" : ""}>
              <option value="">
                {sites.length === 0 ? "Loading sites..." : "Select site"}
              </option>
              {sites.map((site) => (
                <option key={site.id} value={site.id}>{site.ville}</option>
              ))}
            </select>
            {fieldErrors.site_id && <span className="field-error">{fieldErrors.site_id[0]}</span>}
          </div>

          <div className="site-form-group">
            <label>Service / Département</label>
            <input name="service_departement" value={form.service_departement} onChange={handleChange}
              className={fieldErrors.service_departement ? "input-error" : ""} />
            {fieldErrors.service_departement && <span className="field-error">{fieldErrors.service_departement[0]}</span>}
          </div>

          <div className="site-form-row">
            <div className="site-form-group">
              <label>Date réception</label>
              <input type="date" name="date_reception" value={form.date_reception} onChange={handleChange}
                className={fieldErrors.date_reception ? "input-error" : ""} />
              {fieldErrors.date_reception && <span className="field-error">{fieldErrors.date_reception[0]}</span>}
            </div>
            <div className="site-form-group">
              <label>Date livraison</label>
              <input type="date" name="date_livraison" value={form.date_livraison} onChange={handleChange}
                className={fieldErrors.date_livraison ? "input-error" : ""} />
              {fieldErrors.date_livraison && <span className="field-error">{fieldErrors.date_livraison[0]}</span>}
            </div>
          </div>

          <div className="site-form-row">
            <div className="site-form-group">
              <label>Date acquisition</label>
              <input type="date" name="date_acquisition" value={form.date_acquisition} onChange={handleChange}
                className={fieldErrors.date_acquisition ? "input-error" : ""} />
              {fieldErrors.date_acquisition && <span className="field-error">{fieldErrors.date_acquisition[0]}</span>}
            </div>
            <div className="site-form-group">
              <label>Compteur actuel</label>
              <input type="number" name="compteur_actuel" value={form.compteur_actuel} onChange={handleChange}
                className={fieldErrors.compteur_actuel ? "input-error" : ""} />
              {fieldErrors.compteur_actuel && <span className="field-error">{fieldErrors.compteur_actuel[0]}</span>}
            </div>
          </div>

          <div className="site-form-group">
            <label>État</label>
            <select name="etat" value={form.etat} onChange={handleChange}>
              <option value="operationnelle">Opérationnelle</option>
              <option value="en_panne">En panne</option>
              <option value="en_maintenance">En maintenance</option>
              <option value="hors_service">Hors service</option>
            </select>
          </div>

          <div className="site-form-group">
            <label>Responsable utilisateur (legacy)</label>
            <select name="responsable_utilisateur" value={form.responsable_utilisateur} onChange={handleChange}
              className={fieldErrors.responsable_utilisateur ? "input-error" : ""}>
              <option value="">Select user</option>
              {users.map((user) => (
                <option key={user.id} value={user.id}>{user.name}</option>
              ))}
            </select>
            {fieldErrors.responsable_utilisateur && <span className="field-error">{fieldErrors.responsable_utilisateur[0]}</span>}
          </div>

          <div className="site-form-group">
            <label>Utilisateur assigné</label>
            <select name="user_id" value={form.user_id} onChange={handleChange}
              className={fieldErrors.user_id ? "input-error" : ""}>
              <option value="">Select user</option>
              {users.map((user) => (
                <option key={user.id} value={user.id}>{user.name}</option>
              ))}
            </select>
            {fieldErrors.user_id && <span className="field-error">{fieldErrors.user_id[0]}</span>}
          </div>

          <div className="site-form-group">
            <label>Observations</label>
            <textarea name="observations" value={form.observations} onChange={handleChange}
              className={fieldErrors.observations ? "input-error" : ""} />
            {fieldErrors.observations && <span className="field-error">{fieldErrors.observations[0]}</span>}
          </div>

        </div>

        <div className="site-modal-footer">
          <button className="site-btn-cancel" onClick={onClose}>Cancel</button>
          <button className="site-btn-submit" onClick={handleSubmit} disabled={loading || submitSuccess}>
            {loading ? "Submitting..." : submitSuccess ? "Added ✓" : "Add Printer"}
          </button>
        </div>
      </div>
    </div>
  );
}