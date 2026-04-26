import React, { useEffect, useState } from "react";
import {
  Chart as ChartJS,
  CategoryScale, LinearScale, BarElement,
  PointElement, LineElement, ArcElement,
  Title, Tooltip, Legend, Filler,
} from "chart.js";
import { Bar, Line, Doughnut } from "react-chartjs-2";

ChartJS.register(
  CategoryScale, LinearScale, BarElement,
  PointElement, LineElement, ArcElement,
  Title, Tooltip, Legend, Filler
);

// ─── Helpers ──────────────────────────────────────────────────────────────────
const fmt    = (n) => Number(n).toLocaleString("fr-FR");
const fmtEur = (n) => `${fmt(Math.round(n))} €`;

const MONTHS = ["Jan","Fév","Mar","Avr","Mai","Jun","Jul","Aoû","Sep","Oct","Nov","Déc"];
function labelMonth(str) {
  if (!str) return str;
  const parts = str.split("-");
  if (parts.length === 2) {
    const idx = parseInt(parts[1], 10) - 1;
    return MONTHS[idx] ?? str;
  }
  return str;
}

// ─── Palette ──────────────────────────────────────────────────────────────────
const C = {
  blue:   "#185FA5",
  blueA:  "rgba(24,95,165,0.08)",
  purple: "#534AB7",
  teal:   "#1D9E75",
  tealA:  "rgba(29,158,117,0.07)",
  coral:  "#D85A30",
  amber:  "#BA7517",
  gray:   "#888780",
};
const CONDITION_COLORS = [C.blue, C.teal, C.coral, C.purple, C.amber];

// ─── Chart option factories ───────────────────────────────────────────────────
const lineOpts = (yFmt) => ({
  responsive: true, maintainAspectRatio: false,
  plugins: { legend: { display: false }, tooltip: { callbacks: { label: (ctx) => yFmt(ctx.raw) } } },
  scales: {
    x: { grid: { display: false }, ticks: { font: { size: 11 }, color: "#888" } },
    y: { grid: { color: "rgba(0,0,0,0.05)" }, ticks: { font: { size: 11 }, color: "#888", callback: yFmt } },
  },
});

const barOpts = (yFmt = (v) => v, horizontal = false) => ({
  indexAxis: horizontal ? "y" : "x",
  responsive: true, maintainAspectRatio: false,
  plugins: { legend: { display: false }, tooltip: { callbacks: { label: (ctx) => yFmt(ctx.raw) } } },
  scales: {
    x: { grid: { display: horizontal }, ticks: { font: { size: 11 }, color: "#888" }, beginAtZero: true },
    y: { grid: { display: !horizontal }, ticks: { font: { size: 11 }, color: "#888" } },
  },
});

const donutOpts = {
  responsive: true, maintainAspectRatio: false, cutout: "72%",
  plugins: { legend: { display: false } },
};

// ─── Small reusable components ────────────────────────────────────────────────
function StatCard({ label, value, sub }) {
  return (
    <div style={{ background: "#f4f4f5", borderRadius: 8, padding: "14px 16px" }}>
      <div style={{ fontSize: 11, color: "#71717a", marginBottom: 4 }}>{label}</div>
      <div style={{ fontSize: 20, fontWeight: 500 }}>{value}</div>
      {sub && <div style={{ fontSize: 11, color: "#71717a", marginTop: 2 }}>{sub}</div>}
    </div>
  );
}

function ChartBox({ title, height = 220, children }) {
  return (
    <div style={{ background: "#fff", border: "1px solid #e4e4e7", borderRadius: 12, padding: "16px 20px" }}>
      <div style={{ fontSize: 13, color: "#71717a", marginBottom: 12 }}>{title}</div>
      <div style={{ position: "relative", height }}>{children}</div>
    </div>
  );
}

function InlineBox({ title, children }) {
  return (
    <div style={{ background: "#fff", border: "1px solid #e4e4e7", borderRadius: 12, padding: "16px 20px" }}>
      <div style={{ fontSize: 13, color: "#71717a", marginBottom: 14 }}>{title}</div>
      {children}
    </div>
  );
}

function ColorLegend({ items }) {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "8px 14px", fontSize: 12, color: "#71717a", marginBottom: 10 }}>
      {items.map(({ color, label }) => (
        <span key={label} style={{ display: "flex", alignItems: "center", gap: 5 }}>
          <span style={{ width: 10, height: 10, borderRadius: 2, background: color, flexShrink: 0 }} />
          {label}
        </span>
      ))}
    </div>
  );
}

function ProgressBar({ label, value, max, color }) {
  const pct = max ? Math.round((value / max) * 100) : 0;
  return (
    <div style={{ marginBottom: 12 }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "#71717a", marginBottom: 4 }}>
        <span>{label}</span>
        <span style={{ fontWeight: 500, color: "#111" }}>{pct}% <span style={{ fontWeight: 400, color: "#71717a" }}>({fmt(value)})</span></span>
      </div>
      <div style={{ background: "#f4f4f5", borderRadius: 4, height: 6 }}>
        <div style={{ width: `${pct}%`, background: color, borderRadius: 4, height: 6, transition: "width 0.4s ease" }} />
      </div>
    </div>
  );
}

function DataTable({ columns, rows }) {
  return (
    <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13, tableLayout: "fixed" }}>
      <thead>
        <tr>
          {columns.map((col) => (
            <th key={col.key} style={{
              textAlign: col.align || "left", color: "#71717a", fontWeight: 400,
              padding: "4px 0", borderBottom: "1px solid #e4e4e7", width: col.width,
            }}>{col.label}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row, i) => (
          <tr key={i}>
            {columns.map((col) => (
              <td key={col.key} style={{
                textAlign: col.align || "left", padding: "7px 0",
                borderBottom: "1px solid #e4e4e7",
                overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
                fontWeight: col.bold ? 500 : 400, color: col.color || "inherit",
              }}>{row[col.key]}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function SectionTitle({ children }) {
  return (
    <div style={{
      fontSize: 11, fontWeight: 500, color: "#71717a", textTransform: "uppercase",
      letterSpacing: "0.08em", margin: "28px 0 12px",
      borderLeft: "3px solid #e4e4e7", paddingLeft: 8,
    }}>{children}</div>
  );
}

// ─── Main ─────────────────────────────────────────────────────────────────────
export default function Analytics() {
  const [data, setData]     = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");
    fetch(`${import.meta.env.VITE_API_URL || "http://127.0.0.1:8000"}/api/analytics`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((json) => { setData(json); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  if (loading || !data) {
    return <div style={{ padding: 40, textAlign: "center", color: "#71717a" }}>Chargement…</div>;
  }

  const p  = data.parts;
  const pv = data.providers;

  // ── Chart datasets ────────────────────────────────────────────────────────

  // 1. Monthly cost trend
  const costTrendData = {
    labels: p.monthly_trend.map((m) => labelMonth(m.month)),
    datasets: [{
      data: p.monthly_trend.map((m) => m.total_cost),
      borderColor: C.blue, backgroundColor: C.blueA,
      fill: true, tension: 0.4, pointRadius: 4,
      pointBackgroundColor: C.blue, borderWidth: 2,
    }],
  };

  // 2. Monthly qty trend
  const qtyTrendData = {
    labels: p.monthly_trend.map((m) => labelMonth(m.month)),
    datasets: [{
      data: p.monthly_trend.map((m) => m.total_qty),
      borderColor: C.teal, backgroundColor: C.tealA,
      fill: true, tension: 0.4, pointRadius: 4,
      pointBackgroundColor: C.teal, borderWidth: 2,
    }],
  };

  // 3. Condition donut
  const condLabels = p.by_condition.map((c) =>
    c.etat_piece.charAt(0).toUpperCase() + c.etat_piece.slice(1)
  );
  const condCounts = p.by_condition.map((c) => c.count);
  const condTotal  = condCounts.reduce((a, b) => a + b, 0);
  const conditionData = {
    labels: condLabels,
    datasets: [{
      data: condCounts,
      backgroundColor: CONDITION_COLORS.slice(0, condLabels.length),
      borderWidth: 0, hoverOffset: 8,
    }],
  };

  // 4. Top parts by qty (horizontal bar)
  const topPartsData = {
    labels: p.top_parts.map((t) => t.nom_piece),
    datasets: [{
      data: p.top_parts.map((t) => t.total_qty),
      backgroundColor: C.teal,
      borderRadius: 4, borderSkipped: false,
    }],
  };

  // 5. Most expensive — table rows
  const expensiveRows = p.most_expensive.map((r) => ({
    nom:   r.nom_piece,
    total: fmtEur(r.total_cost),
  }));

  // 6. Provider monthly registration
  const providerBarData = {
    labels: pv.registration_trend.map((t) => labelMonth(t.month)),
    datasets: [{
      data: pv.registration_trend.map((t) => t.count),
      backgroundColor: C.purple,
      borderRadius: 5, borderSkipped: false,
    }],
  };

  // 7. Top companies (horizontal bar)
  const topCompaniesData = {
    labels: pv.top_companies.map((c) => c.nom_societe),
    datasets: [{
      data: pv.top_companies.map((c) => c.count),
      backgroundColor: C.amber,
      borderRadius: 4, borderSkipped: false,
    }],
  };

  // 8. Completeness fields
  const completenessFields = [
    { label: "Email",           value: pv.with_email,   color: C.blue   },
    { label: "Téléphone",       value: pv.with_phone,   color: C.teal   },
    { label: "Adresse",         value: pv.with_address, color: C.purple },
    { label: "Bon de commande", value: pv.with_bon,     color: C.amber  },
  ];

  const topCompaniesHeight = Math.max(220, pv.top_companies.length * 38 + 60);

  return (
    <div style={{ padding: 24, fontFamily: "system-ui, sans-serif", color: "#111", maxWidth: 1100, margin: "0 auto" }}>

      {/* ── KPI Cards ── */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: 10, marginBottom: 24 }}>
        <StatCard label="Coût total"                value={fmtEur(p.total_cost)} />
        <StatCard label="Coût unitaire moyen"       value={fmtEur(p.avg_unit_cost)} />
        <StatCard label="Volume pièces"             value={fmt(p.total_qty)} />
        <StatCard label="Pièces / intervention"     value={p.avg_parts_per_intervention} sub="moyenne" />
        <StatCard label="Fournisseurs"              value={pv.total} />
        <StatCard label="Complétude fournisseurs"   value={`${pv.avg_completeness}%`} />
      </div>

      {/* ══ SECTION PIÈCES ══ */}
      <SectionTitle>Pièces &amp; Coûts</SectionTitle>

      {/* Cost + Qty trends side by side */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
        <ChartBox title="Dépenses mensuelles (€)" height={220}>
          <Line data={costTrendData} options={lineOpts((v) => (v / 1000).toFixed(0) + "k €")} />
        </ChartBox>
        <ChartBox title="Quantités mensuelles" height={220}>
          <Line data={qtyTrendData} options={lineOpts((v) => fmt(v))} />
        </ChartBox>
      </div>

      {/* Top parts bar + Condition donut */}
      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 16, marginBottom: 16 }}>
        <ChartBox title="Top 10 pièces — quantité utilisée" height={300}>
          <Bar data={topPartsData} options={barOpts((v) => fmt(v) + " unités", true)} />
        </ChartBox>

        <InlineBox title="État du stock">
          <ColorLegend items={condLabels.map((l, i) => ({
            color: CONDITION_COLORS[i] || C.gray,
            label: `${l} — ${condTotal ? Math.round((condCounts[i] / condTotal) * 100) : 0}%`,
          }))} />
          <div style={{ position: "relative", height: 220 }}>
            <Doughnut data={conditionData} options={donutOpts} />
          </div>
        </InlineBox>
      </div>

      {/* Most expensive parts table */}
      <InlineBox title="Top 10 pièces les plus chères">
        <DataTable
          columns={[
            { key: "nom",   label: "Désignation" },
            { key: "total", label: "Coût total", align: "right", width: 120, bold: true, color: C.blue },
          ]}
          rows={expensiveRows}
        />
      </InlineBox>

      {/* ══ SECTION FOURNISSEURS ══ */}
      <SectionTitle>Fournisseurs</SectionTitle>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
        {/* Monthly registrations */}
        <ChartBox title="Nouveaux fournisseurs par mois" height={220}>
          <Bar data={providerBarData} options={barOpts((v) => v)} />
        </ChartBox>

        {/* Completeness progress bars */}
        <InlineBox title={`Complétude des fiches — moyenne ${pv.avg_completeness}%`}>
          {completenessFields.map((f) => (
            <ProgressBar key={f.label} label={f.label} value={f.value} max={pv.total} color={f.color} />
          ))}
          <div style={{ fontSize: 11, color: "#71717a", marginTop: 8 }}>
            Basé sur {fmt(pv.total)} fournisseurs
          </div>
        </InlineBox>
      </div>

      {/* Top companies horizontal bar */}
      <ChartBox title="Top sociétés fournisseurs (nombre d'entrées)" height={topCompaniesHeight}>
        <Bar data={topCompaniesData} options={barOpts((v) => v, true)} />
      </ChartBox>

    </div>
  );
}
