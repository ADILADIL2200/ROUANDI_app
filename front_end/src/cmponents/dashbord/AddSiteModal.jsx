import { useState } from "react";
import "./AddSiteModal.css";
import axios from "axios";

const defaultForm = {
  name: "",
  code_projet: "",
  ville: "",
  adresse: "",
  administrateur: "",
  statut: "actif",
};

export default function AddSiteModal({ onClose }) {
  const [form, setForm] = useState(defaultForm);

  function handleChange(e) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }
  async function handleSubmit() {
  // Get token from localStorage
  const token = localStorage.getItem("token");

  try {
    // Send POST request to API with form data
    const response = await axios.post(
      "http://127.0.0.1:8000/api/Ajouter_Site", // MaAjouter_Siteke sure this endpoint should be POST (not GET)
      form,
      {
        headers: {
          Authorization: `Bearer ${token}`, // Attach token for authentication
        },
      }
    );

    // ✅ Request successful
    console.log("Response:", response.data);

    // Example: update state with response data
    // setSites(response.data);

    // Show success message
    alert("Operation successful ✅");

    // Close modal or form
    onClose();

  } catch (err) {
    // ❌ Handle errors properly

    if (err.response) {
      // Server responded with an error (status code 4xx or 5xx)
      console.log("Server Error:", err.response.data);
      alert(err.response.data.message || "Server error");

    } else if (err.request) {
      // Request was sent but no response received
      console.log("No response:", err.request);
      alert("No response from server");

    } else {
      // Something else happened while setting up the request
      console.log("Error:", err.message);
      alert("Something went wrong");
    }
  }
}



  return (
    <div className="site-modal-overlay" onClick={onClose}>
      <div className="site-modal" onClick={(e) => e.stopPropagation()}>

        <div className="site-modal-header">
          <h2>Add site</h2>
          <button className="site-modal-close" onClick={onClose}>✕</button>
        </div>

        <div className="site-modal-form">

          <div className="site-form-row">
            <div className="site-form-group">
              <label>Site name</label>
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Site name"
              />
            </div>
            <div className="site-form-group">
              <label>Code projet</label>
              <input
                name="code_projet"
                value={form.code_projet}
                onChange={handleChange}
                placeholder="e.g. PRJ-001"
              />
            </div>
          </div>

          <div className="site-form-group">
            <label>Ville</label>
            <input
              name="ville"
              value={form.ville}
              onChange={handleChange}
              placeholder="City"
            />
          </div>

          <div className="site-form-group">
            <label>Adresse</label>
            <input
              name="adresse"
              value={form.adresse}
              onChange={handleChange}
              placeholder="Full address"
            />
          </div>

          <div className="site-form-group">
            <label>Administrateur</label>
            <input
              name="administrateur"
              value={form.administrateur}
              onChange={handleChange}
              placeholder="Administrator name"
            />
          </div>

          <div className="site-form-group">
            <label>Statut</label>
            <select name="statut" value={form.statut} onChange={handleChange}>
              <option value="actif">Actif</option>
              <option value="inactif">Inactif</option>
            </select>
          </div>

        </div>

        <div className="site-modal-footer">
          <button className="site-btn-cancel" onClick={onClose}>Cancel</button>
          <button className="site-btn-submit" onClick={handleSubmit}>Add site</button>
        </div>

      </div>
    </div>
  );
}