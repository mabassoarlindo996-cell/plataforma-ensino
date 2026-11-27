import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../services/supabaseClient";
import "./Dashboard.css";

function DashboardProfessor() {
  const navigate = useNavigate();
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/login");
  };

  const fetchStudents = async () => {
    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("role", "estudante");

    if (error) setError(error.message);
    else setStudents(data || []);

    setLoading(false);
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const approveStudent = async (id) => {
    setError(null);
    const { error } = await supabase
      .from("profiles")
      .update({ status: "aprovado" })
      .eq("id", id);

    if (error) setError("Erro ao aprovar: " + error.message);
    else fetchStudents();
  };

  const rejectStudent = async (id) => {
    setError(null);
    const { error } = await supabase
      .from("profiles")
      .update({ status: "rejeitado" })
      .eq("id", id);

    if (error) setError("Erro ao rejeitar: " + error.message);
    else fetchStudents();
  };

  // NOVA FUNÇÃO: Desativar aluno
  const desativarAluno = async (id) => {
    const confirmar = window.confirm(
      "Tens a certeza que queres desativar este aluno?",
    );
    if (confirmar) {
      setError(null);
      const { error } = await supabase
        .from("profiles")
        .update({ status: "inativo" })
        .eq("id", id);

      if (error) setError("Erro ao desativar: " + error.message);
      else fetchStudents();
    }
  };

  // NOVA FUNÇÃO: Ativar aluno (voltar a aprovado)
  const ativarAluno = async (id) => {
    setError(null);
    const { error } = await supabase
      .from("profiles")
      .update({ status: "aprovado" })
      .eq("id", id);

    if (error) setError("Erro ao ativar: " + error.message);
    else fetchStudents();
  };

  // NOVA FUNÇÃO: Eliminar aluno
  const eliminarAluno = async (id) => {
    const confirmar = window.confirm(
      "Tens a certeza que queres ELIMINAR este aluno? Esta ação não pode ser desfeita!",
    );
    if (confirmar) {
      setError(null);
      const { error } = await supabase.from("profiles").delete().eq("id", id);

      if (error) setError("Erro ao eliminar: " + error.message);
      else fetchStudents();
    }
  };

  const totalStudents = students.length;
  const pendingStudents = students.filter(
    (s) => s.status === "pendente",
  ).length;
  const approvedStudents = students.filter(
    (s) => s.status === "aprovado",
  ).length;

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
          <Link to="/dashboard" className="nav-item active">
            <span>🏠</span> Painel Principal
          </Link>
          <Link to="/dashboard/pedidos" className="nav-item">
            <span>📝</span> Pedidos de Acesso
          </Link>
          <Link to="/dashboard/disciplinas" className="nav-item">
            <span>📚</span> Minhas Disciplinas
          </Link>
          <Link to="/dashboard/aulas-vivo-prof" className="nav-item">
            <span>📹</span> Aulas ao Vivo
          </Link>
          <Link to="/dashboard/disciplinas" className="nav-item">
            <span>🎬</span> Aulas Gravadas
          </Link>
          <Link to="/dashboard/mensagens" className="nav-item">
            <span>💬</span> Mensagens
          </Link>
          <Link to="/dashboard/configuracoes" className="nav-item">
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
            <h1>Bem-vindo ao Painel do Professor</h1>
            <p>Aqui está o resumo dos teus estudantes.</p>
          </div>
        </header>

        {error && (
          <div
            style={{
              background: "#fee2e2",
              color: "#991b1b",
              padding: "10px",
              borderRadius: "8px",
              marginBottom: "1rem",
            }}
          >
            {error}
          </div>
        )}

        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon blue">👥</div>
            <div className="stat-info">
              <p className="stat-label">Total de Estudantes</p>
              <h3 className="stat-value">{totalStudents}</h3>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon green">✅</div>
            <div className="stat-info">
              <p className="stat-label">Estudantes Aprovados</p>
              <h3 className="stat-value">{approvedStudents}</h3>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon red">⏳</div>
            <div className="stat-info">
              <p className="stat-label">Pedidos Pendentes</p>
              <h3 className="stat-value">{pendingStudents}</h3>
            </div>
          </div>
        </div>

        <div className="section-card" style={{ marginTop: "2rem" }}>
          <h2>Gestão de Estudantes</h2>
          {loading ? (
            <p className="empty-state">A carregar estudantes...</p>
          ) : students.length === 0 ? (
            <p className="empty-state">
              Ainda não há estudantes registados no sistema.
            </p>
          ) : (
            <div style={{ overflowX: "auto" }}>
              <table
                style={{
                  width: "100%",
                  borderCollapse: "collapse",
                  marginTop: "1rem",
                }}
              >
                <thead>
                  <tr
                    style={{
                      borderBottom: "2px solid #e2e8f0",
                      textAlign: "left",
                      color: "#64748b",
                    }}
                  >
                    <th style={{ padding: "10px" }}>Nome</th>
                    <th style={{ padding: "10px" }}>Estado</th>
                    <th style={{ padding: "10px" }}>Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((student) => (
                    <tr
                      key={student.id}
                      style={{ borderBottom: "1px solid #f1f5f9" }}
                    >
                      <td
                        style={{
                          padding: "10px",
                          color: "#0b1c36",
                          fontWeight: "500",
                        }}
                      >
                        {student.full_name || "Sem nome"}
                      </td>
                      <td style={{ padding: "10px" }}>
                        <span
                          style={{
                            padding: "4px 8px",
                            borderRadius: "12px",
                            fontSize: "0.8rem",
                            background:
                              student.status === "aprovado"
                                ? "#dcfce7"
                                : student.status === "pendente"
                                  ? "#fef9c3"
                                  : student.status === "inativo"
                                    ? "#f1f5f9"
                                    : "#fee2e2",
                            color:
                              student.status === "aprovado"
                                ? "#166534"
                                : student.status === "pendente"
                                  ? "#854d0e"
                                  : student.status === "inativo"
                                    ? "#64748b"
                                    : "#991b1b",
                          }}
                        >
                          {student.status.toUpperCase()}
                        </span>
                      </td>
                      <td style={{ padding: "10px" }}>
                        <div
                          style={{
                            display: "flex",
                            gap: "8px",
                            flexWrap: "wrap",
                          }}
                        >
                          {/* Botões para PENDENTE */}
                          {student.status === "pendente" && (
                            <>
                              <button
                                onClick={() => approveStudent(student.id)}
                                style={{
                                  background: "#22c55e",
                                  color: "white",
                                  border: "none",
                                  padding: "5px 10px",
                                  borderRadius: "4px",
                                  cursor: "pointer",
                                  fontWeight: "bold",
                                  fontSize: "0.8rem",
                                }}
                              >
                                Aprovar
                              </button>
                              <button
                                onClick={() => rejectStudent(student.id)}
                                style={{
                                  background: "#ef4444",
                                  color: "white",
                                  border: "none",
                                  padding: "5px 10px",
                                  borderRadius: "4px",
                                  cursor: "pointer",
                                  fontWeight: "bold",
                                  fontSize: "0.8rem",
                                }}
                              >
                                Rejeitar
                              </button>
                            </>
                          )}

                          {/* Botões para APROVADO */}
                          {student.status === "aprovado" && (
                            <button
                              onClick={() => desativarAluno(student.id)}
                              style={{
                                background: "#f59e0b",
                                color: "white",
                                border: "none",
                                padding: "5px 10px",
                                borderRadius: "4px",
                                cursor: "pointer",
                                fontWeight: "bold",
                                fontSize: "0.8rem",
                              }}
                            >
                              🚫 Desativar
                            </button>
                          )}

                          {/* Botões para INATIVO */}
                          {student.status === "inativo" && (
                            <button
                              onClick={() => ativarAluno(student.id)}
                              style={{
                                background: "#22c55e",
                                color: "white",
                                border: "none",
                                padding: "5px 10px",
                                borderRadius: "4px",
                                cursor: "pointer",
                                fontWeight: "bold",
                                fontSize: "0.8rem",
                              }}
                            >
                              ✅ Ativar
                            </button>
                          )}

                          {/* Botão de ELIMINAR (sempre visível) */}
                          <button
                            onClick={() => eliminarAluno(student.id)}
                            style={{
                              background: "#ef4444",
                              color: "white",
                              border: "none",
                              padding: "5px 10px",
                              borderRadius: "4px",
                              cursor: "pointer",
                              fontWeight: "bold",
                              fontSize: "0.8rem",
                            }}
                          >
                            🗑️ Eliminar
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default DashboardProfessor;
