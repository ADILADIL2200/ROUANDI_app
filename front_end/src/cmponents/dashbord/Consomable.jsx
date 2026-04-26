import { useState, useEffect, useRef } from "react";
import { Chart, registerables } from "chart.js";
Chart.register(...registerables);

const TOKEN = localStorage.getItem("token");

const API_URL = "http://127.0.0.1:8000/api/consumables/statistics";
const fetcherStats = async () => {
  const res = await fetch(API_URL, {
    headers: {
      Authorization: `Bearer ${TOKEN}`,
      "Content-Type": "application/json",
      Accept: "application/json",
    },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
};

const COULEURS = {
  bg: "#ffffff",
  surface: "#f8f9fb",
  card: "#ffffff",
  border: "#e2e8f0",
  accent: "#1e40af",
  green: "#15803d",
  orange: "#c2410c",
  red: "#b91c1c",
  yellow: "#a16207",
  muted: "#94a3b8",
  text: "#0f172a",
  textDim: "#475569",
};

const Icone = ({ name, size = 16, color }) => {
  const icones = {
    box: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color || "currentColor"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/>
        <polyline points="3.27 6.96 12 12.01 20.73 6.96"/>
        <line x1="12" y1="22.08" x2="12" y2="12"/>
      </svg>
    ),
    check: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color || "currentColor"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
        <polyline points="22 4 12 14.01 9 11.01"/>
      </svg>
    ),
    refresh: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color || "currentColor"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="23 4 23 10 17 10"/>
        <polyline points="1 20 1 14 7 14"/>
        <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>
      </svg>
    ),
    clock: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color || "currentColor"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10"/>
        <polyline points="12 6 12 12 16 14"/>
      </svg>
    ),
    file: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color || "currentColor"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
        <polyline points="14 2 14 8 20 8"/>
        <line x1="16" y1="13" x2="8" y2="13"/>
        <line x1="16" y1="17" x2="8" y2="17"/>
        <polyline points="10 9 9 9 8 9"/>
      </svg>
    ),
    calendar: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color || "currentColor"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
        <line x1="16" y1="2" x2="16" y2="6"/>
        <line x1="8" y1="2" x2="8" y2="6"/>
        <line x1="3" y1="10" x2="21" y2="10"/>
      </svg>
    ),
    alert: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color || "currentColor"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
        <line x1="12" y1="9" x2="12" y2="13"/>
        <line x1="12" y1="17" x2="12.01" y2="17"/>
      </svg>
    ),
    bell: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color || "currentColor"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
        <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
      </svg>
    ),
    skull: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color || "currentColor"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="9" cy="12" r="1"/>
        <circle cx="15" cy="12" r="1"/>
        <path d="M8 20v2h8v-2"/>
        <path d="m12.5 17-.5-1-.5 1h1z"/>
        <path d="M16 20a2 2 0 0 0 1.956-1.598A4 4 0 0 0 20 15v-2a8 8 0 1 0-16 0v2a4 4 0 0 0 2.044 3.402A2 2 0 0 0 8 20z"/>
      </svg>
    ),
    cpu: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color || "currentColor"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="9" y="9" width="6" height="6"/>
        <rect x="2" y="2" width="20" height="20" rx="2" ry="2"/>
        <line x1="9" y1="2" x2="9" y2="4"/>
        <line x1="15" y1="2" x2="15" y2="4"/>
        <line x1="9" y1="20" x2="9" y2="22"/>
        <line x1="15" y1="20" x2="15" y2="22"/>
        <line x1="20" y1="9" x2="22" y2="9"/>
        <line x1="20" y1="15" x2="22" y2="15"/>
        <line x1="2" y1="9" x2="4" y2="9"/>
        <line x1="2" y1="15" x2="4" y2="15"/>
      </svg>
    ),
    printer: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color || "currentColor"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="6 9 6 2 18 2 18 9"/>
        <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/>
        <rect x="6" y="14" width="12" height="8"/>
      </svg>
    ),
    trophy: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color || "currentColor"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="8 21 12 17 16 21"/>
        <line x1="12" y1="17" x2="12" y2="11"/>
        <path d="M7 4h10l-1 7H8z"/>
        <path d="M7 4c0 0-4 0-4 4s4 4 4 4"/>
        <path d="M17 4c0 0 4 0 4 4s-4 4-4 4"/>
      </svg>
    ),
  };
  return icones[name] || null;
};

function CarteStatistique({ label, value, color, iconName, sub }) {
  return (
    <div
      style={{
        background: COULEURS.card,
        border: `1px solid ${COULEURS.border}`,
        borderRadius: 12,
        padding: "20px 22px",
        display: "flex",
        flexDirection: "column",
        gap: 8,
        position: "relative",
        overflow: "hidden",
        flex: "1 1 160px",
        minWidth: 140,
        boxShadow: "0 1px 4px rgba(0,0,0,0.06)",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <div
          style={{
            width: 32,
            height: 32,
            borderRadius: 8,
            background: color + "15",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Icone name={iconName} size={16} color={color} />
        </div>
      </div>
      <span
        style={{
          fontSize: 26,
          fontWeight: 700,
          color: COULEURS.text,
          letterSpacing: -1,
          fontFamily: "'Space Mono', monospace",
        }}
      >
        {value ?? "—"}
      </span>
      <span
        style={{
          fontSize: 12,
          color: COULEURS.textDim,
          fontWeight: 600,
          textTransform: "uppercase",
          letterSpacing: 0.8,
        }}
      >
        {label}
      </span>
      {sub && (
        <span style={{ fontSize: 11, color: COULEURS.muted }}>{sub}</span>
      )}
    </div>
  );
}

function TitreSection({ children, iconName }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 8,
        margin: "32px 0 14px",
      }}
    >
      {iconName && <Icone name={iconName} size={14} color={COULEURS.accent} />}
      <h2
        style={{
          fontSize: 11,
          fontWeight: 700,
          textTransform: "uppercase",
          letterSpacing: 2,
          color: COULEURS.accent,
          margin: 0,
          fontFamily: "'Space Mono', monospace",
        }}
      >
        {children}
      </h2>
    </div>
  );
}

function GraphiqueDonut({ data }) {
  const ref = useRef(null);
  const chartRef = useRef(null);

  useEffect(() => {
    if (!ref.current || !data) return;
    chartRef.current?.destroy();
    chartRef.current = new Chart(ref.current, {
      type: "doughnut",
      data: {
        labels: ["Installé", "Remplacé", "En cours"],
        datasets: [
          {
            data: [data.installed, data.replaced, data.in_progress],
            backgroundColor: [COULEURS.green, COULEURS.accent, COULEURS.orange],
            borderColor: "#ffffff",
            borderWidth: 4,
            hoverOffset: 8,
          },
        ],
      },
      options: {
        cutout: "72%",
        plugins: {
          legend: {
            position: "bottom",
            labels: {
              color: COULEURS.textDim,
              font: { size: 12, family: "'Space Mono', monospace" },
              padding: 18,
              boxWidth: 12,
              borderRadius: 4,
            },
          },
          tooltip: {
            backgroundColor: "#ffffff",
            borderColor: COULEURS.border,
            borderWidth: 1,
            titleColor: COULEURS.text,
            bodyColor: COULEURS.textDim,
          },
        },
      },
    });
    return () => chartRef.current?.destroy();
  }, [data]);

  return (
    <div
      style={{
        background: COULEURS.card,
        border: `1px solid ${COULEURS.border}`,
        borderRadius: 12,
        padding: 24,
        flex: "1 1 260px",
        minWidth: 240,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        boxShadow: "0 1px 4px rgba(0,0,0,0.06)",
      }}
    >
      <span
        style={{
          fontSize: 11,
          fontWeight: 700,
          letterSpacing: 2,
          color: COULEURS.textDim,
          textTransform: "uppercase",
          marginBottom: 16,
        }}
      >
        Répartition par statut
      </span>
      <canvas ref={ref} style={{ maxHeight: 240 }} />
    </div>
  );
}

function GraphiqueBarresMensuelles({ data }) {
  const ref = useRef(null);
  const chartRef = useRef(null);
  const MOIS = ["Jan", "Fév", "Mar", "Avr", "Mai", "Jun", "Jul", "Aoû", "Sep", "Oct", "Nov", "Déc"];

  useEffect(() => {
    if (!ref.current || !data) return;
    chartRef.current?.destroy();
    const labels = data.map((d) => MOIS[d.month - 1]);
    const totaux = data.map((d) => d.total);

    chartRef.current = new Chart(ref.current, {
      type: "bar",
      data: {
        labels,
        datasets: [
          {
            label: "Remplacements",
            data: totaux,
            backgroundColor: COULEURS.accent + "22",
            borderColor: COULEURS.accent,
            borderWidth: 2,
            borderRadius: 8,
            hoverBackgroundColor: COULEURS.accent + "44",
          },
        ],
      },
      options: {
        responsive: true,
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: "#ffffff",
            borderColor: COULEURS.border,
            borderWidth: 1,
            titleColor: COULEURS.text,
            bodyColor: COULEURS.textDim,
          },
        },
        scales: {
          x: {
            ticks: { color: COULEURS.textDim, font: { size: 11 } },
            grid: { color: COULEURS.border },
          },
          y: {
            ticks: { color: COULEURS.textDim, font: { size: 11 } },
            grid: { color: COULEURS.border },
            beginAtZero: true,
          },
        },
      },
    });
    return () => chartRef.current?.destroy();
  }, [data]);

  return (
    <div
      style={{
        background: COULEURS.card,
        border: `1px solid ${COULEURS.border}`,
        borderRadius: 12,
        padding: 24,
        flex: "2 1 360px",
        minWidth: 280,
        boxShadow: "0 1px 4px rgba(0,0,0,0.06)",
      }}
    >
      <span
        style={{
          fontSize: 11,
          fontWeight: 700,
          letterSpacing: 2,
          color: COULEURS.textDim,
          textTransform: "uppercase",
        }}
      >
        Remplacements mensuels
      </span>
      <canvas ref={ref} style={{ marginTop: 16 }} />
    </div>
  );
}

function GraphiqueTopImprimantes({ data }) {
  const ref = useRef(null);
  const chartRef = useRef(null);

  useEffect(() => {
    if (!ref.current || !data) return;
    chartRef.current?.destroy();

    chartRef.current = new Chart(ref.current, {
      type: "bar",
      data: {
        labels: data.map((p) => p.name || `Imprimante #${p.id}`),
        datasets: [
          {
            label: "Consommables utilisés",
            data: data.map((p) => p.consumables_count),
            backgroundColor: [
              COULEURS.green + "33",
              COULEURS.accent + "33",
              COULEURS.orange + "33",
              COULEURS.yellow + "33",
              COULEURS.red + "33",
            ],
            borderColor: [
              COULEURS.green,
              COULEURS.accent,
              COULEURS.orange,
              COULEURS.yellow,
              COULEURS.red,
            ],
            borderWidth: 2,
            borderRadius: 8,
          },
        ],
      },
      options: {
        indexAxis: "y",
        responsive: true,
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: "#ffffff",
            borderColor: COULEURS.border,
            borderWidth: 1,
            titleColor: COULEURS.text,
            bodyColor: COULEURS.textDim,
          },
        },
        scales: {
          x: {
            ticks: { color: COULEURS.textDim, font: { size: 11 } },
            grid: { color: COULEURS.border },
            beginAtZero: true,
          },
          y: {
            ticks: { color: COULEURS.text, font: { size: 12, weight: "600" } },
            grid: { display: false },
          },
        },
      },
    });
    return () => chartRef.current?.destroy();
  }, [data]);

  return (
    <div
      style={{
        background: COULEURS.card,
        border: `1px solid ${COULEURS.border}`,
        borderRadius: 12,
        padding: 24,
        flex: "1 1 300px",
        minWidth: 260,
        boxShadow: "0 1px 4px rgba(0,0,0,0.06)",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
        <Icone name="trophy" size={14} color={COULEURS.textDim} />
        <span
          style={{
            fontSize: 11,
            fontWeight: 700,
            letterSpacing: 2,
            color: COULEURS.textDim,
            textTransform: "uppercase",
          }}
        >
          Top 5 Imprimantes
        </span>
      </div>
      <canvas ref={ref} />
    </div>
  );
}

function TableauPredictions({ data }) {
  const valides = (data || []).filter(Boolean).slice(0, 8);
  return (
    <div
      style={{
        background: COULEURS.card,
        border: `1px solid ${COULEURS.border}`,
        borderRadius: 12,
        padding: 24,
        overflowX: "auto",
        boxShadow: "0 1px 4px rgba(0,0,0,0.06)",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
        <Icone name="cpu" size={14} color={COULEURS.textDim} />
        <span
          style={{
            fontSize: 11,
            fontWeight: 700,
            letterSpacing: 2,
            color: COULEURS.textDim,
            textTransform: "uppercase",
          }}
        >
          Prédictions IA de remplacement
        </span>
      </div>
      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
        <thead>
          <tr style={{ borderBottom: `1px solid ${COULEURS.border}` }}>
            {["ID", "Type", "Imprimante", "Date prévue"].map((h) => (
              <th
                key={h}
                style={{
                  textAlign: "left",
                  padding: "8px 12px",
                  color: COULEURS.textDim,
                  fontSize: 11,
                  fontWeight: 700,
                  letterSpacing: 1,
                  textTransform: "uppercase",
                }}
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {valides.map((p, i) => (
            <tr
              key={p.consumable_id}
              style={{
                background: i % 2 === 0 ? "transparent" : COULEURS.surface,
                borderBottom: `1px solid ${COULEURS.border}`,
              }}
            >
              <td
                style={{
                  padding: "10px 12px",
                  color: COULEURS.textDim,
                  fontFamily: "'Space Mono', monospace",
                  fontSize: 12,
                }}
              >
                #{p.consumable_id}
              </td>
              <td style={{ padding: "10px 12px" }}>
                <span
                  style={{
                    background: COULEURS.accent + "15",
                    color: COULEURS.accent,
                    padding: "3px 8px",
                    borderRadius: 6,
                    fontSize: 11,
                    fontWeight: 700,
                    border: `1px solid ${COULEURS.accent}30`,
                  }}
                >
                  {p.type}
                </span>
              </td>
              <td style={{ padding: "10px 12px", color: COULEURS.textDim, fontSize: 13 }}>
                {p.printer_id}
              </td>
              <td
                style={{
                  padding: "10px 12px",
                  color: COULEURS.green,
                  fontFamily: "'Space Mono', monospace",
                  fontSize: 12,
                  fontWeight: 700,
                }}
              >
                {p.predicted_replacement_date}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function BadgeAlerte({ count, color, label, iconName }) {
  return (
    <div
      style={{
        background: color + "0d",
        border: `1px solid ${color}30`,
        borderRadius: 12,
        padding: "16px 20px",
        display: "flex",
        alignItems: "center",
        gap: 14,
        flex: "1 1 180px",
        minWidth: 160,
      }}
    >
      <div
        style={{
          width: 40,
          height: 40,
          borderRadius: 10,
          background: color + "15",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
        }}
      >
        <Icone name={iconName} size={18} color={color} />
      </div>
      <div>
        <div
          style={{
            fontSize: 24,
            fontWeight: 700,
            color: COULEURS.text,
            fontFamily: "'Space Mono', monospace",
            lineHeight: 1,
          }}
        >
          {count}
        </div>
        <div
          style={{
            fontSize: 11,
            color: COULEURS.textDim,
            fontWeight: 600,
            textTransform: "uppercase",
            letterSpacing: 0.8,
            marginTop: 4,
          }}
        >
          {label}
        </div>
      </div>
    </div>
  );
}

export default function TableauDeBordConsommables() {
  const [stats, setStats] = useState(null);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState(null);

  useEffect(() => {
    fetcherStats()
      .then((d) => { setStats(d); setChargement(false); })
      .catch((e) => { setErreur(e.message); setChargement(false); });
  }, []);

  useEffect(() => {
    const link = document.createElement("link");
    link.href =
      "https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=Inter:wght@400;500;600;700&display=swap";
    link.rel = "stylesheet";
    document.head.appendChild(link);
  }, []);

  const gs = stats?.global_statistics;

  return (
    <div
      style={{
        minHeight: "100vh",
        background: COULEURS.surface,
        color: COULEURS.text,
        fontFamily: "'Inter', sans-serif",
        padding: "32px 28px",
      }}
    >
      {/* En-tête */}
      <div
        style={{
          background: COULEURS.card,
          border: `1px solid ${COULEURS.border}`,
          borderRadius: 16,
          padding: "20px 24px",
          marginBottom: 28,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          boxShadow: "0 1px 4px rgba(0,0,0,0.06)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div
            style={{
              width: 42,
              height: 42,
              borderRadius: 10,
              background: COULEURS.accent,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Icone name="printer" size={20} color="#ffffff" />
          </div>
          <div>
            <h1 style={{ margin: 0, fontSize: 20, fontWeight: 700, color: COULEURS.text }}>
              Tableau de bord — Consommables
            </h1>
            <p style={{ margin: 0, fontSize: 13, color: COULEURS.textDim }}>
              Analytiques en temps réel des consommables d'imprimantes
            </p>
          </div>
        </div>
        <div
          style={{
            fontSize: 11,
            fontWeight: 600,
            color: COULEURS.green,
            background: COULEURS.green + "15",
            border: `1px solid ${COULEURS.green}30`,
            padding: "4px 12px",
            borderRadius: 20,
            letterSpacing: 0.5,
          }}
        >
          EN DIRECT
        </div>
      </div>

      {/* Chargement */}
      {chargement && (
        <div
          style={{
            textAlign: "center",
            padding: 80,
            color: COULEURS.muted,
            background: COULEURS.card,
            borderRadius: 12,
            border: `1px solid ${COULEURS.border}`,
          }}
        >
          <Icone name="refresh" size={32} color={COULEURS.muted} />
          <div
            style={{
              fontFamily: "'Space Mono', monospace",
              fontSize: 13,
              marginTop: 12,
            }}
          >
            Récupération des données...
          </div>
        </div>
      )}

      {/* Erreur */}
      {erreur && (
        <div
          style={{
            background: COULEURS.red + "08",
            border: `1px solid ${COULEURS.red}30`,
            borderRadius: 12,
            padding: 20,
            color: COULEURS.red,
            fontFamily: "'Space Mono', monospace",
            fontSize: 13,
            display: "flex",
            alignItems: "center",
            gap: 10,
          }}
        >
          <Icone name="alert" size={16} color={COULEURS.red} />
          {erreur} — Vérifiez votre token ou l'endpoint API.
        </div>
      )}

      {stats && (
        <>
          <TitreSection iconName="box">Vue d'ensemble globale</TitreSection>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
            <CarteStatistique iconName="box"      label="Total consommables"   value={gs.total_consumables}                          color={COULEURS.accent}   />
            <CarteStatistique iconName="check"    label="Installés"            value={gs.installed}                                  color={COULEURS.green}    />
            <CarteStatistique iconName="refresh"  label="Remplacés"            value={gs.replaced}                                   color={COULEURS.orange}   />
            <CarteStatistique iconName="clock"    label="En cours"             value={gs.in_progress}                                color={COULEURS.yellow}   />
            <CarteStatistique iconName="file"     label="Pages totales"        value={gs.total_pages_printed?.toLocaleString()}       color={COULEURS.accent}   sub="pages imprimées"  />
            <CarteStatistique iconName="calendar" label="Durée moyenne"        value={`${gs.average_duration_days}j`}                color={COULEURS.textDim}  sub="jours d'utilisation moy." />
          </div>

          <TitreSection iconName="alert">Alertes</TitreSection>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
            <BadgeAlerte iconName="alert" label="Utilisation anormale"    count={stats.abnormal_consumables?.length ?? 0} color={COULEURS.red}    />
            <BadgeAlerte iconName="bell"  label="Proche du remplacement"  count={stats.near_replacement?.length ?? 0}     color={COULEURS.orange} />
            <BadgeAlerte iconName="skull" label="Expirés (>180j)"         count={stats.expired_consumables?.length ?? 0}  color={COULEURS.yellow} />
          </div>

          <TitreSection iconName="file">Graphiques</TitreSection>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 16 }}>
            <GraphiqueDonut data={gs} />
            <GraphiqueBarresMensuelles data={stats.monthly_replacements} />
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", gap: 16, marginTop: 16 }}>
            <GraphiqueTopImprimantes data={stats.top_printers} />
          </div>

          <TitreSection iconName="cpu">Prédictions IA</TitreSection>
          <TableauPredictions data={stats.replacement_predictions} />

          <div
            style={{
              marginTop: 40,
              textAlign: "center",
              color: COULEURS.muted,
              fontSize: 11,
              fontFamily: "'Space Mono', monospace",
              letterSpacing: 1,
            }}
          >
            ANALYTIQUES CONSOMMABLES — DONNÉES EN DIRECT VIA /api/consumables/statistics
          </div>
        </>
      )}
    </div>
  );
}
