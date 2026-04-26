import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  Chart as ChartJS,
  ArcElement, BarElement,
  CategoryScale, LinearScale, Filler,
  Tooltip, Legend,
} from "chart.js";
import { Doughnut, Bar } from "react-chartjs-2";
import {
  FaUsers, FaTools, FaPrint, FaExclamationTriangle,
  FaHourglassHalf, FaCogs, FaCheckCircle, FaTag, FaLock,
  FaMoneyBillWave
} from "react-icons/fa";
import "./Overview.css";

ChartJS.register(
  ArcElement, BarElement,
  CategoryScale, LinearScale, Filler,
  Tooltip, Legend
);

const api = axios.create({
  baseURL: "http://127.0.0.1:8000/api",
  headers: { Accept: "application/json" },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

const STATUS_CONFIG = {
  pending:     { label: "En attente", color: "#f59e0b", icon: <FaHourglassHalf /> },
  assigned:    { label: "Affectée",   color: "#8b5cf6", icon: <FaTag /> },
  in_progress: { label: "En cours",   color: "#3b82f6", icon: <FaCogs /> },
  resolved:    { label: "Résolue",    color: "#10b981", icon: <FaCheckCircle /> },
  closed:      { label: "Clôturée",   color: "#6b7280", icon: <FaLock /> },
};

const Overview = () => {
  const [stats, setStats] = useState({
    users: 0,
    technicians: 0,
    printers: 0,
    interventions: { total: 0 },
    incidents: {
      total: 0,
      pending: 0,
      assigned: 0,
      in_progress: 0,
      resolved: 0,
      closed: 0,
    },
    interventionDetails: {
      type_intervention: [],
      type_intervenant: [],
      total_cost: 0,
    },
    printersByVille: [],
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAllData = async () => {
      try {
        const [statsRes, interventionRes, printerByVilleRes] = await Promise.all([
          api.get("/dashboardStats"),
          api.get("/interventionStats"),
          api.get("/getPrinterCountByVille"),
        ]);

        setStats({
          ...statsRes.data,
          interventionDetails: interventionRes.data,
          printersByVille: printerByVilleRes.data,
        });
      } catch (err) {
        console.error("Error fetching dashboard data:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchAllData();
  }, []);

  if (loading) return <div className="loader">Chargement des statistiques...</div>;

  const inc = stats.incidents;

  const stackedData = {
    labels: ["Incidents"],
    datasets: [
      { label: "En attente",  data: [inc.pending],     backgroundColor: "#f59e0b" },
      { label: "Affectée",    data: [inc.assigned],    backgroundColor: "#8b5cf6" },
      { label: "En cours",    data: [inc.in_progress], backgroundColor: "#3b82f6" },
      { label: "Résolue",     data: [inc.resolved],    backgroundColor: "#10b981" },
      { label: "Clôturée",    data: [inc.closed],      backgroundColor: "#6b7280" },
    ],
  };

  const stackedOptions = {
    indexAxis: "y",
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { position: "bottom" } },
    scales: { x: { stacked: true, display: false }, y: { stacked: true, display: false } },
  };

  const compareCostsChart = {
    labels: stats.interventionDetails.type_intervenant.map(i => i.type_intervenant),
    datasets: [
      {
        label: "Coût Total (MAD)",
        data: stats.interventionDetails.type_intervenant.map(i => i.total_cost),
        backgroundColor: ["#6366f1", "#f43f5e"],
        borderRadius: 8,
      },
    ],
  };

  const interventionTypeChart = {
    labels: stats.interventionDetails.type_intervention.map(i => i.type_intervention),
    datasets: [{
      data: stats.interventionDetails.type_intervention.map(i => i.total_cost),
      backgroundColor: ["#3b82f6", "#8b5cf6", "#ec4899", "#f59e0b"],
      borderWidth: 0,
    }],
  };

  const incidentDoughnut = {
    labels: ["Attente", "Affectée", "En cours", "Résolue", "Clôturée"],
    datasets: [{
      data: [inc.pending, inc.assigned, inc.in_progress, inc.resolved, inc.closed],
      backgroundColor: ["#f59e0b", "#8b5cf6", "#3b82f6", "#10b981", "#6b7280"],
      borderWidth: 0,
    }],
  };

  // --- IMPROVED CLEARER GRAPH FOR VILLE ---
  const printerByVilleChart = {
    labels: stats.printersByVille.map(p => p.ville),
    datasets: [{
      label: "Nombre d'imprimantes",
      data: stats.printersByVille.map(p => p.total_printers),
      backgroundColor: [
        '#0ea5e9', '#10b981', '#f59e0b', '#8b5cf6', '#ef4444', '#ec4899'
      ], // Distinct colors per bar makes it much clearer
      borderRadius: 6,
      barThickness: 40,
    }],
  };

  const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: "bottom", labels: { usePointStyle: true, padding: 16 } },
    },
  };

  return (
    <div className="overview-container">
      <header className="overview-header">
        <h2 className="overview-title">Tableau de Bord</h2>
        <p className="overview-subtitle">
          Statistiques en temps réel pour <strong>Responsable Site</strong>
        </p>
      </header>

      {/* STAT CARDS */}
      <div className="stats-card-grid">
        <StatCard label="Utilisateurs"     value={stats.users}                   icon={<FaUsers />}              color="#6366f1" />
        <StatCard label="Techniciens"     value={stats.technicians}              icon={<FaTools />}              color="#10b981" />
        <StatCard label="Imprimantes"     value={stats.printers}                 icon={<FaPrint />}              color="#f59e0b" />
        <StatCard label="Total Incidents" value={inc.total}                      icon={<FaExclamationTriangle />} color="#ef4444" />
        <StatCard label="Interventions"   value={stats.interventions.total}      icon={<FaTools />}              color="#0ea5e9" />
        <StatCard
          label="Coût Global"
          value={`${Number(stats.interventionDetails.total_cost).toLocaleString()} MAD`}
          icon={<FaMoneyBillWave />}
          color="#10b981"
        />
      </div>

      {/* GLOBAL PROGRESS BAR */}
      <div className="distribution-section">
        <div className="chart-card wide-card">
          <h4 className="chart-card-title">Progression Globale des Incidents</h4>
          <div className="chart-wrapper-small">
            <Bar data={stackedData} options={stackedOptions} />
          </div>
          <div className="status-mini-grid">
            {Object.entries(STATUS_CONFIG).map(([key, cfg]) => (
              <div className="mini-status" key={key}>
                <span style={{ color: cfg.color }}>{cfg.icon}</span>
                {inc[key]} {cfg.label}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* CHARTS SECTION */}
      <div className="charts-section">
        <div className="chart-card">
          <h4 className="chart-card-title">Comparaison Coûts Internes vs Externes</h4>
          <div className="chart-wrapper">
            <Bar
              data={compareCostsChart}
              options={{ ...commonBarOptions, plugins: { legend: { display: false } } }}
            />
          </div>
        </div>

        <div className="chart-card">
          <h4 className="chart-card-title">Coûts par Type d'Intervention</h4>
          <div className="chart-wrapper">
            <Doughnut data={interventionTypeChart} options={doughnutOptions} />
          </div>
        </div>

        <div className="chart-card">
          <h4 className="chart-card-title">État détaillé des Incidents</h4>
          <div className="chart-wrapper">
            <Doughnut data={incidentDoughnut} options={doughnutOptions} />
          </div>
        </div>
      </div>

      {/* CLEARER PRINTERS BY VILLE SECTION */}
      <div className="distribution-section">
        <div className="chart-card wide-card">
          <h4 className="chart-card-title">Répartition des Imprimantes par Ville</h4>
          <div className="chart-wrapper">
            <Bar
              data={printerByVilleChart}
              options={{
                ...commonBarOptions,
                plugins: {
                  legend: { display: false },
                  tooltip: {
                    callbacks: {
                      label: (ctx) => ` ${ctx.parsed.y} imprimante(s)`,
                    },
                  },
                },
              }}
            />
          </div>
        </div>
      </div>

      {/* TABLE */}
      <div className="distribution-section">
        <div className="chart-card wide-card">
          <h4 className="chart-card-title">Détails des Intervenants</h4>
          <div className="stats-table-wrapper">
            <table className="stats-table">
              <thead>
                <tr>
                  <th>Type Intervenant</th>
                  <th>Nombre d'Actes</th>
                  <th>Coût Total</th>
                </tr>
              </thead>
              <tbody>
                {stats.interventionDetails.type_intervenant.map((item, idx) => (
                  <tr key={idx}>
                    <td>{item.type_intervenant}</td>
                    <td>{item.total}</td>
                    <td><strong>{Number(item.total_cost).toLocaleString()} MAD</strong></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

    </div>
  );
};

const commonBarOptions = {
  responsive: true,
  maintainAspectRatio: false,
  scales: {
    y: { beginAtZero: true, grid: { color: "#f1f5f9" } },
    x: { grid: { display: false } },
  },
};

const StatCard = ({ label, value, icon, color }) => (
  <div className="stat-card" style={{ borderLeft: `4px solid ${color}` }}>
    <div className="stat-card-icon" style={{ color }}>{icon}</div>
    <div>
      <div className="stat-card-label">{label}</div>
      <div className="stat-card-value">{value}</div>
    </div>
  </div>
);

export default Overview;