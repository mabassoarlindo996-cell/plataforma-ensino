import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../services/supabaseClient";
import "./Login.css";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const navigate = useNavigate();

  const handleEmailKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      document.getElementById("password-input").focus();
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const { data: authData, error: authError } =
      await supabase.auth.signInWithPassword({
        email: email,
        password: password,
      });

    if (authError) {
      setError("Erro: Email ou palavra-passe incorretos.");
      setLoading(false);
      return;
    }

    const { data: profileData, error: profileError } = await supabase
      .from("profiles")
      .select("role, status")
      .eq("id", authData.user.id)
      .single();

    if (profileError) {
      setError("Erro ao carregar perfil.");
      setLoading(false);
      return;
    }

    if (profileData.role === "professor") {
      setEmail("");
      setPassword("");
      navigate("/dashboard");
    } else if (profileData.status === "aprovado") {
      setEmail("");
      setPassword("");
      navigate("/dashboard-estudante");
    } else {
      setError("A tua conta está pendente. Aguarda a aprovação do professor.");
      setLoading(false);
      await supabase.auth.signOut();
    }
  };

  return (
    <div className="login-wrapper">
      <div className="login-left">
        <div className="brand">
          <span className="brand-icon">🎓</span>
          <h1>NASCER DO SOL</h1>
        </div>
        <div className="illustration">
          <div className="sun-circle"></div>
          <div className="landscape"></div>
        </div>
        <div className="quote-box">
          <h2>
            "Cada novo dia é uma nova oportunidade para aprender e crescer."
          </h2>
          <p>Construindo conhecimento, iluminando futuros.</p>
        </div>
      </div>

      <div className="login-right">
        <div className="login-card">
          <div className="card-header">
            <span className="brand-icon-small">🎓</span>
            <h3>NASCER DO SOL</h3>
          </div>

          <h2>Bem-vindo ao Nascer do Sol</h2>
          <p className="subtitle">Entre na sua sala de aprendizagem.</p>

          <form
            className="login-form"
            onSubmit={handleLogin}
            autoComplete="off"
          >
            {error && (
              <div
                style={{
                  color: "red",
                  textAlign: "center",
                  fontSize: "0.9rem",
                }}
              >
                {error}
              </div>
            )}

            <div className="input-field">
              <span className="input-icon">👤</span>
              <input
                type="email"
                placeholder="E-mail"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onKeyDown={handleEmailKeyDown}
                autoComplete="off"
                required
              />
            </div>

            <div className="input-field">
              <span className="input-icon">🔒</span>
              <input
                id="password-input"
                type="password"
                placeholder="Palavra-passe"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="new-password"
                required
              />
            </div>

            <div className="form-options">
              <label className="remember-me">
                <input type="checkbox" /> Manter sessão iniciada
              </label>
              {/* LINK PARA RECUPERAR SENHA */}
              <Link to="/recuperar-senha" className="forgot-password">
                Recuperar a palavra-passe
              </Link>
            </div>

            <button type="submit" className="btn-entrar" disabled={loading}>
              {loading ? "A entrar..." : "Entrar na plataforma"}
            </button>
          </form>

          <div className="voltar-link">
            <Link to="/">← Voltar para o início</Link>
            <br />
            <br />
            <Link
              to="/registo"
              style={{ fontWeight: "bold", color: "#0b1c36" }}
            >
              Ainda não tens conta? Regista-te aqui.
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;
