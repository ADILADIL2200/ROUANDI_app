import { useState, useEffect, useRef } from "react";
import "./profile.css";
import { useNavigate } from "react-router-dom";

import AddUserModal from "./AddUserModal";
import AddPrinterModal from "./AddPrinterModal";
import Consomable from "./Consomable";
import Users from "./Users";
import Printers from "./Printers";
import IncidentRequests from "./IncidentRequests";
import Overview from "./Overview";

const utilisateur = {
  name: "Responsable",
  email: "resp@exemple.com",
  role: "Responsable",
  avatar: "https://i.pravatar.cc/40?img=12",
};

const elementsNav = [
  { icon: "▣", label: "Tableau de bord" },
  { icon: "◉", label: "Utilisateurs" },
  { icon: "🖨", label: "Imprimantes" },
  { icon: "⚠", label: "Incidents" },
  { icon: "🧪", label: "Consommables" },
];

const notifications = [
  {
    id: "ajouter_imprimante",
    icon: "🖨",
    iconClass: "amber",
    title: "Ajouter une imprimante",
    sub: "Enregistrer une nouvelle imprimante",
  },
];

export default function Responsable() {
  const [notifOuvert, setNotifOuvert] = useState(false);
  const [profilOuvert, setProfilOuvert] = useState(false);
  const [navActive, setNavActive] = useState("Tableau de bord");
  const [modalActive, setModalActive] = useState(null);
  const navigate = useNavigate();
  function handleLogout() {
  localStorage.removeItem("token");
  navigate("/login");
}

  const notifRef = useRef(null);
  const profilRef = useRef(null);

  useEffect(() => {
    function handleClick(e) {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOuvert(false);
      }

      if (profilRef.current && !profilRef.current.contains(e.target)) {
        setProfilOuvert(false);
      }
    }

    document.addEventListener("mousedown", handleClick);

    return () => {
      document.removeEventListener("mousedown", handleClick);
    };
  }, []);

  function handleNotifClick(notif) {
    setNotifOuvert(false);
    setModalActive(notif.id);
  }

  return (
    <div className="dash-shell">

      {/* MODALS */}
      {modalActive === "ajouter_utilisateur" && (
        <AddUserModal
          type="ajouter_utilisateur"
          onClose={() => setModalActive(null)}
        />
      )}

      {modalActive === "ajouter_imprimante" && (
        <AddPrinterModal
          onClose={() => setModalActive(null)}
        />
      )}

      {/* BARRE LATÉRALE */}
      <div className="sidebar">

        <div className="sidebar-logo">
          ROUANDI <span>Panneau CHEF MATéRIEL</span>
        </div>

        {elementsNav.map(({ icon, label }) => (
          <button
            key={label}
            className={`nav-item ${navActive === label ? "active" : ""}`}
            onClick={() => setNavActive(label)}
          >
            <span className="nav-icon">{icon}</span>
            {label}
          </button>
        ))}

      </div>

      {/* ZONE PRINCIPALE */}
      <div className="main-area">

        {/* BARRE DU HAUT */}
        <div className="topbar">

          <span className="topbar-title">
            {navActive}
          </span>

          <div className="topbar-right">

            {/* NOTIFICATIONS */}
            <div className="notif-wrap" ref={notifRef}>

              <button
                className={`notif-btn ${notifOuvert ? "open" : ""}`}
                onClick={() => {
                  setNotifOuvert((p) => !p);
                  setProfilOuvert(false);
                }}
              >
                ◎
                <span className="notif-dot" />
              </button>

              {notifOuvert && (
                <div className="notif-dropdown">

                  <div className="notif-dropdown-header">
                    Actions
                  </div>

                  {notifications.map((n) => (
                    <button
                      key={n.id}
                      className="notif-action"
                      onClick={() => handleNotifClick(n)}
                    >
                      <span className={`notif-icon ${n.iconClass}`}>
                        {n.icon}
                      </span>

                      <span className="notif-text">
                        <span>{n.title}</span>
                        <small>{n.sub}</small>
                      </span>
                    </button>
                  ))}

                </div>
              )}

            </div>

            {/* PROFIL */}
            <div
              style={{ position: "relative" }}
              ref={profilRef}
            >

              <button
                className="avatar-btn"
                onClick={() => {
                  setProfilOuvert((p) => !p);
                  setNotifOuvert(false);
                }}
              >
                <img
                  src={utilisateur.avatar}
                  alt="avatar"
                />
              </button>

              {profilOuvert && (
                <div className="profile-dropdown">

                  <div className="pd-header">

                    <div className="pd-avatar">
                      <img
                        src={utilisateur.avatar}
                        alt=""
                      />
                    </div>

                    <div>
                      <div className="pd-name">
                        {utilisateur.name}
                      </div>

                      <div className="pd-email">
                        {utilisateur.email}
                      </div>
                    </div>

                  </div>

                  <div className="pd-role-row">
                    <span className="pd-badge">
                      {utilisateur.role}
                    </span>
                  </div>

                  <div className="pd-menu">
                    <button>Paramètres du profil</button>
                    <button>Préférences</button>
                    <button className="danger"
                    onClick={handleLogout}>
                      Se déconnecter
                    </button>
                  </div>

                </div>
              )}

            </div>

          </div>
        </div>

        {/* CONTENU */}
        <div className="content-area">

          {navActive === "Tableau de bord" && (
            <Overview />
          )}

          {navActive === "Utilisateurs" && (
            <>
              <h2>Utilisateurs</h2>
              <Users />
            </>
          )}

          {navActive === "Imprimantes" && (
            <>
              <h2>Imprimantes</h2>
              <Printers />
            </>
          )}

          {navActive === "Incidents" && (
            <>
              <h2>Demandes d'incidents</h2>
              <IncidentRequests />
            </>
          )}

          {navActive === "Consommables" && (
            <>
              <h2>Consommables</h2>
              <Consomable />
            </>
          )}

        </div>
      </div>
    </div>
  );
}
