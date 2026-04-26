// components/Navbar.jsx
export default function Navbar() {
  return (
    <nav style={{
      width: "100%", background: "#7B161F",
      display: "flex", alignItems: "center",
      padding: "0 32px", height: 64,
      boxShadow: "0 2px 8px rgba(0,0,0,0.3)"
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <div style={{
          width: 42, height: 42, background: "#fff",
          borderRadius: "50%", display: "flex",
          alignItems: "center", justifyContent: "center"
        }}>
          <img src="/logo.png" alt="Rouandi" style={{ width: 28, height: 28, objectFit: "contain" }} />
        </div>
        <div>
          <div style={{ fontFamily: "serif", fontSize: 20, color: "#fff", fontWeight: 700 }}>
            Rouandi
          </div>
          <div style={{ fontSize: 9, color: "rgba(255,255,255,0.65)", letterSpacing: "0.2em", textTransform: "uppercase" }}>
            Construction & BTP
          </div>
        </div>
      </div>
    </nav>
  );
}