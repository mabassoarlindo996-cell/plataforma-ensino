import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../services/supabaseClient";
import "./DashboardEstudante.css";

function MinhasDisciplinasEstudante() {
  const navigate = useNavigate();
  const [minhasClasses, setMinhasClasses] = useState([]);
  const [classesDisponiveis, setClassesDisponiveis] = useState([]);
  const [loading, setLoading] = useState(true);
  const [mensagem, setMensagem] = useState(null);

  const fetchDados = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    const { data: todasClasses } = await supabase.from("classes").select("*");

    const { data: inscricoes } = await supabase
      .from("inscricoes")
      .select("*")
      .eq("estudante_id", user.id);

    const listaInscricoes = inscricoes || [];
    const aprovadas = [];
    const disponiveis = [];

    listaInscricoes.forEach((i) => {
      if (i.classe_id && i.status === "aprovado") {
        const classe = todasClasses?.find((c) => c.id === i.classe_id);
        if (classe) aprovadas.push({ ...classe, inscricao_id: i.id });
      }
    });
    (todasClasses || []).forEach((c) => {
      const inscricao = listaInscricoes.find((i) => i.classe_id === c.id);
      if (!inscricao) {
        disponiveis.push({ ...c, estado: "nao_inscrito" });
      } else if (inscricao.status !== "aprovado") {
        disponiveis.push({ ...c, estado: inscricao.status });
      }
    });

    setMinhasClasses(aprovadas);
    setClassesDisponiveis(disponiveis);
    setLoading(false);
  };

  useEffect(() => {
    fetchDados();
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/login");
  };

  const inscrever = async (classeId) => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    setMensagem(null);

    const { error } = await supabase
      .from("inscricoes")
      .insert([{ classe_id: classeId, estudante_id: user.id }]);

    if (error) {
      setMensagem({
        tipo: "erro",
        texto: "Erro ao inscrever: " + error.message,
      });
    } else {
      setMensagem({
        tipo: "sucesso",
        texto: "Inscrição enviada! Aguarda a aprovação do professor.",
      });
      fetchDados();
    }
  };

  const cancelarInscricao = async (inscricaoId) => {
    const confirmar = window.confirm(
      "Tens a certeza que queres cancelar esta inscrição?",
    );
    if (confirmar) {
      const { error } = await supabase
        .from("inscricoes")
        .delete()
        .eq("id", inscricaoId);
      if (!error) fetchDados();
      else alert("Erro: " + error.message);
    }
  };

  return (
    <div className="student-layout">
      <aside className="student-sidebar">
        <div className="sidebar-brand">
          <span className="brand-icon">🎓</span>
          <h2>NASCER DO SOL</h2>
        </div>
        <nav className="sidebar-nav">
          <Link to="/dashboard-estudante" className="nav-item">
            <span>🏠</span> Início
          </Link>
          <Link
            to="/dashboard-estudante/disciplinas"
            className="nav-item active"
          >
            <span>📖</span> Minhas Disciplinas
          </Link>
          <Link to="/dashboard/mensagens" className="nav-item">
            <span>💬</span> Mensagens
          </Link>
          <Link to="/dashboard-estudante/configuracoes" className="nav-item">
            <span>⚙️</span> Configurações
          </Link>
          <Link to="/sobre" className="nav-item">
            <span>ℹ️</span> Sobre
          </Link>
        </nav>
        <button onClick={handleLogout} className="btn-logout">
          <span>🚪</span> Terminar Sessão
        </button>
      </aside>

      <main className="student-content">
        <header className="student-header">
          <div className="header-title">
            <h1>Minhas Classes</h1>
          </div>
        </header>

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

        <div className="section-box">
          <div className="section-header">
            <h2>✅ Classes que frequento</h2>
          </div>
          {loading ? (
            <p style={{ color: "#64748b" }}>A carregar...</p>
          ) : minhasClasses.length === 0 ? (
            <p style={{ color: "#64748b" }}>
              Ainda não estás inscrito em nenhuma classe.
            </p>
          ) : (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))",
                gap: "1rem",
              }}
            >
              {minhasClasses.map((c) => (
                <div
                  key={c.id}
                  style={{
                    background: "white",
                    padding: "1.5rem",
                    borderRadius: "12px",
                    border: "1px solid #e2e8f0",
                  }}
                >
                  <h3 style={{ color: "#0b1c36", marginBottom: "10px" }}>
                    {c.nome}
                  </h3>
                  <p style={{ color: "#64748b", fontSize: "0.9rem" }}>
                    {c.descricao || "Sem descrição."}
                  </p>

                  <div
                    style={{
                      marginTop: "15px",
                      background: "#dcfce7",
                      color: "#166534",
                      padding: "5px 10px",
                      borderRadius: "6px",
                      display: "inline-block",
                      fontSize: "0.8rem",
                      fontWeight: "bold",
                    }}
                  >
                    ✓ Inscrito
                  </div>

                  <button
                    onClick={() =>
                      navigate(`/dashboard-estudante/classe/${c.id}`)
                    }
                    style={{
                      display: "block",
                      marginTop: "10px",
                      background: "#0b1c36",
                      color: "white",
                      border: "none",
                      padding: "10px",
                      borderRadius: "6px",
                      cursor: "pointer",
                      fontWeight: "bold",
                      fontSize: "0.85rem",
                      width: "100%",
                    }}
                  >
                    Aceder à Classe
                  </button>

                  <button
                    onClick={() => cancelarInscricao(c.inscricao_id)}
                    style={{
                      display: "block",
                      marginTop: "10px",
                      background: "#fef2f2",
                      color: "#ef4444",
                      border: "1px solid #fecaca",
                      padding: "8px",
                      borderRadius: "6px",
                      cursor: "pointer",
                      fontWeight: "bold",
                      fontSize: "0.8rem",
                      width: "100%",
                    }}
                  >
                    Cancelar Inscrição
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="section-box">
          <div className="section-header">
            <h2>➕ Classes Disponíveis para Inscrição</h2>
          </div>
          {loading ? (
            <p style={{ color: "#64748b" }}>A carregar...</p>
          ) : classesDisponiveis.length === 0 ? (
            <p style={{ color: "#64748b" }}>
              Não há novas classes para te inscreveres.
            </p>
          ) : (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))",
                gap: "1rem",
              }}
            >
              {classesDisponiveis.map((c) => (
                <div
                  key={c.id}
                  style={{
                    background: "white",
                    padding: "1.5rem",
                    borderRadius: "12px",
                    border: "1px solid #e2e8f0",
                  }}
                >
                  <h3 style={{ color: "#0b1c36", marginBottom: "10px" }}>
                    {c.nome}
                  </h3>
                  <p
                    style={{
                      color: "#64748b",
                      fontSize: "0.9rem",
                      marginBottom: "1rem",
                    }}
                  >
                    {c.descricao || "Sem descrição."}
                  </p>

                  {c.estado === "nao_inscrito" && (
                    <button
                      onClick={() => inscrever(c.id)}
                      style={{
                        background: "#0b1c36",
                        color: "white",
                        border: "none",
                        padding: "10px",
                        borderRadius: "6px",
                        cursor: "pointer",
                        fontWeight: "bold",
                        width: "100%",
                      }}
                    >
                      Inscrever-me
                    </button>
                  )}
                  {c.estado === "pendente" && (
                    <button
                      disabled
                      style={{
                        background: "#fef9c3",
                        color: "#854d0e",
                        border: "none",
                        padding: "10px",
                        borderRadius: "6px",
                        fontWeight: "bold",
                        width: "100%",
                        cursor: "not-allowed",
                      }}
                    >
                      ⏳ À espera de aprovação
                    </button>
                  )}
                  {c.estado === "rejeitado" && (
                    <button
                      disabled
                      style={{
                        background: "#fee2e2",
                        color: "#991b1b",
                        border: "none",
                        padding: "10px",
                        borderRadius: "6px",
                        fontWeight: "bold",
                        width: "100%",
                        cursor: "not-allowed",
                      }}
                    >
                      ❌ Inscrição rejeitada
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default MinhasDisciplinasEstudante;
