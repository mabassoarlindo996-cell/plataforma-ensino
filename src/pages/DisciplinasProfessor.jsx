import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../services/supabaseClient";
import "./Dashboard.css";

function DisciplinasProfessor() {
  const navigate = useNavigate();
  const [disciplinas, setDisciplinas] = useState([]);
  const [loading, setLoading] = useState(true);

  const [mostrarForm, setMostrarForm] = useState(false);
  const [editandoId, setEditandoId] = useState(null);
  const [nome, setNome] = useState("");
  const [descricao, setDescricao] = useState("");

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/login");
  };

  const fetchDisciplinas = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    const { data, error } = await supabase
      .from("disciplinas")
      .select("*")
      .eq("professor_id", user.id)
      .order("created_at", { ascending: false });

    if (!error) setDisciplinas(data || []);
    setLoading(false);
  };

  useEffect(() => {
    fetchDisciplinas();
  }, []);

  const handleNovaDisciplina = () => {
    setEditandoId(null);
    setNome("");
    setDescricao("");
    setMostrarForm(true);
  };

  const handleEditar = (disc) => {
    setEditandoId(disc.id);
    setNome(disc.nome);
    setDescricao(disc.descricao || "");
    setMostrarForm(true);
    window.scrollTo(0, 0);
  };

  const guardarDisciplina = async (e) => {
    e.preventDefault();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (editandoId) {
      const { error } = await supabase
        .from("disciplinas")
        .update({ nome, descricao })
        .eq("id", editandoId);

      if (error) alert("Erro ao atualizar: " + error.message);
      else {
        setMostrarForm(false);
        fetchDisciplinas();
      }
    } else {
      const { error } = await supabase
        .from("disciplinas")
        .insert([{ nome, descricao, professor_id: user.id }]);

      if (error) alert("Erro ao criar: " + error.message);
      else {
        setMostrarForm(false);
        fetchDisciplinas();
      }
    }
  };

  const apagarDisciplina = async (id) => {
    const confirmar = window.confirm(
      "Tens a certeza que queres apagar esta disciplina?",
    );
    if (confirmar) {
      const { error } = await supabase
        .from("disciplinas")
        .delete()
        .eq("id", id);

      if (!error) fetchDisciplinas();
      else alert("Erro ao apagar: " + error.message);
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
          <Link to="/dashboard/disciplinas" className="nav-item active">
            <span>📚</span> Minhas Disciplinas
          </Link>
        </nav>
        <button onClick={handleLogout} className="btn-logout">
          Terminar Sessão
        </button>
      </aside>

      <main className="dashboard-content">
        <header className="dashboard-header">
          <div className="header-left">
            <h1>Minhas Disciplinas</h1>
            <p>Gere as tuas turmas e matérias.</p>
          </div>
          <button
            onClick={handleNovaDisciplina}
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
            + Nova Disciplina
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
            <h2>
              {editandoId ? "Editar Disciplina" : "Criar Nova Disciplina"}
            </h2>
            <form
              onSubmit={guardarDisciplina}
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "1rem",
                marginTop: "1rem",
              }}
            >
              <input
                type="text"
                placeholder="Nome da Disciplina (ex: Matemática 12ª Classe)"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                required
                style={{
                  padding: "10px",
                  borderRadius: "6px",
                  border: "1px solid #cbd5e1",
                }}
              />
              <textarea
                placeholder="Breve descrição da disciplina..."
                value={descricao}
                onChange={(e) => setDescricao(e.target.value)}
                style={{
                  padding: "10px",
                  borderRadius: "6px",
                  border: "1px solid #cbd5e1",
                  minHeight: "80px",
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
                  {editandoId ? "Guardar Alterações" : "Criar Disciplina"}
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
          <h2>Lista de Disciplinas</h2>
          {loading ? (
            <p className="empty-state">A carregar...</p>
          ) : disciplinas.length === 0 ? (
            <p className="empty-state">Ainda não criaste nenhuma disciplina.</p>
          ) : (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
                gap: "1rem",
                marginTop: "1rem",
              }}
            >
              {disciplinas.map((disc) => (
                <div
                  key={disc.id}
                  style={{
                    background: "white",
                    padding: "1.5rem",
                    borderRadius: "12px",
                    border: "1px solid #e2e8f0",
                    boxShadow: "0 2px 5px rgba(0,0,0,0.05)",
                    display: "flex",
                    flexDirection: "column",
                  }}
                >
                  <h3 style={{ color: "#0b1c36", marginBottom: "0.5rem" }}>
                    {disc.nome}
                  </h3>
                  <p
                    style={{
                      color: "#64748b",
                      fontSize: "0.9rem",
                      marginBottom: "1.5rem",
                      flex: 1,
                    }}
                  >
                    {disc.descricao || "Sem descrição."}
                  </p>

                  <div
                    style={{
                      display: "flex",
                      gap: "8px",
                      marginBottom: "10px",
                    }}
                  >
                    <button
                      onClick={() => handleEditar(disc)}
                      style={{
                        flex: 1,
                        background: "#eff6ff",
                        color: "#3b82f6",
                        border: "none",
                        padding: "8px",
                        borderRadius: "6px",
                        cursor: "pointer",
                        fontWeight: "bold",
                      }}
                    >
                      ✏️ Editar
                    </button>
                    <button
                      onClick={() => apagarDisciplina(disc.id)}
                      style={{
                        flex: 1,
                        background: "#fef2f2",
                        color: "#ef4444",
                        border: "none",
                        padding: "8px",
                        borderRadius: "6px",
                        cursor: "pointer",
                        fontWeight: "bold",
                      }}
                    >
                      🗑️ Apagar
                    </button>
                  </div>

                  {/* BOTÃO GERIR AULAS - AGORA AZUL */}
                  <button
                    onClick={() => navigate(`/dashboard/aulas/${disc.id}`)}
                    style={{
                      background: "#0b1c36",
                      color: "white",
                      border: "none",
                      padding: "0.6rem 1rem",
                      borderRadius: "6px",
                      cursor: "pointer",
                      fontWeight: "bold",
                      width: "100%",
                      marginTop: "10px",
                    }}
                  >
                    Gerir Aulas
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default DisciplinasProfessor;
