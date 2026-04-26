import { useEffect, useState } from "react";
import axios from "axios";
import "./EditUserModal.css";

export default function EditUserModal({ user, onClose, onUpdated }) {
  const [form, setForm] = useState({
    name: "",
    email: "",
    role: "",
    telephone: "",
    fonction: "",
    service: "",
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || "",
        email: user.email || "",
        role: user.role || "",
        telephone: user.telephone || "",
        fonction: user.fonction || "",
        service: user.service || "",
      });
    }
  }, [user]);

  if (!user) return null;

  function handleChange(e) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  async function handleSubmit() {
    const token = localStorage.getItem("token");
    setLoading(true);
    try {
      await axios.put(`http://127.0.0.1:8000/api/update_user/${user.id}`, form, {
        headers: { Authorization: `Bearer ${token}` },
      });
      alert("User updated successfully");
      onUpdated({ ...user, ...form });
      onClose();
    } catch (err) {
      if (err.response) alert(`Error: ${err.response.data.message || "Failed to update user"}`);
      else alert("Error: Failed to update user");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="eum-overlay" onClick={onClose}>
      <div className="eum-modal" onClick={(e) => e.stopPropagation()}>
        <div className="eum-header">
          <h2>Edit User</h2>
          <button className="eum-close" onClick={onClose}>
            <svg viewBox="0 0 24 24" fill="none">
              <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            </svg>
          </button>
        </div>

        <div className="eum-body">
          <div className="eum-row">
            <div className="eum-field">
              <label>Name</label>
              <input name="name" value={form.name} onChange={handleChange} placeholder="Full name" />
            </div>
            <div className="eum-field">
              <label>Email</label>
              <input name="email" value={form.email} onChange={handleChange} placeholder="Email" />
            </div>
          </div>

          <div className="eum-row">
            <div className="eum-field">
              <label>Role</label>
              <select name="role" value={form.role} onChange={handleChange}>
                <option value="administrateur">Administrateur</option>
                <option value="technicien">Technicien</option>
                <option value="responsable_site">Responsable Site</option>
                <option value="utilisateur">Utilisateur</option>
              </select>
            </div>
            <div className="eum-field">
              <label>Telephone</label>
              <input name="telephone" value={form.telephone} onChange={handleChange} placeholder="Telephone" />
            </div>
          </div>

          <div className="eum-row">
            <div className="eum-field">
              <label>Fonction</label>
              <input name="fonction" value={form.fonction} onChange={handleChange} placeholder="Fonction" />
            </div>
            <div className="eum-field">
              <label>Service</label>
              <input name="service" value={form.service} onChange={handleChange} placeholder="Service" />
            </div>
          </div>
        </div>

        <div className="eum-footer">
          <button className="eum-btn cancel" onClick={onClose}>Cancel</button>
          <button className="eum-btn save" onClick={handleSubmit} disabled={loading}>
            {loading ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </div>
    </div>
  );
}