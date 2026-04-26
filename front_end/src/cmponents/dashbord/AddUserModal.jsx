import { useEffect, useState } from "react";
import axios from "axios";
import "./AddUserModal.css";

const ROLES = {
  add_user: {
    title: "Add User",
    icon: "+",
    iconClass: "blue",
    role: "utilisateur",
  },
  add_chef: {
    title: "Add Chef Matériel",
    icon: "⚙",
    iconClass: "amber",
    role: "responsable_site",
  },
  add_technicien: {
    title: "Add Technicien",
    icon: "★",
    iconClass: "green",
    role: "technicien",
  },
};

function Toast({ toast, onDismiss }) {
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(onDismiss, 4500);
    return () => clearTimeout(timer);
  }, [toast, onDismiss]);

  if (!toast) return null;
  const isSuccess = toast.type === "success";

  return (
    <div className={`toast toast--${toast.type}`} role="alert" aria-live="polite">
      <div className="toast__icon-wrap">
        {isSuccess ? (
          <svg viewBox="0 0 24 24" fill="none" className="toast__icon">
            <circle cx="12" cy="12" r="11" strokeWidth="1.5" />
            <path d="M7 12.5l3.5 3.5 6.5-7" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" fill="none" className="toast__icon">
            <circle cx="12" cy="12" r="11" strokeWidth="1.5" />
            <path d="M12 7v5.5M12 16.5v.5" strokeWidth="2" strokeLinecap="round" />
          </svg>
        )}
      </div>
      <div className="toast__body">
        <p className="toast__title">{isSuccess ? "Success!" : "Error"}</p>
        <p className="toast__message">{toast.message}</p>
      </div>
      <button className="toast__close" onClick={onDismiss} aria-label="Dismiss">
        <svg viewBox="0 0 24 24" fill="none">
          <path d="M18 6L6 18M6 6l12 12" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </button>
      <div className="toast__progress" />
    </div>
  );
}

function parseErrorMessage(err) {
  const data = err.response?.data;
  if (!data) return "Network error. Please check your connection.";
  if (data.errors) return Object.values(data.errors).flat().join(" ");
  if (typeof data.message === "string") return data.message;
  if (typeof data === "string") return data;
  return `Server returned ${err.response?.status ?? "an error"}.`;
}

// Phone validation: accepts +212 6XXXXXXXX or 07XXXXXXXX or 06XXXXXXXX
function validatePhone(phone) {
  const cleaned = phone.replace(/\s+/g, "");
  const regex = /^(?:\+212|0)(6|7)\d{8}$/;
  return regex.test(cleaned);
}

export default function AddUserModal({ type, onClose }) {
  const config = ROLES[type];

  const [sites, setSites]           = useState([]);
  const [selectedSite, setSelectedSite] = useState("");
  const [loading, setLoading]       = useState(false);
  const [toast, setToast]           = useState(null);
  const [phone, setPhone]           = useState("");
  const [phoneError, setPhoneError] = useState("");

  const showToast   = (type, message) => setToast({ type, message });
  const dismissToast = () => setToast(null);

  useEffect(() => {
    const fetchSites = async () => {
      const token = localStorage.getItem("token");
      if (!token) return console.error("No token found in localStorage");
      try {
        const response = await axios.get("http://127.0.0.1:8000/api/getSites", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setSites(response.data);
      } catch (error) {
        console.error("Failed to fetch sites:", error);
      }
    };

    fetchSites();

    const handleKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [onClose]);

  if (!config) return null;

  function handlePhoneChange(e) {
    const val = e.target.value;
    setPhone(val);
    if (val && !validatePhone(val)) {
      setPhoneError("Invalid phone. Use format: +212 6XXXXXXXX or 06XXXXXXXX");
    } else {
      setPhoneError("");
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault();

    // block submit if phone is filled but invalid
    if (phone && !validatePhone(phone)) {
      setPhoneError("Invalid phone. Use format: +212 6XXXXXXXX or 06XXXXXXXX");
      return;
    }

    setLoading(true);
    dismissToast();

    let url = "";
    if (config.role === "utilisateur")       url = "http://127.0.0.1:8000/api/register_utilisateur";
    else if (config.role === "responsable_site") url = "http://127.0.0.1:8000/api/register_chef_materiel";
    else                                      url = "http://127.0.0.1:8000/api/register_technicien";

    const token = localStorage.getItem("token");

    const formData = {
      name:     e.target.name.value,
      email:    e.target.email.value,
      password: e.target.password.value,
      telephone:    phone,
      fonction: e.target.fonction.value,
      service:  e.target.service.value,
      role:     config.role,
      site_id:  selectedSite,
    };

    try {
      const res = await axios.post(url, formData, {
        headers: { Authorization: `Bearer ${token}` },
      });
      console.log("SUCCESS:", res.data);
      showToast("success", `${e.target.name.value} has been registered successfully.`);
      e.target.reset();
      setPhone("");
      setSelectedSite("");
    } catch (err) {
      console.error("ERROR:", err.response?.data || err);
      showToast("error", parseErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <Toast toast={toast} onDismiss={dismissToast} />

      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className={`modal-icon ${config.iconClass}`}>{config.icon}</div>
          <div>
            <h2 className="modal-title">{config.title}</h2>
            <p className="modal-sub">Fill in the details below</p>
          </div>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          <div className="form-row">
            <div className="form-group">
              <label>Full name</label>
              <input name="name" type="text" placeholder="e.g. Adil Ouajaa" required />
            </div>
            <div className="form-group">
              <label>Email</label>
              <input name="email" type="email" placeholder="adil@example.com" required />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Password</label>
              <input name="password" type="password" placeholder="••••••••" required />
            </div>
            <div className="form-group">
              <label>Phone</label>
              <input
                name="phone"
                type="tel"
                placeholder="+212 6XX XXX XXX"
                value={phone}
                onChange={handlePhoneChange}
                className={phoneError ? "input-error" : ""}
              />
              {phoneError && <span className="field-error">{phoneError}</span>}
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Fonction</label>
              <input name="fonction" type="text" placeholder="e.g. Chef de projet" />
            </div>
            <div className="form-group">
              <label>Service</label>
              <input name="service" type="text" placeholder="e.g. Maintenance" />
            </div>
          </div>

          <div className="form-group">
            <label>Role</label>
            <select value={config.role} disabled>
              <option value="utilisateur">Utilisateur</option>
              <option value="technicien">Technicien</option>
              <option value="responsable_site">Responsable site (Chef matériel)</option>
              <option value="administrateur">Administrateur</option>
            </select>
          </div>

          <div className="form-group">
            <label>Site</label>
            <select value={selectedSite} onChange={(e) => setSelectedSite(e.target.value)} required>
              <option value="">Select a site</option>
              {sites.map((site) => (
                <option key={site.id} value={site.id}>{site.ville}</option>
              ))}
            </select>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn-cancel" onClick={onClose}>Cancel</button>
            <button type="submit" className={`btn-submit ${config.iconClass}`} disabled={loading}>
              {loading ? <span className="btn-spinner" /> : config.title}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}