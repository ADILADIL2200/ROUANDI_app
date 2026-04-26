import { useEffect, useState } from "react";
import axios from "axios";

const api = axios.create({
  baseURL: "http://127.0.0.1:8000/api",
  headers: { Accept: "application/json" },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

const styles = {
  title: { fontSize: 20, fontWeight: 700, marginBottom: 20, color: "#1e1b4b" },
  infoBox: {
    display: "flex",
    gap: 24,
    backgroundColor: "#f0f9ff",
    border: "1px solid #bae6fd",
    borderRadius: 10,
    padding: "12px 16px",
    marginBottom: 20,
    fontSize: 14,
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: 16,
    marginBottom: 16,
  },
  field: {
    display: "flex",
    flexDirection: "column",
    gap: 6,
    marginBottom: 12,
  },
  label: { fontSize: 13, fontWeight: 600, color: "#374151" },
  input: {
    padding: "10px 12px",
    borderRadius: 8,
    border: "1px solid #d1d5db",
    fontSize: 14,
    outline: "none",
  },
  textarea: {
    padding: "10px 12px",
    borderRadius: 8,
    border: "1px solid #d1d5db",
    fontSize: 14,
    outline: "none",
    resize: "vertical",
  },
};

export default function InterventionStep1({
  intervention,
  printer_id,
  incident_request_id,
  onChange,
}) {
  const [techniciens, setTechniciens] = useState([]);
  const [loadingTech, setLoadingTech] = useState(false);

  const [providers, setProviders] = useState([]);
  const [externalTechniciens, setExternalTechniciens] = useState([]);
  const [loadingProviders, setLoadingProviders] = useState(false);

  // 🔹 INTERNE
  useEffect(() => {
    if (intervention.type_intervenant !== "interne") return;

    setLoadingTech(true);
    api
      .get("/fetch_techniciens")
      .then((res) => setTechniciens(res.data.techniciens || []))
      .catch((err) => console.error(err))
      .finally(() => setLoadingTech(false));
  }, [intervention.type_intervenant]);

  // 🔹 EXTERNE
  useEffect(() => {
    if (intervention.type_intervenant !== "externe") return;

    setLoadingProviders(true);
    api
      .get("/fetchExternalProviders")
      .then((res) => setProviders(res.data.external_providers || []))
      .catch((err) => console.error(err))
      .finally(() => setLoadingProviders(false));
  }, [intervention.type_intervenant]);

  // 🔥 HANDLE CHANGE
  const handleChange = (e) => {
    onChange(e);

    if (e.target.name === "nom_societe") {
      const filtered = providers
        .filter((p) => p.nom_societe === e.target.value)
        .map((p) => ({
          id: p.id,
          name: p.nom_intervenant,
        }));

      setExternalTechniciens(filtered);

      onChange({
        target: {
          name: "external_technicien_id",
          value: "",
        },
      });
    }
  };

  return (
    <>
      <h2 style={styles.title}>🔧 Détails de l'Intervention</h2>

      <div style={styles.infoBox}>
        <span>🖨️ Printer ID: <strong>{printer_id}</strong></span>
        <span>📋 Incident ID: <strong>{incident_request_id}</strong></span>
      </div>

      <div style={styles.grid}>
        {/* TYPE */}
        <div style={styles.field}>
          <label style={styles.label}>Type Intervenant *</label>
          <select
            name="type_intervenant"
            value={intervention.type_intervenant}
            onChange={onChange}
            style={styles.input}
          >
            <option value="interne">Interne</option>
            <option value="externe">Externe</option>
          </select>
        </div>

        {/* INTERNE */}
        {intervention.type_intervenant === "interne" && (
          <div style={styles.field}>
            <label style={styles.label}>Technicien *</label>
            <select
              name="technicien_id"
              value={intervention.technicien_id}
              onChange={onChange}
              style={styles.input}
              disabled={loadingTech}
            >
              <option value="">
                {loadingTech ? "Chargement..." : "-- Sélectionner --"}
              </option>
              {techniciens.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* EXTERNE */}
        {intervention.type_intervenant === "externe" && (
          <>
            {/* Société */}
            <div style={styles.field}>
              <label style={styles.label}>Société *</label>
              <select
                name="nom_societe"
                value={intervention.nom_societe || ""}
                onChange={handleChange}
                style={styles.input}
                disabled={loadingProviders}
              >
                <option value="">
                  {loadingProviders ? "Chargement..." : "-- Sélectionner --"}
                </option>
                {providers.map((p) => (
                  <option key={p.id} value={p.nom_societe}>
                    {p.nom_societe}
                  </option>
                ))}
              </select>
            </div>

            {/* Technicien externe */}
            <div style={styles.field}>
              <label style={styles.label}>Technicien (Externe) *</label>
              <select
                name="external_technicien_id"
                value={intervention.external_technicien_id || ""}
                onChange={onChange}
                style={styles.input}
                disabled={!externalTechniciens.length}
              >
                <option value="">-- Sélectionner --</option>
                {externalTechniciens.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>
          </>
        )}

        {/* REST OF YOUR FIELDS (UNCHANGED) */}
        <div style={styles.field}>
          <label style={styles.label}>Type Intervention *</label>
          <select name="type_intervention" value={intervention.type_intervention} onChange={onChange} style={styles.input}>
            <option value="corrective">Corrective</option>
            <option value="preventive">Préventive</option>
            <option value="depannage">Dépannage</option>
            <option value="remplacement_consommable">Remplacement Consommable</option>
            <option value="controle_technique">Contrôle Technique</option>
          </select>
        </div>

        <div style={styles.field}>
          <label style={styles.label}>Date Intervention *</label>
          <input type="date" name="date_intervention" value={intervention.date_intervention} onChange={onChange} style={styles.input} />
        </div>

        <div style={styles.field}>
          <label style={styles.label}>État Avant</label>
          <select name="etat_avant" value={intervention.etat_avant} onChange={onChange} style={styles.input}>
            <option value="">-- Sélectionner --</option>
            <option value="operationnelle">Opérationnelle</option>
            <option value="en_panne">En Panne</option>
            <option value="degradee">Dégradée</option>
          </select>
        </div>

        <div style={styles.field}>
          <label style={styles.label}>État Après</label>
          <select name="etat_apres" value={intervention.etat_apres} onChange={onChange} style={styles.input}>
            <option value="">-- Sélectionner --</option>
            <option value="operationnelle">Opérationnelle</option>
            <option value="en_panne">En Panne</option>
            <option value="degradee">Dégradée</option>
          </select>
        </div>

        <div style={styles.field}>
          <label style={styles.label}>Statut</label>
          <select name="statut" value={intervention.statut} onChange={onChange} style={styles.input}>
            <option value="en_cours">En Cours</option>
            <option value="cloturee">Clôturée</option>
          </select>
        </div>

        <div style={styles.field}>
          <label style={styles.label}>Durée (minutes)</label>
          <input type="number" name="duree_minutes" value={intervention.duree_minutes} onChange={onChange} style={styles.input} min="0" />
        </div>

        <div style={styles.field}>
          <label style={styles.label}>Compteur Imprimante</label>
          <input type="number" name="compteur_imprimante" value={intervention.compteur_imprimante} onChange={onChange} style={styles.input} min="0" />
        </div>

        <div style={styles.field}>
          <label style={styles.label}>Coût (MAD)</label>
          <input type="number" name="cout" value={intervention.cout} onChange={onChange} style={styles.input} min="0" />
        </div>
      </div>

      {/* TEXTAREAS */}
      <div style={styles.field}>
        <label style={styles.label}>Description Problème</label>
        <textarea name="description_probleme" value={intervention.description_probleme} onChange={onChange} style={styles.textarea} rows={3} />
      </div>

      <div style={styles.field}>
        <label style={styles.label}>Diagnostic</label>
        <textarea name="diagnostic" value={intervention.diagnostic} onChange={onChange} style={styles.textarea} rows={3} />
      </div>

      <div style={styles.field}>
        <label style={styles.label}>Actions Effectuées</label>
        <textarea name="actions_effectuees" value={intervention.actions_effectuees} onChange={onChange} style={styles.textarea} rows={3} />
      </div>

      <div style={styles.field}>
        <label style={styles.label}>Résultat</label>
        <textarea name="resultat" value={intervention.resultat} onChange={onChange} style={styles.textarea} rows={2} />
      </div>

      <div style={styles.field}>
        <label style={styles.label}>Observations</label>
        <textarea name="observations" value={intervention.observations} onChange={onChange} style={styles.textarea} rows={2} />
      </div>
    </>
  );
}