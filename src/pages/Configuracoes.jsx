import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../services/supabaseClient";
import "./Dashboard.css";

function Configuracoes() {
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [mensagem, setMensagem] = useState(null);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/login");
  };

  const alterarSenha = async (e) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setMensagem({ tipo: "erro", texto: "As palavras-passe não coincidem." });
      return;
    }
    setLoading(true);
    setMensagem(null);

    const { error } = await supabase.auth.updateUser({ password: password });

    if (error) {
      setMensagem({ tipo: "erro", texto: "Erro: " + error.message });
    } else {
      setMensagem({
        tipo: "sucesso",
        texto: "Palavra-passe alterada com sucesso!",
      });
      setPassword("");
      setConfirmPassword("");
    }
    setLoading(false);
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
          <Link to="/dashboard/configuracoes" className="nav-item active">
            <span>⚙️</span> Configurações
          </Link>
        </nav>
        <button onClick={handleLogout} className="btn-logout">
          Terminar Sessão
        </button>
      </aside>

      <main className="dashboard-content">
        <header className="dashboard-header">
          <div className="header-left">
            <h1>Configurações</h1>
            <p>Altera a tua palavra-passe.</p>
          </div>
        </header>

        <div className="section-card" style={{ maxWidth: "500px" }}>
          <h2>Alterar Palavra-passe</h2>

          {mensagem && (
            <div
              style={{
                padding: "1rem",
                marginBottom: "1rem",
                borderRadius: "8px",
                background: mensagem.tipo === "erro" ? "#fee2e2" : "#dcfce7",
                color: mensagem.tipo === "erro" ? "#991b1b" : "#166534",
                fontWeight: "bold",
              }}
            >
              {mensagem.texto}
            </div>
          )}

          <form
            onSubmit={alterarSenha}
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "1rem",
              marginTop: "1rem",
            }}
          >
            <div>
              <label
                style={{
                  display: "block",
                  marginBottom: "5px",
                  fontWeight: "bold",
                  color: "#0b1c36",
                }}
              >
                Nova Palavra-passe
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                style={{
                  width: "100%",
                  padding: "10px",
                  borderRadius: "6px",
                  border: "1px solid #cbd5e1",
                }}
              />
            </div>
            <div>
              <label
                style={{
                  display: "block",
                  marginBottom: "5px",
                  fontWeight: "bold",
                  color: "#0b1c36",
                }}
              >
                Confirmar Nova Palavra-passe
              </label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                minLength={6}
                style={{
                  width: "100%",
                  padding: "10px",
                  borderRadius: "6px",
                  border: "1px solid #cbd5e1",
                }}
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              style={{
                background: "#0b1c36",
                color: "white",
                padding: "10px",
                borderRadius: "6px",
                border: "none",
                fontWeight: "bold",
                cursor: "pointer",
              }}
            >
              {loading ? "A alterar..." : "Alterar Palavra-passe"}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}

export default Configuracoes;
