import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../services/supabaseClient";
import "./Dashboard.css";

function PedidosAcesso() {
  const navigate = useNavigate();
  const [pedidos, setPedidos] = useState([]);
  const [loading, setLoading] = useState(true);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/login");
  };

  const fetchPedidos = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    // Vai buscar as inscrições pendentes que pertencem às disciplinas deste professor
    const { data, error } = await supabase.from("inscricoes").select(`
        id,
        status,
        disciplina_id,
        estudante_id,
        disciplinas (nome, professor_id),
        profiles:estudante_id (full_name)
      `);

    if (!error) {
      // Filtrar apenas as disciplinas deste professor
      const meusPedidos = (data || []).filter(
        (p) => p.disciplinas.professor_id === user.id,
      );
      setPedidos(meusPedidos);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchPedidos();
  }, []);

  const aprovarPedido = async (id) => {
    const { error } = await supabase
      .from("inscricoes")
      .update({ status: "aprovado" })
      .eq("id", id);

    if (!error) fetchPedidos();
  };

  const rejeitarPedido = async (id) => {
    const { error } = await supabase
      .from("inscricoes")
      .update({ status: "rejeitado" })
      .eq("id", id);

    if (!error) fetchPedidos();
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
          <Link to="#" className="nav-item">
            <span>👥</span> Meus Estudantes
          </Link>
          <Link to="/dashboard/pedidos" className="nav-item active">
            <span>📝</span> Pedidos de Acesso
          </Link>
          <Link to="/dashboard/disciplinas" className="nav-item">
            <span>📚</span> Minhas Disciplinas
          </Link>
          <Link to="#" className="nav-item">
            <span>📹</span> Aulas ao Vivo
          </Link>
          <Link to="#" className="nav-item">
            <span>🎬</span> Aulas Gravadas
          </Link>
          <Link to="#" className="nav-item">
            <span>📖</span> Definir Aulas
          </Link>
          <Link to="#" className="nav-item">
            <span>💬</span> Mensagens
          </Link>
          <Link to="#" className="nav-item">
            <span>💻</span> Fórum
          </Link>
          <Link to="#" className="nav-item">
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
            <h1>Pedidos de Acesso</h1>
            <p>Alunos que pediram para se inscrever nas tuas disciplinas.</p>
          </div>
        </header>

        <div className="section-card">
          {loading ? (
            <p className="empty-state">A carregar pedidos...</p>
          ) : pedidos.length === 0 ? (
            <p className="empty-state">Ainda não há pedidos de inscrição.</p>
          ) : (
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr
                  style={{
                    borderBottom: "2px solid #e2e8f0",
                    textAlign: "left",
                    color: "#64748b",
                  }}
                >
                  <th style={{ padding: "10px" }}>Aluno</th>
                  <th style={{ padding: "10px" }}>Disciplina</th>
                  <th style={{ padding: "10px" }}>Estado</th>
                  <th style={{ padding: "10px" }}>Ações</th>
                </tr>
              </thead>
              <tbody>
                {pedidos.map((pedido) => (
                  <tr
                    key={pedido.id}
                    style={{ borderBottom: "1px solid #f1f5f9" }}
                  >
                    <td style={{ padding: "10px" }}>
                      {pedido.profiles?.full_name || "Sem nome"}
                    </td>
                    <td style={{ padding: "10px" }}>
                      {pedido.disciplinas?.nome || "Sem nome"}
                    </td>
                    <td style={{ padding: "10px" }}>
                      <span
                        style={{
                          padding: "4px 8px",
                          borderRadius: "12px",
                          fontSize: "0.8rem",
                          background:
                            pedido.status === "aprovado"
                              ? "#dcfce7"
                              : pedido.status === "pendente"
                                ? "#fef9c3"
                                : "#fee2e2",
                          color:
                            pedido.status === "aprovado"
                              ? "#166534"
                              : pedido.status === "pendente"
                                ? "#854d0e"
                                : "#991b1b",
                        }}
                      >
                        {pedido.status.toUpperCase()}
                      </span>
                    </td>
                    <td style={{ padding: "10px" }}>
                      {pedido.status === "pendente" && (
                        <div style={{ display: "flex", gap: "10px" }}>
                          <button
                            onClick={() => aprovarPedido(pedido.id)}
                            style={{
                              background: "#22c55e",
                              color: "white",
                              border: "none",
                              padding: "5px 10px",
                              borderRadius: "4px",
                              cursor: "pointer",
                              fontWeight: "bold",
                            }}
                          >
                            Aprovar
                          </button>
                          <button
                            onClick={() => rejeitarPedido(pedido.id)}
                            style={{
                              background: "#ef4444",
                              color: "white",
                              border: "none",
                              padding: "5px 10px",
                              borderRadius: "4px",
                              cursor: "pointer",
                              fontWeight: "bold",
                            }}
                          >
                            Rejeitar
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </main>
    </div>
  );
}

export default PedidosAcesso;
