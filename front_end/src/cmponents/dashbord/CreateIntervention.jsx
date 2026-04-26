import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import axios from "axios";
import InterventionStep1 from "./InterventionStep1";

const api = axios.create({
  baseURL: "http://127.0.0.1:8000/api",
  headers: { Accept: "application/json" },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

const STEPS = ["Intervention", "Pièces"];

export default function CreateIntervention() {
  const [searchParams] = useSearchParams();
  const printer_id = searchParams.get("printer_id");
  const incident_request_id = searchParams.get("incident_request_id");

  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  // Stores the intervention_id returned after Step 1 submit
  const [interventionId, setInterventionId] = useState(null);

  const [intervention, setIntervention] = useState({
    printer_id: printer_id || "",
    incident_request_id: incident_request_id || "",
    technicien_id: "",
    external_provider_id: "",
    type_intervenant: "interne",
    type_intervention: "corrective",
    date_intervention: "",
    description_probleme: "",
    diagnostic: "",
    actions_effectuees: "",
    resultat: "",
    etat_avant: "",
    etat_apres: "",
    duree_minutes: "",
    compteur_imprimante: "",
    cout: "",
    observations: "",
    statut: "en_cours",
  });

  const [parts, setParts] = useState([]);
  const [currentPart, setCurrentPart] = useState({
    nom_piece: "",
    reference: "",
    quantite: 1,
    etat_piece: "neuve",
    motif_remplacement: "",
    cout_unitaire: "",
    commentaire: "",
  });

  // Clear error on any intervention field change
  const handleInterventionChange = (e) => {
    setError(null);
    setIntervention({ ...intervention, [e.target.name]: e.target.value });
  };

  const handlePartChange = (e) => {
    setCurrentPart({ ...currentPart, [e.target.name]: e.target.value });
  };

  const addPart = () => {
    if (!currentPart.nom_piece || !currentPart.etat_piece) return;
    setParts([...parts, currentPart]);
    setCurrentPart({
      nom_piece: "", reference: "", quantite: 1,
      etat_piece: "neuve", motif_remplacement: "",
      cout_unitaire: "", commentaire: "",
    });
  };

  const removePart = (index) => {
    setParts(parts.filter((_, i) => i !== index));
  };

  // Step 1: Submit intervention only → get back intervention_id → move to Step 2
  const handleStep1Submit = async () => {
  setLoading(true);
  setError(null);

  try {
    const res = await api.post("/create_intervention", { intervention });

    const id = res.data?.intervention_id;

    // 🔴 SAFETY CHECK (IMPORTANT)
    if (!id) {
      setError("Intervention ID manquant dans la réponse du serveur.");
      return;
    }

    setInterventionId(id);

    // 💡 safer: delay step change until state is set
    setTimeout(() => {
      setStep(2);
    }, 0);

  } catch (err) {
    console.log("STEP 1 ERROR:", err.response?.data);

    setError(
      err.response?.data?.error ||
      err.response?.data?.message ||
      "Erreur lors de la création de l'intervention."
    );
  } finally {
    setLoading(false);
  }
};


  // Step 2: Submit parts using the intervention_id from Step 1
  const handleStep2Submit = async () => {
  setLoading(true);
  setError(null);

  try {
    // 🔴 VALIDATION FIRST
    if (!interventionId) {
      setError("Intervention ID manquant. Impossible de continuer.");
      return;
    }

    if (!parts || parts.length === 0) {
      setError("Ajoutez au moins une pièce avant de continuer.");
      return;
    }

    await api.post("/add_intervention_parts", {
      intervention_id: interventionId,
      parts,
    });

    setSuccess(true);

  } catch (err) {
    console.log("STEP 2 ERROR:", err.response?.data);

    setError(
      err.response?.data?.error ||
      err.response?.data?.message ||
      "Erreur lors de l'ajout des pièces."
    );

  } finally {
    setLoading(false);
  }
};


  if (success) {
    return (
      <div style={styles.wrapper}>
        <div style={styles.successBox}>
          <div style={{ fontSize: 48 }}>✅</div>
          <h2>Intervention créée avec succès!</h2>
          <a href="/incidents" style={styles.backLink}>← Retour aux incidents</a>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.wrapper}>

      <div style={styles.stepper}>
        {STEPS.map((label, i) => (
          <div key={i} style={styles.stepItem}>
            <div style={{
              ...styles.stepCircle,
              backgroundColor: step === i + 1 ? "#4f46e5" : step > i + 1 ? "#22c55e" : "#e5e7eb",
              color: step >= i + 1 ? "#fff" : "#6b7280",
            }}>
              {step > i + 1 ? "✓" : i + 1}
            </div>
            <span style={{ fontSize: 13, color: step === i + 1 ? "#4f46e5" : "#6b7280" }}>{label}</span>
          </div>
        ))}
      </div>

      <div style={styles.card}>

        {/* ── STEP 1 ── */}
        {step === 1 && (
          <>
            <InterventionStep1
              intervention={intervention}
              printer_id={printer_id}
              incident_request_id={incident_request_id}
              onChange={handleInterventionChange}
            />

            {/* Error shown directly under the form, before the nav buttons */}
            {error && (
              <div style={styles.errorBox}>
                <span style={{ fontSize: 18 }}>❌</span>
                <div>
                  <strong>Échec de l'enregistrement</strong>
                  <p style={{ margin: "4px 0 0" }}>{error}</p>
                </div>
              </div>
            )}
          </>
        )}

        {/* ── STEP 2 ── */}
        {step === 2 && (
          <>
            <h2 style={styles.title}>🔩 Pièces Remplacées</h2>

            {/* Linked intervention ID confirmation */}
            <div style={styles.infoBox}>
              <span>✅ Intervention enregistrée — ID: <strong>{interventionId}</strong></span>
            </div>

            <div style={styles.addBox}>
              <div style={styles.grid}>
                <div style={styles.field}>
                  <label style={styles.label}>Nom Pièce *</label>
                  <input name="nom_piece" value={currentPart.nom_piece} onChange={handlePartChange} style={styles.input} placeholder="Ex: Cartouche" />
                </div>
                <div style={styles.field}>
                  <label style={styles.label}>Référence</label>
                  <input name="reference" value={currentPart.reference} onChange={handlePartChange} style={styles.input} />
                </div>
                <div style={styles.field}>
                  <label style={styles.label}>Quantité</label>
                  <input type="number" name="quantite" value={currentPart.quantite} onChange={handlePartChange} style={styles.input} min="1" />
                </div>
                <div style={styles.field}>
                  <label style={styles.label}>État Pièce *</label>
                  <select name="etat_piece" value={currentPart.etat_piece} onChange={handlePartChange} style={styles.input}>
                    <option value="neuve">Neuve</option>
                    <option value="reconditionnee">Reconditionnée</option>
                    <option value="occasion">Occasion</option>
                  </select>
                </div>
                <div style={styles.field}>
                  <label style={styles.label}>Coût Unitaire</label>
                  <input type="number" name="cout_unitaire" value={currentPart.cout_unitaire} onChange={handlePartChange} style={styles.input} min="0" />
                </div>
              </div>
              <div style={styles.field}>
                <label style={styles.label}>Motif Remplacement</label>
                <textarea name="motif_remplacement" value={currentPart.motif_remplacement} onChange={handlePartChange} style={styles.textarea} rows={2} />
              </div>
              <div style={styles.field}>
                <label style={styles.label}>Commentaire</label>
                <textarea name="commentaire" value={currentPart.commentaire} onChange={handlePartChange} style={styles.textarea} rows={2} />
              </div>
              <button onClick={addPart} style={styles.addBtn}>+ Ajouter Pièce</button>
            </div>

            {parts.length > 0 && (
              <div style={styles.listBox}>
                <h4 style={{ marginBottom: 10 }}>Pièces ajoutées ({parts.length})</h4>
                {parts.map((p, i) => (
                  <div key={i} style={styles.listItem}>
                    <div>
                      <strong>{p.nom_piece}</strong> — {p.etat_piece} — Qté: {p.quantite}
                      {p.cout_unitaire && <span> — {p.cout_unitaire} MAD</span>}
                    </div>
                    <button onClick={() => removePart(i)} style={styles.removeBtn}>✕</button>
                  </div>
                ))}
              </div>
            )}

            {error && (
              <div style={styles.errorBox}>
                <span style={{ fontSize: 18 }}>❌</span>
                <div>
                  <strong>Échec de l'ajout des pièces</strong>
                  <p style={{ margin: "4px 0 0" }}>{error}</p>
                </div>
              </div>
            )}
          </>
        )}

        <div style={styles.nav}>
          {/* Back button on Step 2 is disabled — intervention already saved */}
          {step > 1 && (
            <button disabled style={{ ...styles.prevBtn, opacity: 0.4, cursor: "not-allowed" }}>
              ← Précédent
            </button>
          )}

          {/* Step 1: "Suivant" triggers API call */}
          {step === 1 && (
            <button
              onClick={handleStep1Submit}
              disabled={loading}
              style={{ ...styles.nextBtn, opacity: loading ? 0.7 : 1 }}
            >
              {loading ? "⏳ Enregistrement..." : "Suivant →"}
            </button>
          )}

          {step === 2 && (
            <button onClick={handleStep2Submit} disabled={loading} style={{ ...styles.submitBtn, opacity: loading ? 0.7 : 1 }}>
              {loading ? "⏳ Envoi en cours..." : "✅ Soumettre"}
            </button>
          )}
        </div>

      </div>
    </div>
  );
}

const styles = {
  wrapper: { maxWidth: 800, margin: "0 auto", padding: "30px 16px", fontFamily: "Inter, sans-serif" },
  stepper: { display: "flex", justifyContent: "center", gap: 40, marginBottom: 30 },
  stepItem: { display: "flex", flexDirection: "column", alignItems: "center", gap: 6 },
  stepCircle: { width: 36, height: 36, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 14 },
  card: { backgroundColor: "#fff", borderRadius: 16, padding: 32, boxShadow: "0 4px 24px rgba(0,0,0,0.08)" },
  title: { fontSize: 20, fontWeight: 700, marginBottom: 20, color: "#1e1b4b" },
  infoBox: { display: "flex", gap: 24, backgroundColor: "#f0fdf4", border: "1px solid #bbf7d0", borderRadius: 10, padding: "12px 16px", marginBottom: 20, fontSize: 14 },
  grid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 },
  field: { display: "flex", flexDirection: "column", gap: 6, marginBottom: 12 },
  label: { fontSize: 13, fontWeight: 600, color: "#374151" },
  input: { padding: "10px 12px", borderRadius: 8, border: "1px solid #d1d5db", fontSize: 14, outline: "none" },
  textarea: { padding: "10px 12px", borderRadius: 8, border: "1px solid #d1d5db", fontSize: 14, outline: "none", resize: "vertical" },
  addBox: { backgroundColor: "#f9fafb", borderRadius: 12, padding: 20, marginBottom: 20, border: "1px solid #e5e7eb" },
  addBtn: { backgroundColor: "#4f46e5", color: "#fff", border: "none", borderRadius: 8, padding: "10px 20px", cursor: "pointer", fontWeight: 600, fontSize: 14 },
  listBox: { backgroundColor: "#f0fdf4", borderRadius: 12, padding: 16, border: "1px solid #bbf7d0", marginBottom: 16 },
  listItem: { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 0", borderBottom: "1px solid #dcfce7" },
  removeBtn: { backgroundColor: "#fee2e2", color: "#dc2626", border: "none", borderRadius: 6, padding: "4px 10px", cursor: "pointer", fontWeight: 700 },
  nav: { display: "flex", justifyContent: "space-between", marginTop: 30 },
  prevBtn: { backgroundColor: "#f3f4f6", color: "#374151", border: "none", borderRadius: 8, padding: "12px 24px", cursor: "pointer", fontWeight: 600, fontSize: 15 },
  nextBtn: { backgroundColor: "#4f46e5", color: "#fff", border: "none", borderRadius: 8, padding: "12px 24px", cursor: "pointer", fontWeight: 600, fontSize: 15, marginLeft: "auto" },
  submitBtn: { backgroundColor: "#22c55e", color: "#fff", border: "none", borderRadius: 8, padding: "12px 28px", cursor: "pointer", fontWeight: 700, fontSize: 15, marginLeft: "auto" },
  successBox: { textAlign: "center", padding: 60, backgroundColor: "#fff", borderRadius: 16, boxShadow: "0 4px 24px rgba(0,0,0,0.08)" },
  backLink: { display: "inline-block", marginTop: 20, color: "#4f46e5", fontWeight: 600, textDecoration: "none" },
  errorBox: { display: "flex", alignItems: "flex-start", gap: 12, backgroundColor: "#fee2e2", border: "1px solid #fca5a5", borderRadius: 10, padding: "14px 16px", marginTop: 16, color: "#991b1b", fontSize: 14 },
};