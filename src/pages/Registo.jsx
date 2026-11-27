import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../services/supabaseClient";
import "./Login.css";

function Registo() {
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  const navigate = useNavigate();

  const handleRegisto = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    // 1. Criar a conta na autenticação do Supabase
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: email,
      password: password,
    });

    if (authError) {
      setError(authError.message);
      setLoading(false);
      return;
    }

    // 2. Guardar os dados na tabela 'profiles'
    if (authData.user) {
      const { error: profileError } = await supabase.from("profiles").insert([
        {
          id: authData.user.id,
          full_name: nome,
          role: "estudante",
          status: "pendente",
        },
      ]);

      if (profileError) {
        setError("Erro ao guardar perfil: " + profileError.message);
        setLoading(false);
        return;
      }
    }

    setSuccess(true);
    setTimeout(() => {
      navigate("/login");
    }, 3000);

    setLoading(false);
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
          <h2>"O futuro pertence àqueles que se preparam hoje."</h2>
          <p>Começa a tua jornada connosco.</p>
        </div>
      </div>

      <div className="login-right">
        <div className="login-card">
          <h2>Criar Conta</h2>
          <p className="subtitle">Preenche os dados para te juntares a nós.</p>

          {success ? (
            <div
              style={{ textAlign: "center", color: "green", padding: "2rem" }}
            >
              <h3>Conta criada com sucesso! 🎉</h3>
              <p>A redirecionar para o login...</p>
            </div>
          ) : (
            <form
              className="login-form"
              onSubmit={handleRegisto}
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
                  type="text"
                  placeholder="Nome completo"
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                  autoComplete="off"
                  required
                />
              </div>

              <div className="input-field">
                <span className="input-icon">✉️</span>
                <input
                  type="email"
                  placeholder="E-mail"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="off"
                  required
                />
              </div>

              <div className="input-field">
                <span className="input-icon">🔒</span>
                <input
                  type="password"
                  placeholder="Palavra-passe (mín. 6 caracteres)"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="new-password"
                  required
                  minLength={6}
                />
              </div>

              <button type="submit" className="btn-entrar" disabled={loading}>
                {loading ? "A criar conta..." : "Registar"}
              </button>
            </form>
          )}

          <div className="voltar-link">
            <Link to="/login">Já tens conta? Entra aqui</Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Registo;
