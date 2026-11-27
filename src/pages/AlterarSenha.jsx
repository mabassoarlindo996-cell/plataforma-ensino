import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../services/supabaseClient";
import "./Login.css";

function AlterarSenha() {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [mensagem, setMensagem] = useState(null);
  const navigate = useNavigate();

  const handleAlterar = async (e) => {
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
        texto: "Palavra-passe alterada com sucesso! A redirecionar...",
      });
      setTimeout(() => navigate("/login"), 2000);
    }
    setLoading(false);
  };

  return (
    <div className="login-wrapper">
      <div className="login-left">
        <div className="brand">
          <span className="brand-icon">🎓</span>
          <h1>NASCER DO SOL</h1>
        </div>
        <div className="quote-box">
          <h2>"Define a tua nova palavra-passe."</h2>
          <p>Estamos quase lá!</p>
        </div>
      </div>

      <div className="login-right">
        <div className="login-card">
          <h2>Alterar Palavra-passe</h2>
          <p className="subtitle">Insere a tua nova palavra-passe.</p>

          {mensagem && (
            <div
              style={{
                padding: "1rem",
                marginBottom: "1rem",
                borderRadius: "8px",
                background: mensagem.tipo === "erro" ? "#fee2e2" : "#dcfce7",
                color: mensagem.tipo === "erro" ? "#991b1b" : "#166534",
                fontWeight: "bold",
                textAlign: "center",
              }}
            >
              {mensagem.texto}
            </div>
          )}

          <form className="login-form" onSubmit={handleAlterar}>
            <div className="input-field">
              <span className="input-icon">🔒</span>
              <input
                type="password"
                placeholder="Nova Palavra-passe"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
              />
            </div>
            <div className="input-field">
              <span className="input-icon">🔒</span>
              <input
                type="password"
                placeholder="Confirmar Nova Palavra-passe"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                minLength={6}
              />
            </div>
            <button type="submit" className="btn-entrar" disabled={loading}>
              {loading ? "A alterar..." : "Alterar Palavra-passe"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default AlterarSenha;
