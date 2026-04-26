import { useEffect, useState, useRef } from "react";
import axios from "axios";
import "./UsersList.css";
import EditUserModal from "./EditUserModal";

function ThreeDotsMenu({ user, onEdit, onDelete }) {
  const [open, setOpen] = useState(false);
  const [dropUp, setDropUp] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    function handleClick(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  function handleToggle() {
    if (!open && ref.current) {
      const rect = ref.current.getBoundingClientRect();
      const spaceBelow = window.innerHeight - rect.bottom;
      setDropUp(spaceBelow < 120);
    }
    setOpen((p) => !p);
  }

  return (
    <div className="tdm-wrap" ref={ref}>
      <button
        className={`tdm-btn ${open ? "active" : ""}`}
        onClick={handleToggle}
        aria-label="Actions"
      >
        <span />
        <span />
        <span />
      </button>

      {open && (
        <div className={`tdm-dropdown ${dropUp ? "drop-up" : ""}`}>
          <button
            className="tdm-item edit"
            onClick={() => { setOpen(false); onEdit(user); }}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" />
              <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" />
            </svg>
            Edit
          </button>
          <div className="tdm-divider" />
          <button
            className="tdm-item delete"
            onClick={() => { setOpen(false); onDelete(user); }}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="3 6 5 6 21 6" />
              <path d="M19 6l-1 14H6L5 6M10 11v6M14 11v6M9 6V4h6v2" />
            </svg>
            Delete
          </button>
        </div>
      )}
    </div>
  );
}

export default function UsersList() {
  const [all_users, setall_users] = useState([]);
  const [editUser, setEditUser] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    const fetchUsers = async () => {
      const token = localStorage.getItem("token");
      try {
        const response = await axios.get("http://127.0.0.1:8000/api/get_users", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setall_users(response.data);
      } catch (err) {
        console.error("Fetch error:", err);
      }
    };
    fetchUsers();
  }, []);

  const filteredUsers = all_users.filter((user) => {
    const query = searchTerm.toLowerCase();
    return (
      user.name?.toLowerCase().includes(query) ||
      user.role?.toLowerCase().includes(query) ||
      user.service?.toLowerCase().includes(query) ||
      user.site?.ville?.toLowerCase().includes(query)
    );
  });

  function handleUpdated(updatedUser) {
    setall_users((prev) =>
      prev.map((u) => (u.id === updatedUser.id ? updatedUser : u))
    );
  }

  async function handleDelete(user) {
    const token = localStorage.getItem("token");
    if (!window.confirm(`Are you sure you want to delete ${user.name}?`)) return;
    try {
      await axios.delete(`http://127.0.0.1:8000/api/delete_user/${user.id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setall_users((prev) => prev.filter((u) => u.id !== user.id));
    } catch (err) {
      alert("Failed to delete user.");
    }
  }

  return (
    <div className="users-page-container">

      <div className="search-header">
        <h1 className="table-title">Users</h1>

        <div className="search-box">
          <div className="search-icon-wrapper">
            <svg className="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8" />
              <path d="M21 21l-4.35-4.35" />
            </svg>
          </div>
          <input
            className="modern-search-input"
            type="text"
            placeholder="Search by name, role, service, city…"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          {searchTerm && (
            <button className="clear-search" onClick={() => setSearchTerm("")}>
              ×
            </button>
          )}
        </div>
      </div>

      <div className="table-card">
        <table>
          <thead>
            <tr>
              <th>User</th>
              <th>Role</th>
              <th>Telephone</th>
              <th>Service</th>
              <th>Site</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {filteredUsers.length > 0 ? (
              filteredUsers.map((user) => (
                <tr key={user.id}>
                  <td className="user-name-cell">{user.name}</td>
                  <td><span className="role-badge">{user.role}</span></td>
                  <td>{user.telephone}</td>
                  <td>{user.service}</td>
                  <td>{user.site?.ville ?? "—"}</td>
                  <td style={{ textAlign: "right" }}>
                    <ThreeDotsMenu
                      user={user}
                      onEdit={(u) => setEditUser(u)}
                      onDelete={handleDelete}
                    />
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="6" className="no-results-cell">
                  {searchTerm
                    ? `No users found matching "${searchTerm}"`
                    : "No users found."}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <EditUserModal
        user={editUser}
        onClose={() => setEditUser(null)}
        onUpdated={handleUpdated}
      />
    </div>
  );
}