import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "./IncidentRequests.css";

const STATUTS = ["en_attente", "affectee", "en_cours", "resolue", "cloturee"];

const api = axios.create({
  baseURL: "http://127.0.0.1:8000/api",
  headers: { Accept: "application/json" },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// ── 3-dot Action Menu (portal-based to escape table overflow clipping) ──
function ActionMenu({ inc, onAffecter, onCreateIntervention }) {
  const [open, setOpen]   = useState(false);
  const [pos, setPos]     = useState({ top: 0, left: 0 });
  const btnRef            = useRef(null);
  const dropRef           = useRef(null);

  // Position the portal dropdown under the trigger button
  const handleOpen = () => {
    if (!open && btnRef.current) {
      const rect = btnRef.current.getBoundingClientRect();
      setPos({
        top:  rect.bottom + window.scrollY + 4,
        left: rect.right  + window.scrollX,   // anchor to right edge of button
      });
    }
    setOpen((v) => !v);
  };

  // Close on outside click
  useEffect(() => {
    if (!open) return;
    const handler = (e) => {
      if (
        btnRef.current  && !btnRef.current.contains(e.target) &&
        dropRef.current && !dropRef.current.contains(e.target)
      ) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  // Close on scroll (so it doesn't drift)
  useEffect(() => {
    if (!open) return;
    const handler = () => setOpen(false);
    window.addEventListener("scroll", handler, true);
    return () => window.removeEventListener("scroll", handler, true);
  }, [open]);

  const hasActions = inc.statut === "en_attente" || inc.statut === "resolue";

  const dropdown = open ? createPortal(
    <div
      ref={dropRef}
      style={{
        position:    "absolute",
        top:         pos.top,
        left:        pos.left,
        transform:   "translateX(-100%)",   // right-align to button
        zIndex:      9999,
        background:  "#fff",
        border:      "1px solid #e5e7eb",
        borderRadius:"10px",
        boxShadow:   "0 4px 16px rgba(0,0,0,0.12)",
        minWidth:    "185px",
        overflow:    "hidden",
        display:     "flex",
        flexDirection: "column",
      }}
    >
      {inc.statut === "en_attente" && (
        <button
          onClick={() => { setOpen(false); onAffecter(); }}
          style={menuItem("#16a34a")}
        >
          <span style={dot("#16a34a")} /> Affecter
        </button>
      )}

      {inc.statut === "resolue" && (
        <button
          onClick={() => { setOpen(false); onCreateIntervention(); }}
          style={menuItem("#4f46e5")}
        >
          <span style={dot("#4f46e5")} /> Créer Intervention
        </button>
      )}

      {!hasActions && (
        <div style={{
          padding: "10px 14px", fontSize: "13px",
          color: "#9ca3af", fontStyle: "italic",
        }}>
          Aucune action
        </div>
      )}
    </div>,
    document.body
  ) : null;

  return (
    <div style={{ position: "relative", display: "inline-block" }}>
      <button
        ref={btnRef}
        onClick={handleOpen}
        style={{
          width: "30px", height: "30px",
          border: "1px solid #e5e7eb", borderRadius: "6px",
          background: "transparent", cursor: "pointer",
          display: "flex", alignItems: "center", justifyContent: "center",
          gap: "3px", padding: 0,
        }}
      >
        {[0, 1, 2].map((i) => (
          <span key={i} style={{
            width: "3.5px", height: "3.5px",
            borderRadius: "50%", background: "#6b7280", display: "block",
          }} />
        ))}
      </button>
      {dropdown}
    </div>
  );
}

const menuItem = (accent) => ({
  display: "flex", alignItems: "center", gap: "9px",
  padding: "10px 14px", fontSize: "13px", cursor: "pointer",
  color: accent, background: "transparent",
  border: "none", textAlign: "left", width: "100%",
  fontWeight: 600,
});

const dot = (color) => ({
  width: "7px", height: "7px", borderRadius: "50%",
  background: color, display: "inline-block", flexShrink: 0,
});

// ── Main Component ──
export default function IncidentRequests() {
  const navigate = useNavigate();
  const [incidents, setIncidents]     = useState([]);
  const [loading, setLoading]         = useState(true);
  const [error, setError]             = useState(null);
  const [updating, setUpdating]       = useState(null);
  const [phoneModal, setPhoneModal]   = useState(null);
  const [phoneNumber, setPhoneNumber] = useState("");

  useEffect(() => {
    api.get("/fetch_incidents_requests")
      .then((res) => { setIncidents(res.data.data); setLoading(false); })
      .catch((err) => { setError(err.response?.data?.message || "Erreur de chargement"); setLoading(false); });
  }, []);

  const handleStatusChange = (id, newStatut) => {
    setUpdating(id);
    api.put(`/update_incident_status/${id}`, { status: newStatut })
      .then(() => setIncidents((prev) => prev.map((inc) => inc.id === id ? { ...inc, statut: newStatut } : inc)))
      .catch((err) => alert(err.response?.data?.message || "Erreur lors de la mise à jour"))
      .finally(() => setUpdating(null));
  };

  const openWhatsApp = () => {
    if (!phoneNumber.trim()) return;
    const inc = phoneModal;
    const message = [
      `🔧 *Nouvelle Affectation d'Incident*`, ``,
      `📋 *Incident ID:* #${inc.id}`,
      `📅 *Date de déclaration:* ${inc.date_declaration}`, ``,
      `🖨️ *Imprimante*`,
      `   • Marque/Modèle: ${inc.printer?.marque} ${inc.printer?.modele}`, ``,
      `👤 *Déclaré par*`,
      `   • Nom: ${inc.user?.name}`, ``,
      `⚠️ *Détails de la panne*`,
      `   • Type: ${inc.type_panne}`,
      `   • Priorité: ${inc.priorite}`,
      `   • Statut: en_attente → affectee`, ``,
      `📌 *Merci de prendre en charge cet incident dès que possible.*`,
    ].join("%0A");

    const cleaned = phoneNumber.replace(/[\s\-().+]/g, "");
    window.open(`https://wa.me/${cleaned}?text=${message}`, "_blank");
    handleStatusChange(inc.id, "affectee");
    setPhoneModal(null);
    setPhoneNumber("");
  };

  if (loading) return <p className="ir-loading">Chargement des incidents...</p>;
  if (error)   return <p className="ir-error">{error}</p>;

  return (
    <div className="ir-wrapper">

      {/* ── WhatsApp Modal ── */}
      {phoneModal && (
        <div className="ir-modal-overlay">
          <div className="ir-modal">
            <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "4px" }}>
              <div style={{
                width: "36px", height: "36px", borderRadius: "10px",
                background: "#dcfce7", display: "flex", alignItems: "center",
                justifyContent: "center", fontSize: "18px", flexShrink: 0,
              }}>
                💬
              </div>
              <div>
                <h3 style={{ margin: 0, fontSize: "15px", fontWeight: 700, color: "#111" }}>
                  Affecter via WhatsApp
                </h3>
                <p style={{ margin: 0, fontSize: "12px", color: "#6b7280" }}>
                  Incident <strong>#{phoneModal.id}</strong> — {phoneModal.printer?.marque} {phoneModal.printer?.modele}
                </p>
              </div>
            </div>

            <div style={{
              background: "#f9fafb", border: "1px solid #e5e7eb", borderRadius: "8px",
              padding: "12px 14px", margin: "14px 0", fontSize: "13px",
              color: "#374151", lineHeight: "1.8",
            }}>
              <div>🖨️ <strong>{phoneModal.printer?.marque} {phoneModal.printer?.modele}</strong></div>
              <div>⚠️ {phoneModal.type_panne} — Priorité : <strong>{phoneModal.priorite}</strong></div>
              <div>👤 {phoneModal.user?.name}</div>
              <div>📅 {phoneModal.date_declaration}</div>
            </div>

            <label style={{ fontSize: "12px", fontWeight: 600, color: "#374151", display: "block", marginBottom: "6px" }}>
              Numéro WhatsApp
            </label>
            <input
              type="tel"
              placeholder="Ex: 212612345678"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              style={{
                width: "100%", padding: "8px 12px", fontSize: "13px",
                border: "1px solid #d1d5db", borderRadius: "8px",
                outline: "none", boxSizing: "border-box", background: "#fff",
                marginBottom: "16px",
              }}
            />

            <div style={{ display: "flex", gap: "10px", justifyContent: "flex-end" }}>
              <button
                onClick={() => { setPhoneModal(null); setPhoneNumber(""); }}
                style={{
                  background: "#f3f4f6", color: "#374151", border: "none",
                  borderRadius: "8px", padding: "9px 18px", fontSize: "13px",
                  fontWeight: 600, cursor: "pointer",
                }}
              >
                Annuler
              </button>
              <button
                onClick={openWhatsApp}
                style={{
                  background: "#25D366", color: "#fff", border: "none",
                  borderRadius: "8px", padding: "9px 20px", fontSize: "13px",
                  fontWeight: 600, cursor: "pointer",
                }}
              >
                Envoyer sur WhatsApp
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Table ── */}
      <table className="ir-table">
        <thead>
          <tr>
            <th>ID</th><th>Printer</th><th>Declared by</th>
            <th>Type panne</th><th>Priorité</th><th>Statut</th>
            <th>Date</th><th></th>
          </tr>
        </thead>
        <tbody>
          {incidents.map((inc) => (
            <tr key={inc.id}>
              <td>{inc.id}</td>
              <td>{inc.printer?.marque} {inc.printer?.modele}</td>
              <td>{inc.user?.name}</td>
              <td>{inc.type_panne}</td>
              <td>
                <span className={`ir-badge priorite-${inc.priorite}`}>{inc.priorite}</span>
              </td>
              <td>
                <select
                  className={`ir-select statut-${inc.statut}`}
                  value={inc.statut}
                  disabled={updating === inc.id}
                  onChange={(e) => handleStatusChange(inc.id, e.target.value)}
                >
                  {STATUTS.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </td>
              <td>{inc.date_declaration}</td>
              <td style={{ textAlign: "right" }}>
                <ActionMenu
                  inc={inc}
                  onAffecter={() => setPhoneModal(inc)}
                  onCreateIntervention={() =>
                    navigate(`/interventions/create?printer_id=${inc.printer?.id}&incident_request_id=${inc.id}`)
                  }
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}