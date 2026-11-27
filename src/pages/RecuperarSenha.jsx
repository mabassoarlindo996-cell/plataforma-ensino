import { useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../services/supabaseClient";
import "./Login.css";

function RecuperarSenha() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [mensagem, setMensagem] = useState(null);

  const handleRecuperar = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMensagem(null);

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: "http://localhost:5173/alterar-senha",
    });

    if (error) {
      setMensagem({
        tipo: "erro",
        texto: "Erro ao enviar email: " + error.message,
      });
    } else {
      setMensagem({
        tipo: "sucesso",
        texto: "Email enviado! Verifica a tua caixa de entrada.",
      });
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
          <h2>"Recupera o teu acesso e continua a aprender."</h2>
          <p>Estamos aqui para ajudar.</p>
        </div>
      </div>

      <div className="login-right">
        <div className="login-card">
          <h2>Recuperar Palavra-passe</h2>
          <p className="subtitle">
            Insere o teu email para receberes o link de recuperação.
          </p>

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

          <form className="login-form" onSubmit={handleRecuperar}>
            <div className="input-field">
              <span className="input-icon">✉️</span>
              <input
                type="email"
                placeholder="O teu email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <button type="submit" className="btn-entrar" disabled={loading}>
              {loading ? "A enviar..." : "Enviar Link"}
            </button>
          </form>

          <div className="voltar-link">
            <Link to="/login">← Voltar ao Login</Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default RecuperarSenha;
