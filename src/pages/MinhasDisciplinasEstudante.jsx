import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../services/supabaseClient";
import "./DashboardEstudante.css";

function MinhasDisciplinasEstudante() {
  const navigate = useNavigate();
  const [minhasDisciplinas, setMinhasDisciplinas] = useState([]);
  const [disciplinasDisponiveis, setDisciplinasDisponiveis] = useState([]);
  const [loading, setLoading] = useState(true);
  const [mensagem, setMensagem] = useState(null);

  const fetchDados = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    // 1. Todas as disciplinas criadas pelos professores
    const { data: todasDisciplinas, error: erroDisc } = await supabase
      .from("disciplinas")
      .select("id, nome, descricao, professor_id");

    // 2. As inscrições deste aluno
    const { data: inscricoes } = await supabase
      .from("inscricoes")
      .select("disciplina_id, status")
      .eq("estudante_id", user.id);

    if (erroDisc) console.error(erroDisc);

    const listaInscricoes = inscricoes || [];
    const aprovadas = [];
    const disponiveis = [];

    // Separar as disciplinas
    (todasDisciplinas || []).forEach((disc) => {
      const inscricao = listaInscricoes.find(
        (i) => i.disciplina_id === disc.id,
      );

      if (inscricao && inscricao.status === "aprovado") {
        // Já está aprovado, vai para "Minhas Disciplinas"
        aprovadas.push(disc);
      } else {
        // Se não tem inscrição OU se está pendente, aparece nas disponíveis
        disponiveis.push({
          ...disc,
          estado: inscricao ? inscricao.status : "nao_inscrito",
        });
      }
    });

    setMinhasDisciplinas(aprovadas);
    setDisciplinasDisponiveis(disponiveis);
    setLoading(false);
  };

  useEffect(() => {
    fetchDados();
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/login");
  };

  const inscrever = async (disciplinaId) => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    setMensagem(null);

    const { error } = await supabase
      .from("inscricoes")
      .insert([{ disciplina_id: disciplinaId, estudante_id: user.id }]);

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
      fetchDados(); // Atualiza a lista para mostrar "Pendente"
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
        </nav>
        <button onClick={handleLogout} className="btn-logout">
          <span>🚪</span> Terminar Sessão
        </button>
      </aside>

      <main className="student-content">
        <header className="student-header">
          <div className="header-title">
            <h1>Minhas Disciplinas</h1>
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

        {/* SECÇÃO 1: DISCIPLINAS A FREQUENTAR */}
        <div className="section-box">
          <div className="section-header">
            <h2>✅ Disciplinas que frequento</h2>
          </div>
          {loading ? (
            <p style={{ color: "#64748b" }}>A carregar...</p>
          ) : minhasDisciplinas.length === 0 ? (
            <p style={{ color: "#64748b" }}>
              Ainda não estás inscrito em nenhuma disciplina aprovada.
            </p>
          ) : (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))",
                gap: "1rem",
              }}
            >
              {minhasDisciplinas.map((d) => (
                <div
                  key={d.id}
                  style={{
                    background: "white",
                    padding: "1.5rem",
                    borderRadius: "12px",
                    border: "1px solid #e2e8f0",
                  }}
                >
                  <h3 style={{ color: "#0b1c36", marginBottom: "10px" }}>
                    {d.nome}
                  </h3>
                  <p style={{ color: "#64748b", fontSize: "0.9rem" }}>
                    {d.descricao || "Sem descrição."}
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
                </div>
              ))}
            </div>
          )}
        </div>

        {/* SECÇÃO 2: DISCIPLINAS DISPONÍVEIS */}
        <div className="section-box">
          <div className="section-header">
            <h2>➕ Disciplinas Disponíveis para Inscrição</h2>
          </div>
          {loading ? (
            <p style={{ color: "#64748b" }}>A carregar...</p>
          ) : disciplinasDisponiveis.length === 0 ? (
            <p style={{ color: "#64748b" }}>
              Não há novas disciplinas para te inscreveres.
            </p>
          ) : (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))",
                gap: "1rem",
              }}
            >
              {disciplinasDisponiveis.map((d) => (
                <div
                  key={d.id}
                  style={{
                    background: "white",
                    padding: "1.5rem",
                    borderRadius: "12px",
                    border: "1px solid #e2e8f0",
                  }}
                >
                  <h3 style={{ color: "#0b1c36", marginBottom: "10px" }}>
                    {d.nome}
                  </h3>
                  <p
                    style={{
                      color: "#64748b",
                      fontSize: "0.9rem",
                      marginBottom: "1rem",
                    }}
                  >
                    {d.descricao || "Sem descrição."}
                  </p>

                  {d.estado === "nao_inscrito" && (
                    <button
                      onClick={() => inscrever(d.id)}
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

                  {d.estado === "pendente" && (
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

                  {d.estado === "rejeitado" && (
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
