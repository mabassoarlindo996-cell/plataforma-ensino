import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../services/supabaseClient";
import "./Dashboard.css";

function AulaAoVivo() {
  const navigate = useNavigate();
  const [salaUrl, setSalaUrl] = useState("");
  const [loading, setLoading] = useState(true);
  const iframeRef = useRef(null);

  useEffect(() => {
    const fetchSala = async () => {
      // Vai buscar o link da sala ao ficheiro .env
      const url =
        import.meta.env.VITE_DAILY_URL ||
        "https://nascerdosol.daily.co/aula-matematica";
      setSalaUrl(url);
      setLoading(false);
    };
    fetchSala();
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/login");
  };

  return (
    <div className="dashboard-layout">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div>
            <h2>NASCER DO SOL</h2>
            <span className="sidebar-subtitle">Explicações</span>
          </div>
        </div>
        <nav className="sidebar-nav">
          <Link to="/dashboard" className="nav-item">
            <span>🏠</span> Painel Principal
          </Link>
          <Link to="/dashboard/disciplinas" className="nav-item">
            <span>📚</span> Minhas Disciplinas
          </Link>
          <Link to="/dashboard/aulas-vivo" className="nav-item active">
            <span>📹</span> Aula ao Vivo
          </Link>
        </nav>
        <button onClick={handleLogout} className="btn-logout">
          Terminar Sessão
        </button>
      </aside>

      <main
        className="dashboard-content"
        style={{ padding: 0, display: "flex", flexDirection: "column" }}
      >
        {/* Barra superior */}
        <div
          style={{
            padding: "1rem 2rem",
            background: "white",
            borderBottom: "1px solid #e2e8f0",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div>
            <h1 style={{ color: "#0b1c36", fontSize: "1.2rem", margin: 0 }}>
              📹 Aula ao Vivo
            </h1>
            <p style={{ color: "#64748b", fontSize: "0.85rem", margin: 0 }}>
              A tua sala de aula virtual
            </p>
          </div>
          <button
            onClick={() => navigate("/dashboard")}
            style={{
              background: "#f1f5f9",
              color: "#0b1c36",
              border: "none",
              padding: "8px 16px",
              borderRadius: "6px",
              cursor: "pointer",
              fontWeight: "bold",
            }}
          >
            ← Sair da Sala
          </button>
        </div>

        {/* O Player de Vídeo (iframe do Daily) */}
        <div style={{ flex: 1, background: "#000", position: "relative" }}>
          {loading ? (
            <div
              style={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                height: "100%",
                color: "white",
              }}
            >
              A carregar a sala...
            </div>
          ) : (
            <iframe
              ref={iframeRef}
              src={salaUrl}
              title="Aula ao Vivo"
              allow="camera; microphone; fullscreen; display-capture; autoplay"
              style={{
                width: "100%",
                height: "100%",
                border: "none",
                position: "absolute",
                top: 0,
                left: 0,
              }}
            />
          )}
        </div>
      </main>
    </div>
  );
}

export default AulaAoVivo;
