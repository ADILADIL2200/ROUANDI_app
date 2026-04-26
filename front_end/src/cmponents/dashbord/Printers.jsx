import { useEffect, useState, useRef } from "react";
import axios from "axios";

const etatStyles = {
  operationnelle: { background: "#dcfce7", color: "#16a34a", borderRadius: "999px", padding: "2px 10px", fontSize: "12px", fontWeight: 600 },
  en_panne:       { background: "#fee2e2", color: "#dc2626", borderRadius: "999px", padding: "2px 10px", fontSize: "12px", fontWeight: 600 },
  en_maintenance: { background: "#fef9c3", color: "#ca8a04", borderRadius: "999px", padding: "2px 10px", fontSize: "12px", fontWeight: 600 },
  hors_service:   { background: "#f3f4f6", color: "#6b7280", borderRadius: "999px", padding: "2px 10px", fontSize: "12px", fontWeight: 600 },
};

const userStyles = {
  assigned: { background: "#eff6ff", color: "#2563eb", borderRadius: "999px", padding: "2px 10px", fontSize: "12px", fontWeight: 600 },
  none:     { background: "#f3f4f6", color: "#9ca3af", borderRadius: "999px", padding: "2px 10px", fontSize: "12px", fontWeight: 600 },
};

const defaultForm = {
  type: "", marque: "", reference: "", couleur: "",
  date_installation: "", compteur_installation: "",
  statut: "installe", motif_remplacement: "",
};

function ActionMenu({ onAddConsommable }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <div ref={ref} style={{ position: "relative", display: "inline-block" }}>
      <button
        onClick={() => setOpen((v) => !v)}
        style={{
          width: "30px", height: "30px", border: "1px solid #e5e7eb",
          borderRadius: "6px", background: "transparent", cursor: "pointer",
          display: "flex", alignItems: "center", justifyContent: "center",
          gap: "3px", padding: 0,
        }}
      >
        {[0, 1, 2].map((i) => (
          <span key={i} style={{ width: "3.5px", height: "3.5px", borderRadius: "50%", background: "#6b7280", display: "block" }} />
        ))}
      </button>

      {open && (
        <div style={{
          position: "absolute", right: 0, top: "36px", zIndex: 200,
          background: "#fff", border: "1px solid #e5e7eb", borderRadius: "10px",
          boxShadow: "0 4px 16px rgba(0,0,0,0.10)", minWidth: "170px",
          overflow: "hidden", display: "flex", flexDirection: "column",
        }}>
          <button
            onClick={() => { setOpen(false); onAddConsommable(); }}
            style={menuItemStyle}
          >
            <span style={iconStyle}>+</span> Ajouter consommable
          </button>
          <div style={{ height: "1px", background: "#f3f4f6", margin: "4px 0" }} />
        </div>
      )}
    </div>
  );
}

const menuItemStyle = {
  display: "flex", alignItems: "center", gap: "9px",
  padding: "9px 14px", fontSize: "13px", cursor: "pointer",
  color: "inherit", background: "transparent", border: "none",
  textAlign: "left", width: "100%",
};
const iconStyle = { fontSize: "13px", width: "16px", textAlign: "center" };

export default function Printers() {
  const [printers, setPrinters]               = useState([]);
  const [error, setError]                     = useState(null);
  const [selectedPrinter, setSelectedPrinter] = useState(null);
  const [showModal, setShowModal]             = useState(false);
  const [form, setForm]                       = useState(defaultForm);
  const [formError, setFormError]             = useState(null);
  const [formSuccess, setFormSuccess]         = useState(null);
  const [submitting, setSubmitting]           = useState(false);

  useEffect(() => {
    const fetchPrinters = async () => {
      const token = localStorage.getItem("token");
      try {
        const response = await axios.get("http://127.0.0.1:8000/api/getPrintersForResponsable", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setPrinters(response.data);
      } catch (err) {
        if (err.response) setError(`Error ${err.response.status}: ${err.response.data?.error || "Server error"}`);
        else if (err.request) setError("No response from server.");
        else setError(`Unexpected error: ${err.message}`);
      }
    };
    fetchPrinters();
  }, []);

  const openModal = (printer) => {
    setSelectedPrinter(printer);
    setForm(defaultForm);
    setFormError(null);
    setFormSuccess(null);
    setShowModal(true);
  };

  const closeModal = () => { setShowModal(false); setSelectedPrinter(null); };
  const handleChange = (e) => setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError(null);
    setFormSuccess(null);
    setSubmitting(true);
    const token = localStorage.getItem("token");
    try {
      await axios.post(
        "http://127.0.0.1:8000/api/store_consomabke",
        { ...form, printer_id: selectedPrinter.id },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setFormSuccess("Consommable ajouté avec succès !");
      setTimeout(() => closeModal(), 1500);
    } catch (err) {
      if (err.response?.data?.errors) {
        setFormError(Object.values(err.response.data.errors).flat().join(" | "));
      } else {
        setFormError(err.response?.data?.message || "Erreur lors de l'ajout.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="table-card">
      {error && <div className="site-alert site-alert-error">⚠️ {error}</div>}
      <table>
        <thead>
          <tr>
            <th>Code interne</th>
            <th>Marque</th>
            <th>Modele</th>
            <th>Type</th>
            <th>État</th>
            <th>Département</th>
            <th>Ville</th>
            <th>Utilisateur</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {printers.map((printer, index) => (
            <tr key={printer.id || index}>
              <td>{printer.code_interne}</td>
              <td>{printer.marque}</td>
              <td>{printer.modele}</td>
              <td>{printer.type}</td>
              <td>
                <span style={etatStyles[printer.etat] ?? etatStyles.hors_service}>
                  {printer.etat ?? "—"}
                </span>
              </td>
              <td>{printer.service_departement ?? "—"}</td>
              <td>{printer.ville ?? "—"}</td>
              <td>
                <span style={printer.user_name ? userStyles.assigned : userStyles.none}>
                  {printer.user_name ?? "Non assigné"}
                </span>
              </td>
              <td style={{ textAlign: "right" }}>
                <ActionMenu onAddConsommable={() => openModal(printer)} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {showModal && (
        <div style={{
          position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)",
          display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000,
        }}>
          <div style={{
            background: "#fff", borderRadius: "12px", padding: "28px 32px",
            minWidth: "420px", maxWidth: "520px", width: "100%",
            boxShadow: "0 8px 32px rgba(0,0,0,0.18)", position: "relative",
          }}>
            <div style={{ marginBottom: "18px" }}>
              <h2 style={{ margin: 0, fontSize: "18px", fontWeight: 700, color: "#7B161F" }}>
                Ajouter un consommable
              </h2>
              <p style={{ margin: "4px 0 0", fontSize: "13px", color: "#6b7280" }}>
                Imprimante : <strong>{selectedPrinter?.marque} {selectedPrinter?.modele}</strong>
                {" "}— <span style={{ color: "#9ca3af" }}>{selectedPrinter?.code_interne}</span>
              </p>
            </div>

            {formError   && <div style={{ background: "#fee2e2", color: "#dc2626", borderRadius: "6px", padding: "8px 12px", marginBottom: "12px", fontSize: "13px" }}>⚠️ {formError}</div>}
            {formSuccess && <div style={{ background: "#dcfce7", color: "#16a34a", borderRadius: "6px", padding: "8px 12px", marginBottom: "12px", fontSize: "13px" }}>✅ {formSuccess}</div>}

            <form onSubmit={handleSubmit}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                <div style={{ gridColumn: "1 / -1" }}>
                  <label style={labelStyle}>Type *</label>
                  <select name="type" value={form.type} onChange={handleChange} required style={inputStyle}>
                    <option value="">-- Choisir --</option>
                    <option value="toner">Toner</option>
                    <option value="cartouche">Cartouche</option>
                    <option value="tambour">Tambour</option>
                    <option value="autre">Autre</option>
                  </select>
                </div>
                <div>
                  <label style={labelStyle}>Marque</label>
                  <input name="marque" value={form.marque} onChange={handleChange} placeholder="Ex: HP" style={inputStyle} />
                </div>
                <div>
                  <label style={labelStyle}>Référence</label>
                  <input name="reference" value={form.reference} onChange={handleChange} placeholder="Ex: CF217A" style={inputStyle} />
                </div>
                <div>
                  <label style={labelStyle}>Couleur</label>
                  <input name="couleur" value={form.couleur} onChange={handleChange} placeholder="Ex: Noir" style={inputStyle} />
                </div>
                <div>
                  <label style={labelStyle}>Statut</label>
                  <select name="statut" value={form.statut} onChange={handleChange} style={inputStyle}>
                    <option value="installe">Installé</option>
                    <option value="en_cours">En cours</option>
                    <option value="remplace">Remplacé</option>
                  </select>
                </div>
                <div>
                  <label style={labelStyle}>Date d'installation *</label>
                  <input type="date" name="date_installation" value={form.date_installation} onChange={handleChange} required style={inputStyle} />
                </div>
                <div>
                  <label style={labelStyle}>Compteur installation *</label>
                  <input type="number" name="compteur_installation" value={form.compteur_installation} onChange={handleChange} required min={0} placeholder="Ex: 12500" style={inputStyle} />
                </div>
                <div style={{ gridColumn: "1 / -1" }}>
                  <label style={labelStyle}>Motif de remplacement</label>
                  <textarea name="motif_remplacement" value={form.motif_remplacement} onChange={handleChange} rows={2} placeholder="Optionnel…" style={{ ...inputStyle, resize: "vertical" }} />
                </div>
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px", marginTop: "20px" }}>
                <button type="button" onClick={closeModal} style={{
                  background: "#f3f4f6", color: "#374151", border: "none",
                  borderRadius: "6px", padding: "8px 18px", fontSize: "13px",
                  cursor: "pointer", fontWeight: 600,
                }}>
                  Annuler
                </button>
                <button type="submit" disabled={submitting} style={{
                  background: submitting ? "rgba(123, 22, 31, 0.4)" : "#7B161F",
                  color: "#fff", border: "none", borderRadius: "6px",
                  padding: "8px 20px", fontSize: "13px",
                  cursor: submitting ? "not-allowed" : "pointer", fontWeight: 600,
                  transition: "background 0.2s",
                }}>
                  {submitting ? "Enregistrement…" : "Enregistrer"}
                </button>
              </div>
            </form>

            <button onClick={closeModal} style={{
              position: "absolute", top: "14px", right: "16px",
              background: "none", border: "none", fontSize: "20px",
              cursor: "pointer", color: "#9ca3af",
            }}>×</button>
          </div>
        </div>
      )}
    </div>
  );
}

const labelStyle = {
  display: "block", fontSize: "12px", fontWeight: 600,
  color: "#7B161F", marginBottom: "4px",
};
const inputStyle = {
  width: "100%", padding: "7px 10px", fontSize: "13px",
  border: "1px solid rgba(123, 22, 31, 0.3)", borderRadius: "6px",
  outline: "none", boxSizing: "border-box", background: "#f9fafb",
};