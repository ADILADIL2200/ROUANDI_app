import axios from "axios";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Login.css";

export default function Login() {
  const navigate = useNavigate();

  const [user, setUser] = useState({ email: "", password: "" });
  const [message, setMessage] = useState("");

  const handle_login = async (e) => {
    e.preventDefault();

    if (!user.email || !user.password) {
      setMessage("Tu dois entrer email et password");
      return;
    }

    try {
      const response = await axios.post("http://127.0.0.1:8000/api/login", {
        email: user.email,
        password: user.password,
      });

      const token = response.data.token;
      const role = response.data.user.role;

      localStorage.setItem("token", token);
      localStorage.setItem("role", role);

      if (role === "administrateur") navigate("/administrateur");
      else if (role === "responsable_site") navigate("/responsable");
      else navigate("/UserSpace");

    } catch (error) {
      if (error.response?.data?.message) {
        setMessage(error.response.data.message);
      } else {
        setMessage("Erreur lors de la connexion");
      }
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">

        {/* Colonne gauche */}
        <div className="login-side">
          <div className="login-logo">
            <img src="/logo.png" alt="Rouandi" onError={(e) => {
              e.target.style.display = "none";
              e.target.parentElement.innerHTML = "<span style='font-size:22px;font-weight:700;color:#7B161F'>SR</span>";
            }} />
          </div>
          <div className="login-brand-name">Rouandi</div>
          <div className="login-brand-sub">Construction & BTP</div>
          <div className="login-divider"></div>
          <div className="login-quote">Bâtir l'avenir avec excellence et innovation</div>
        </div>

        {/* Colonne droite */}
        <div className="login-form-side">
          <h1>Bienvenue</h1>
          <p className="subtitle">Connectez-vous à votre espace</p>

          {message && <p className="message">{message}</p>}

          <form onSubmit={handle_login}>
            <div className="input-group">
              <label>Email</label>
              <input
                type="email"
                value={user.email}
                onChange={(e) => setUser({ ...user, email: e.target.value })}
                placeholder="Votre adresse email"
              />
            </div>

            <div className="input-group">
              <label>Mot de passe</label>
              <input
                type="password"
                value={user.password}
                onChange={(e) => setUser({ ...user, password: e.target.value })}
                placeholder="••••••••"
              />
            </div>

            <button type="submit">Se connecter</button>
          </form>

          <div className="forgot-link">
            <a href="#">Mot de passe oublié ?</a>
          </div>
        </div>

      </div>
    </div>
  );
}