import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../services/supabaseClient";
import "./Dashboard.css";

function DashboardProfessor() {
  const navigate = useNavigate();
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [menuAberto, setMenuAberto] = useState(false);
  const [naoLidas, setNaoLidas] = useState(0); // Contador de mensagens não lidas

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/login");
  };

  const fetchDados = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    
    // 1. Estudantes
    const { data: studentsData, error: studentsError } = await supabase
      .from("profiles")
      .select("*")
      .eq("role", "estudante");

    if (studentsError) setError(studentsError.message);
    else setStudents(studentsData || []);

    // 2. Contar mensagens não lidas (CORRIGIDO: apenas as não lidas)
    if (user) {
      const { count } = await supabase
        .from('mensagens')
        .select('*', { count: 'exact', head: true })
        .eq('destinatario_id', user.id)
        .eq('lida', false);
      
      setNaoLidas(count || 0);
    }

    setLoading(false);
  };

  useEffect(() => {
    fetchDados();
  }, []);

  const approveStudent = async (id) => {
    setError(null);
    const { error } = await supabase
      .from("profiles")
      .update({ status: "aprovado" })
      .eq("id", id);

    if (error) setError("Erro ao aprovar: " + error.message);
    else fetchDados();
  };

  const rejectStudent = async (id) => {
    setError(null);
    const { error } = await supabase
      .from("profiles")
      .update({ status: "rejeitado" })
      .eq("id", id);

    if (error) setError("Erro ao rejeitar: " + error.message);
    else fetchDados();
  };

  const desativarAluno = async (id) => {
    const confirmar = window.confirm("Tens a certeza que queres desativar este aluno?");
    if (confirmar) {
      setError(null);
      const { error } = await supabase
        .from("profiles")
        .update({ status: "inativo" })
        .eq("id", id);
      if (error) setError("Erro ao desativar: " + error.message);
      else fetchDados();
    }
  };

  const ativarAluno = async (id) => {
    setError(null);
    const { error } = await supabase
      .from("profiles")
      .update({ status: "aprovado" })
      .eq("id", id);
    if (error) setError("Erro ao ativar: " + error.message);
    else fetchDados();
  };

  const eliminarAluno = async (id) => {
    const confirmar = window.confirm("Tens a certeza que queres ELIMINAR este aluno?");
    if (confirmar) {
      setError(null);
      const { error } = await supabase.from("profiles").delete().eq("id", id);
      if (error) setError("Erro ao eliminar: " + error.message);
      else fetchDados();
    }
  };

  const totalStudents = students.length;
  const pendingStudents = students.filter((s) => s.status === "pendente").length;
  const approvedStudents = students.filter((s) => s.status === "aprovado").length;

  return (
    <div className="dashboard-layout">
      <aside className={`sidebar ${menuAberto ? "open" : ""}`}>
        <div className="sidebar-brand">
          <div>
            <h2>NASCER DO SOL</h2>
            <span className="sidebar-subtitle">Explicações</span>
          </div>
        </div>
        <nav className="sidebar-nav">
          <Link to="/dashboard" className="nav-item active" onClick={() => setMenuAberto(false)}><span>🏠</span> Painel Principal</Link>
          <Link to="/dashboard/pedidos" className="nav-item" onClick={() => setMenuAberto(false)}><span>📝</span> Pedidos de Acesso</Link>
          <Link to="/dashboard/classes" className="nav-item" onClick={() => setMenuAberto(false)}><span>🏫</span> Minhas Classes</Link>
          <Link to="/dashboard/disciplinas" className="nav-item" onClick={() => setMenuAberto(false)}><span>📚</span> Minhas Disciplinas</Link>
          <Link to="/dashboard/aulas-vivo-prof" className="nav-item" onClick={() => setMenuAberto(false)}><span>📹</span> Aulas ao Vivo</Link>
          
          {/* BADGE DE MENSAGENS CORRIGIDO */}
          <Link to="/dashboard/mensagens" className="nav-item" onClick={() => setMenuAberto(false)} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span><span>💬</span> Mensagens</span>
            {naoLidas > 0 && (
              <span style={{ background: '#ef4444', color: 'white', fontSize: '0.7rem', padding: '2px 6px', borderRadius: '10px', fontWeight: 'bold' }}>
                {naoLidas}
              </span>
            )}
          </Link>
          
          <Link to="/dashboard/configuracoes" className="nav-item" onClick={() => setMenuAberto(false)}><span>⚙️</span> Configurações</Link>
          <Link to="/sobre" className="nav-item" onClick={() => setMenuAberto(false)}><span>ℹ️</span> Sobre</Link>
        </nav>
        <button onClick={handleLogout} className="btn-logout">Terminar Sessão</button>
      </aside>

      <main className="dashboard-content">
        <header className="dashboard-header">
          <div className="header-left">
            <button className="mobile-menu-btn" onClick={() => setMenuAberto(!menuAberto)}>☰</button>
            <div>
              <h1>Bem-vindo ao Painel do Professor</h1>
              <p>Aqui está o resumo dos teus estudantes.</p>
            </div>
          </div>
        </header>

        {error && <div style={{ background: "#fee2e2", color: "#991b1b", padding: "10px", borderRadius: "8px", marginBottom: "1rem" }}>{error}</div>}

        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon blue">👥</div>
            <div className="stat-info"><p className="stat-label">Total de Estudantes</p><h3 className="stat-value">{totalStudents}</h3></div>
          </div>
          <div className="stat-card">
            <div className="stat-icon green">✅</div>
            <div className="stat-info"><p className="stat-label">Estudantes Aprovados</p><h3 className="stat-value">{approvedStudents}</h3></div>
          </div>
          <div className="stat-card">
            <div className="stat-icon red">⏳</div>
            <div className="stat-info"><p className="stat-label">Pedidos Pendentes</p><h3 className="stat-value">{pendingStudents}</h3></div>
          </div>
        </div>

        <div className="section-card" style={{ marginTop: "2rem" }}>
          <h2>Gestão de Estudantes</h2>
          {loading ? <p className="empty-state">A carregar estudantes...</p> : students.length === 0 ? <p className="empty-state">Ainda não há estudantes registados no sistema.</p> : (
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", marginTop: "1rem" }}>
                <thead>
                  <tr style={{ borderBottom: "2px solid #e2e8f0", textAlign: "left", color: "#64748b" }}>
                    <th style={{ padding: "10px" }}>Nome</th>
                    <th style={{ padding: "10px" }}>Estado</th>
                    <th style={{ padding: "10px" }}>Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((student) => (
                    <tr key={student.id} style={{ borderBottom: "1px solid #f1f5f9" }}>
                      <td style={{ padding: "10px", color: "#0b1c36", fontWeight: "500" }}>{student.full_name || "Sem nome"}</td>
                      <td style={{ padding: "10px" }}>
                        <span style={{ padding: "4px 8px", borderRadius: "12px", fontSize: "0.8rem", background: student.status === "aprovado" ? "#dcfce7" : student.status === "pendente" ? "#fef9c3" : student.status === "inativo" ? "#f1f5f9" : "#fee2e2", color: student.status === "aprovado" ? "#166534" : student.status === "pendente" ? "#854d0e" : student.status === "inativo" ? "#64748b" : "#991b1b" }}>
                          {student.status.toUpperCase()}
                        </span>
                      </td>
                      <td style={{ padding: "10px" }}>
                        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                          {student.status === "pendente" && (
                            <>
                              <button onClick={() => approveStudent(student.id)} style={{ background: "#22c55e", color: "white", border: "none", padding: "5px 10px", borderRadius: "4px", cursor: "pointer", fontWeight: "bold", fontSize: "0.8rem" }}>Aprovar</button>
                              <button onClick={() => rejectStudent(student.id)} style={{ background: "#ef4444", color: "white", border: "none", padding: "5px 10px", borderRadius: "4px", cursor: "pointer", fontWeight: "bold", fontSize: "0.8rem" }}>Rejeitar</button>
                            </>
                          )}
                          {student.status === "aprovado" && (
                            <button onClick={() => desativarAluno(student.id)} style={{ background: "#f59e0b", color: "white", border: "none", padding: "5px 10px", borderRadius: "4px", cursor: "pointer", fontWeight: "bold", fontSize: "0.8rem" }}>🚫 Desativar</button>
                          )}
                          {student.status === "inativo" && (
                            <button onClick={() => ativarAluno(student.id)} style={{ background: "#22c55e", color: "white", border: "none", padding: "5px 10px", borderRadius: "4px", cursor: "pointer", fontWeight: "bold", fontSize: "0.8rem" }}>✅ Ativar</button>
                          )}
                          <button onClick={() => eliminarAluno(student.id)} style={{ background: "#ef4444", color: "white", border: "none", padding: "5px 10px", borderRadius: "4px", cursor: "pointer", fontWeight: "bold", fontSize: "0.8rem" }}>🗑️ Eliminar</button>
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