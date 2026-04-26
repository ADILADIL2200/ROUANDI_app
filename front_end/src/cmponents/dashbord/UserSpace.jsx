import { useState, useEffect } from "react";
import axios from "axios";
import "./UserSpace.css";

const etatStyles = {
  operationnelle: { bg: "#dcfce7", color: "#15803d" },
  en_panne:       { bg: "#fee2e2", color: "#dc2626" },
  en_maintenance: { bg: "#fef9c3", color: "#ca8a04" },
  hors_service:   { bg: "#f3f4f6", color: "#6b7280" },
};

const prioriteStyles = {
  basse:   { bg: "#f0fdf4", color: "#16a34a" },
  normale: { bg: "#eff6ff", color: "#2563eb" },
  haute:   { bg: "#fff7ed", color: "#ea580c" },
  urgente: { bg: "#fef2f2", color: "#dc2626" },
};

function EtatBadge({ etat }) {
  const s = etatStyles[etat] ?? etatStyles.hors_service;
  return (
    <span style={{
      background: s.bg, color: s.color,
      borderRadius: "999px", padding: "3px 12px",
      fontSize: "12px", fontWeight: 600, whiteSpace: "nowrap",
    }}>
      {etat?.replace(/_/g, " ") ?? "—"}
    </span>
  );
}

function IncidentModal({ printer, onClose, onSubmit }) {
  const [form, setForm] = useState({
    printer_id:       printer.id,
    date_declaration: new Date().toISOString().split("T")[0],
    type_panne:       "",
    priorite:         "normale",
    description:      "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState(null);

  function handleChange(e) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  async function handleSubmit() {
    if (!form.type_panne || !form.description) {
      setError("Veuillez remplir tous les champs obligatoires.");
      return;
    }
    setLoading(true);
    setError(null);
    await onSubmit(form);
    setLoading(false);
  }

  return (
    <div className="us-overlay" onClick={onClose}>
      <div className="us-modal" onClick={(e) => e.stopPropagation()}>

        <div className="us-modal-header">
          <h2>Déclarer un incident</h2>
          <button className="us-close" onClick={onClose}>✕</button>
        </div>

        <div className="us-modal-printer-info">
          <span className="us-printer-label">Imprimante</span>
          <span className="us-printer-name">{printer.marque} {printer.modele}</span>
          <span className="us-printer-code">#{printer.code_interne}</span>
        </div>

        {error && <div className="us-alert-error">⚠️ {error}</div>}

        <div className="us-modal-body">
          <div className="us-field">
            <label>Date de déclaration</label>
            <input type="date" name="date_declaration" value={form.date_declaration} onChange={handleChange} />
          </div>

          <div className="us-field">
            <label>Type de panne <span className="us-required">*</span></label>
            <input
              type="text" name="type_panne" value={form.type_panne}
              onChange={handleChange} placeholder="ex: bourrage papier, erreur réseau..."
            />
          </div>

          <div className="us-field">
            <label>Priorité</label>
            <select name="priorite" value={form.priorite} onChange={handleChange}>
              <option value="basse">Basse</option>
              <option value="normale">Normale</option>
              <option value="haute">Haute</option>
              <option value="urgente">Urgente</option>
            </select>
          </div>

          <div className="us-field">
            <label>Description <span className="us-required">*</span></label>
            <textarea
              name="description" value={form.description}
              onChange={handleChange} rows={4}
              placeholder="Décrivez le problème en détail..."
            />
          </div>
        </div>

        <div className="us-modal-footer">
          <button className="us-btn-cancel" onClick={onClose}>Annuler</button>
          <button className="us-btn-submit" onClick={handleSubmit} disabled={loading}>
            {loading ? "Envoi..." : "Déclarer"}
          </button>
        </div>

      </div>
    </div>
  );
}

export default function UserSpace() {
  const [printers, setPrinters]               = useState([]);
  const [incidents, setIncidents]             = useState([]);
  const [error, setError]                     = useState(null);
  const [activeTab, setActiveTab]             = useState("printers");
  const [selectedPrinter, setSelectedPrinter] = useState(null);
  const [successMsg, setSuccessMsg]           = useState(null);

  useEffect(() => {
    const token   = localStorage.getItem("token");
    const headers = { Authorization: `Bearer ${token}` };

    axios.get("http://127.0.0.1:8000/api/getMyPrinters", { headers })
      .then((res) =>      setPrinters(res.data))
      .catch(() => setError("Erreur lors du chargement des imprimantes."));
      console.log(printers)

    axios.get("http://127.0.0.1:8000/api/getMyIncidents", { headers })
      .then((res) => setIncidents(res.data))
      .catch(() => {});
  }, []);

  async function handleIncidentSubmit(form) {
    const token = localStorage.getItem("token");
    try {
      const res = await axios.post(
        "http://127.0.0.1:8000/api/declareIncident",
        form,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setIncidents((prev) => [res.data, ...prev]);
      setSelectedPrinter(null);
      setSuccessMsg("Incident déclaré avec succès !");
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err) {
      if (err.response) {
        alert(`Erreur ${err.response.status}: ${err.response.data?.message || "Erreur serveur"}`);
      } else if (err.request) {
        alert("Pas de réponse du serveur.");
      } else {
        alert(`Erreur: ${err.message}`);
      }
    }
  }

  return (
    <div className="us-shell">

      {selectedPrinter && (
        <IncidentModal
          printer={selectedPrinter}
          onClose={() => setSelectedPrinter(null)}
          onSubmit={handleIncidentSubmit}
        />
      )}

      {/* SIDEBAR */}
      <div className="us-sidebar">
        <div className="us-logo">Mon espace</div>
        <button
          className={`us-nav ${activeTab === "printers" ? "active" : ""}`}
          onClick={() => setActiveTab("printers")}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="2" y="7" width="20" height="14" rx="2"/>
            <path d="M16 3H8L6 7h12l-2-4z"/>
            <circle cx="12" cy="14" r="1"/>
          </svg>
          Mes imprimantes
        </button>
        <button
          className={`us-nav ${activeTab === "incidents" ? "active" : ""}`}
          onClick={() => setActiveTab("incidents")}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/>
            <line x1="12" y1="9" x2="12" y2="13"/>
            <line x1="12" y1="17" x2="12.01" y2="17"/>
          </svg>
          Mes incidents
        </button>
      </div>

      {/* MAIN */}
      <div className="us-main">
        <div className="us-topbar">
          <span className="us-topbar-title">
            {activeTab === "printers" ? "Mes imprimantes" : "Mes incidents"}
          </span>
        </div>

        <div className="us-content">
          {error      && <div className="us-alert-error">⚠️ {error}</div>}
          {successMsg && <div className="us-alert-success">✅ {successMsg}</div>}

          {/* PRINTERS TAB */}
          {activeTab === "printers" && (
            <div className="us-grid">
              {printers.length === 0 && (
                <p className="us-empty">Aucune imprimante assignée.</p>
              )}
              {printers.map((p) => (
                <div key={p.id} className="us-card">
                  <div className="us-card-header">
                    <div className="us-card-icon">
                      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                        <rect x="2" y="7" width="20" height="14" rx="2"/>
                        <path d="M16 3H8L6 7h12l-2-4z"/>
                        <circle cx="12" cy="14" r="1"/>
                      </svg>
                    </div>
                    <div>
                      <p className="us-card-title">{p.marque} {p.modele}</p>
                      <p className="us-card-sub">#{p.code_interne}</p>
                    </div>
                  </div>

                  <div className="us-card-rows">
                    <div className="us-card-row">
                      <span className="us-label">Type</span>
                      <span>{p.type ?? "—"}</span>
                    </div>
                    <div className="us-card-row">
                      <span className="us-label">Département</span>
                      <span>{p.service_departement ?? "—"}</span>
                    </div>
                    <div className="us-card-row">
                      <span className="us-label">Ville</span>
                      <span>{p.ville ?? "—"}</span>
                    </div>
                    <div className="us-card-row">
                      <span className="us-label">État</span>
                      <EtatBadge etat={p.etat} />
                    </div>
                  </div>

                  <button
                    className="us-declare-btn"
                    onClick={() => setSelectedPrinter(p)}
                  >
                    Déclarer un incident
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* INCIDENTS TAB */}
          {activeTab === "incidents" && (
            <div className="us-table-wrap">
              {incidents.length === 0 && (
                <p className="us-empty">Aucun incident déclaré.</p>
              )}
              {incidents.length > 0 && (
                <table className="us-table">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Imprimante</th>
                      <th>Type de panne</th>
                      <th>Priorité</th>
                      <th>Statut</th>
                    </tr>
                  </thead>
                  <tbody>
                    {incidents.map((inc, i) => {
                      const ps = prioriteStyles[inc.priorite] ?? prioriteStyles.normale;
                      return (
                        <tr key={inc.id || i}>
                          <td>{inc.date_declaration}</td>
                          <td>{inc.printer?.marque} {inc.printer?.modele}</td>
                          <td>{inc.type_panne}</td>
                          <td>
                            <span style={{
                              background: ps.bg, color: ps.color,
                              borderRadius: "999px", padding: "3px 10px",
                              fontSize: "12px", fontWeight: 600,
                            }}>
                              {inc.priorite}
                            </span>
                          </td>
                          <td>
                            <span style={{
                              background: "#f3f4f6", color: "#374151",
                              borderRadius: "999px", padding: "3px 10px",
                              fontSize: "12px", fontWeight: 600,
                            }}>
                              {inc.statut?.replace(/_/g, " ")}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>
          )}

        </div>
      </div>
    </div>
  );
}