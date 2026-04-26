import { useEffect, useState } from "react";
import axios from "axios";
import "./UsersList.css";

export default function Users() {
  const [all_users, setall_users] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchUsers = async () => {
      const token = localStorage.getItem("token");
      try {
        const response = await axios.get("http://127.0.0.1:8000/api/all_users_for_responsable", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setall_users(response.data);
      } catch (err) {
        if (err.response) setError(`Error ${err.response.status}: ${err.response.data?.error || "Server error"}`);
        else if (err.request) setError("No response from server.");
        else setError(`Unexpected error: ${err.message}`);
      }
    };

    fetchUsers();
  }, []);

  return (
    <div className="table-card">
      {error && <div className="site-alert site-alert-error">⚠️ {error}</div>}

      <table>
        <thead>
          <tr>
            <th>User</th>
            <th>Email</th>
            <th>Ville</th>
             <th>telephone</th>
               <th>role</th>

          </tr>
        </thead>
        <tbody>
          {all_users.map((user, index) => (
            <tr key={user.id || index}>
              <td>{user.name}</td>
              <td>{user.email}</td>
              <td>{user.ville ?? "—"}</td>
              <td>{user.telephone ?? "—"}</td>
              <td>{user.role ?? "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}