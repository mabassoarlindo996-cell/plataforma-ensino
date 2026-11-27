import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../services/supabaseClient";
import "./Dashboard.css";

function AulasAoVivoProfessor() {
  const navigate = useNavigate();
  const [aulas, setAulas] = useState([]);
  const [disciplinas, setDisciplinas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [mostrarForm, setMostrarForm] = useState(false);

  const [disciplinaId, setDisciplinaId] = useState("");
  const [titulo, setTitulo] = useState("");
  const [link, setLink] = useState("");
  const [dataHora, setDataHora] = useState("");

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/login");
  };

  const fetchDados = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    // Vai buscar as disciplinas do professor
    const { data: discs } = await supabase
      .from("disciplinas")
      .select("id, nome")
      .eq("professor_id", user.id);
    setDisciplinas(discs || []);

    // Vai buscar as aulas ao vivo
    const { data: a } = await supabase
      .from("aulas_ao_vivo")
      .select("*, disciplinas(nome)")
      .eq("professor_id", user.id)
      .order("data_hora", { ascending: true });

    setAulas(a || []);
    setLoading(false);
  };

  useEffect(() => {
    fetchDados();
  }, []);

  const criarAula = async (e) => {
    e.preventDefault();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    const { error } = await supabase.from("aulas_ao_vivo").insert([
      {
        disciplina_id: disciplinaId,
        professor_id: user.id,
        titulo,
        link_reuniao: link,
        data_hora: dataHora,
      },
    ]);

    if (!error) {
      setMostrarForm(false);
      setTitulo("");
      setLink("");
      setDataHora("");
      setDisciplinaId("");
      fetchDados();
    } else {
      alert("Erro: " + error.message);
    }
  };

  const apagarAula = async (id) => {
    if (window.confirm("Apagar esta aula?")) {
      await supabase.from("aulas_ao_vivo").delete().eq("id", id);
      fetchDados();
    }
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
          <Link to="/dashboard/pedidos" className="nav-item">
            <span>📝</span> Pedidos de Acesso
          </Link>
          <Link to="/dashboard/disciplinas" className="nav-item">
            <span>📚</span> Minhas Disciplinas
          </Link>
          <Link to="/dashboard/aulas-vivo-prof" className="nav-item active">
            <span>📹</span> Aulas ao Vivo
          </Link>
        </nav>
        <button onClick={handleLogout} className="btn-logout">
          Terminar Sessão
        </button>
      </aside>

      <main className="dashboard-content">
        <header className="dashboard-header">
          <div className="header-left">
            <h1>Aulas ao Vivo</h1>
            <p>Agende as tuas reuniões no Meet/Zoom e cola o link aqui.</p>
          </div>
          <button
            onClick={() => setMostrarForm(!mostrarForm)}
            style={{
              background: "#0b1c36",
              color: "white",
              padding: "10px 20px",
              borderRadius: "8px",
              border: "none",
              cursor: "pointer",
              fontWeight: "bold",
            }}
          >
            + Agendar Aula
          </button>
        </header>

        {mostrarForm && (
          <div
            className="section-card"
            style={{
              marginBottom: "2rem",
              background: "#f8fafc",
              border: "1px solid #e2e8f0",
            }}
          >
            <h2>Agendar Nova Aula ao Vivo</h2>
            <form
              onSubmit={criarAula}
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "1rem",
                marginTop: "1rem",
              }}
            >
              <select
                value={disciplinaId}
                onChange={(e) => setDisciplinaId(e.target.value)}
                required
                style={{
                  padding: "10px",
                  borderRadius: "6px",
                  border: "1px solid #cbd5e1",
                }}
              >
                <option value="">Seleciona a Disciplina</option>
                {disciplinas.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.nome}
                  </option>
                ))}
              </select>
              <input
                type="text"
                placeholder="Título da Aula"
                value={titulo}
                onChange={(e) => setTitulo(e.target.value)}
                required
                style={{
                  padding: "10px",
                  borderRadius: "6px",
                  border: "1px solid #cbd5e1",
                }}
              />
              <input
                type="datetime-local"
                value={dataHora}
                onChange={(e) => setDataHora(e.target.value)}
                required
                style={{
                  padding: "10px",
                  borderRadius: "6px",
                  border: "1px solid #cbd5e1",
                }}
              />
              <input
                type="url"
                placeholder="Link do Google Meet ou Zoom"
                value={link}
                onChange={(e) => setLink(e.target.value)}
                required
                style={{
                  padding: "10px",
                  borderRadius: "6px",
                  border: "1px solid #cbd5e1",
                }}
              />
              <div style={{ display: "flex", gap: "10px" }}>
                <button
                  type="submit"
                  style={{
                    background: "#22c55e",
                    color: "white",
                    padding: "10px 20px",
                    borderRadius: "6px",
                    border: "none",
                    fontWeight: "bold",
                    cursor: "pointer",
                  }}
                >
                  Guardar Aula
                </button>
                <button
                  type="button"
                  onClick={() => setMostrarForm(false)}
                  style={{
                    background: "#e2e8f0",
                    color: "#475569",
                    padding: "10px 20px",
                    borderRadius: "6px",
                    border: "none",
                    fontWeight: "bold",
                    cursor: "pointer",
                  }}
                >
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        )}

        <div className="section-card">
          <h2>Aulas Agendadas</h2>
          {loading ? (
            <p className="empty-state">A carregar...</p>
          ) : aulas.length === 0 ? (
            <p className="empty-state">Nenhuma aula agendada.</p>
          ) : (
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "1rem",
                marginTop: "1rem",
              }}
            >
              {aulas.map((aula) => (
                <div
                  key={aula.id}
                  style={{
                    background: "white",
                    padding: "1.5rem",
                    borderRadius: "12px",
                    border: "1px solid #e2e8f0",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <div>
                    <span
                      style={{
                        fontSize: "0.8rem",
                        background: "#eff6ff",
                        color: "#2563eb",
                        padding: "4px 8px",
                        borderRadius: "4px",
                        fontWeight: "bold",
                      }}
                    >
                      {aula.disciplinas?.nome}
                    </span>
                    <h3 style={{ color: "#0b1c36", marginTop: "10px" }}>
                      {aula.titulo}
                    </h3>
                    <p style={{ color: "#64748b", fontSize: "0.9rem" }}>
                      📅 {new Date(aula.data_hora).toLocaleString("pt-PT")}
                    </p>
                  </div>
                  <div style={{ display: "flex", gap: "10px" }}>
                    <a
                      href={aula.link_reuniao}
                      target="_blank"
                      rel="noreferrer"
                      style={{
                        background: "#0b1c36",
                        color: "white",
                        padding: "10px 15px",
                        borderRadius: "8px",
                        textDecoration: "none",
                        fontWeight: "bold",
                      }}
                    >
                      Entrar
                    </a>
                    <button
                      onClick={() => apagarAula(aula.id)}
                      style={{
                        background: "#fef2f2",
                        color: "#ef4444",
                        border: "1px solid #fecaca",
                        padding: "10px 15px",
                        borderRadius: "8px",
                        cursor: "pointer",
                        fontWeight: "bold",
                      }}
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default AulasAoVivoProfessor;
