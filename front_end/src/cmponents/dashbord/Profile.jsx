import { useState, useEffect, useRef } from "react";
import "./profile.css";

import AddUserModal from "./AddUserModal";
import AddSiteModal from "./AddSiteModal";
import AddExternalTechnicianModal from "./ddExternalTechnicianModal";

import UsersList from "./UsersList";
import Overview from "./Overview";
import Consomable from "./Consomable";
import Analytics from "./Analytics"; // ✅ extracted component

const user = {
  name: "Adil Ouajaa",
  email: "adil@example.com",
  role: "Admin",
  avatar: "https://i.pravatar.cc/40?img=12",
};

const navItems = [
  { icon: "▣", label: "Dashboard" },
  { icon: "◈", label: "Analytics" },
  { icon: "◉", label: "Users" },
  { icon: "◎", label: "consomables" },
];

const notifications = [
  { id: "add_user",              icon: "+", iconClass: "blue",   title: "Add user",               sub: "Create a new user account" },
  { id: "add_chef",              icon: "⚙", iconClass: "amber",  title: "Add chef matériel",     sub: "Register a new chef matériel" },
  { id: "add_technicien",        icon: "★", iconClass: "green",  title: "Add technicien",        sub: "Register a new technicien" },
  { id: "add_site",              icon: "⬡", iconClass: "purple", title: "Add site",              sub: "Register a new site" },
  { id: "add_technicien_extern", icon: "⬢", iconClass: "purple", title: "Add technicien externe",sub: "Enregistrer un prestataire externe" },
];

export default function Profile() {
  const [notifOpen, setNotifOpen]     = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [activeNav, setActiveNav]     = useState("Dashboard");
  const [activeModal, setActiveModal] = useState(null);

  const notifRef   = useRef(null);
  const profileRef = useRef(null);

  useEffect(() => {
    function handleClick(e) {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  function handleNotifClick(notif) {
    setNotifOpen(false);
    setActiveModal(notif.id);
  }

  const views = {
    Dashboard: <Overview />,
    Analytics: (                       // ✅ now uses external component
      <>
        <Analytics />
      </>
    ),
    Users: (
      <>
        <h2>Users</h2>
        <UsersList />
      </>
    ),
    consomables: (
      <>
        <h2>Consomables</h2>
        <Consomable />
      </>
    ),
  };

  return (
    <div className="dash-shell">

      {/* Modals */}
      {activeModal &&
        activeModal !== "add_site" &&
        activeModal !== "add_technicien_extern" && (
          <AddUserModal
            type={activeModal}
            onClose={() => setActiveModal(null)}
          />
      )}

      {activeModal === "add_site" && (
        <AddSiteModal onClose={() => setActiveModal(null)} />
      )}

      {activeModal === "add_technicien_extern" && (
        <AddExternalTechnicianModal onClose={() => setActiveModal(null)} />
      )}

      {/* Sidebar */}
      <div className="sidebar">
        <div className="sidebar-logo">
          ROUANDI <span>Administrateur</span>
        </div>

        {navItems.map(({ icon, label }) => (
          <button
            key={label}
            className={`nav-item ${activeNav === label ? "active" : ""}`}
            onClick={() => setActiveNav(label)}
          >
            <span className="nav-icon">{icon}</span> {label}
          </button>
        ))}
      </div>

      {/* Main */}
      <div className="main-area">
        <div className="topbar">
          <span className="topbar-title">{activeNav}</span>

          <div className="topbar-right">

            {/* Actions */}
            <div className="notif-wrap" ref={notifRef}>
              <button
                className={`notif-btn ${notifOpen ? "open" : ""}`}
                onClick={() => {
                  setNotifOpen((p) => !p);
                  setProfileOpen(false);
                }}
              >
                ◎
                <span className="notif-dot" />
              </button>

              {notifOpen && (
                <div className="notif-dropdown">
                  <div className="notif-dropdown-header">Actions</div>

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

            {/* Profile */}
            <div style={{ position: "relative" }} ref={profileRef}>
              <button
                className="avatar-btn"
                onClick={() => {
                  setProfileOpen((p) => !p);
                  setNotifOpen(false);
                }}
              >
                <img src={user.avatar} alt="avatar" />
              </button>

              {profileOpen && (
                <div className="profile-dropdown">
                  <div className="pd-header">
                    <div className="pd-avatar">
                      <img src={user.avatar} alt="" />
                    </div>

                    <div>
                      <div className="pd-name">{user.name}</div>
                      <div className="pd-email">{user.email}</div>
                    </div>
                  </div>

                  <div className="pd-role-row">
                    <span className="pd-badge">{user.role}</span>
                  </div>

                  <div className="pd-menu">
                    <button onClick={() => setProfileOpen(false)}>
                      Profile settings
                    </button>
                    <button onClick={() => setProfileOpen(false)}>
                      Preferences
                    </button>
                    <button
                      className="danger"
                      onClick={() => setProfileOpen(false)}
                    >
                      Sign out
                    </button>
                  </div>
                </div>
              )}
            </div>

          </div>
        </div>

        {/* Content */}
        <div className="content-area">
          {views[activeNav]}
        </div>
      </div>
    </div>
  );
}
