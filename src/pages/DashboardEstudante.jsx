import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../services/supabaseClient";
import "./DashboardEstudante.css";

function DashboardEstudante() {
  const navigate = useNavigate();
  const [nomeAluno, setNomeAluno] = useState("Estudante");
  const [disciplinas, setDisciplinas] = useState([]);
  const [aulas, setAulas] = useState([]);
  const [aulasAoVivo, setAulasAoVivo] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDados = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("full_name")
          .eq("id", user.id)
          .single();
        if (profile) setNomeAluno(profile.full_name);

        const { data: inscricoes } = await supabase
          .from("inscricoes")
          .select("disciplina_id, status, disciplinas(nome)")
          .eq("estudante_id", user.id)
          .eq("status", "aprovado");

        const discAprovadas =
          inscricoes?.map((i) => ({
            id: i.disciplina_id,
            nome: i.disciplinas.nome,
          })) || [];
        setDisciplinas(discAprovadas);

        if (discAprovadas.length > 0) {
          const ids = discAprovadas.map((d) => d.id);

          const { data: aulasData } = await supabase
            .from("aulas")
            .select("*, disciplinas(nome)")
            .in("disciplina_id", ids)
            .order("created_at", { ascending: false });
          setAulas(aulasData || []);

          const { data: aoVivoData } = await supabase
            .from("aulas_ao_vivo")
            .select("*, disciplinas(nome)")
            .in("disciplina_id", ids)
            .order("data_hora", { ascending: true });
          setAulasAoVivo(aoVivoData || []);
        }
      }
      setLoading(false);
    };
    fetchDados();
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/login");
  };

  const forcarDownload = async (url, nomeFicheiro) => {
    try {
      const response = await fetch(url);
      const blob = await response.blob();
      const link = document.createElement("a");
      link.href = window.URL.createObjectURL(blob);
      link.download = nomeFicheiro;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      alert("Erro ao descarregar o ficheiro. Tenta novamente.");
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
          <Link to="/dashboard-estudante" className="nav-item active">
            <span>🏠</span> Início
          </Link>
          <Link to="/dashboard-estudante/disciplinas" className="nav-item">
            <span>📖</span> Minhas Disciplinas
          </Link>
          <Link to="/dashboard/mensagens" className="nav-item">
            <span>💬</span> Mensagens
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
            <h1>Painel do Estudante</h1>
          </div>
          <div className="user-info">
            <span className="user-name">
              {loading ? "A carregar..." : nomeAluno}
            </span>
            <div className="avatar">{nomeAluno.charAt(0).toUpperCase()}</div>
          </div>
        </header>

        <div className="top-stats">
          <div className="stat-box">
            <div className="stat-icon blue">📖</div>
            <div>
              <h3>{disciplinas.length}</h3>
              <p>Disciplinas</p>
            </div>
          </div>
          <div className="stat-box">
            <div className="stat-icon green">🎥</div>
            <div>
              <h3>{aulasAoVivo.length}</h3>
              <p>Aulas ao Vivo Agendadas</p>
            </div>
          </div>
        </div>

        {/* SECÇÃO DE AULAS AO VIVO */}
        <div className="section-box">
          <div className="section-header">
            <h2>📹 Próximas Aulas ao Vivo</h2>
          </div>
          {aulasAoVivo.length === 0 ? (
            <p style={{ color: "#64748b" }}>
              Ainda não há aulas ao vivo agendadas.
            </p>
          ) : (
            <div
              style={{ display: "flex", flexDirection: "column", gap: "1rem" }}
            >
              {aulasAoVivo.map((aula) => (
                <div
                  key={aula.id}
                  style={{
                    background: "white",
                    border: "1px solid #e2e8f0",
                    borderRadius: "12px",
                    padding: "1.5rem",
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
                  <a
                    href={aula.link_reuniao}
                    target="_blank"
                    rel="noreferrer"
                    style={{
                      background: "#0b1c36",
                      color: "white",
                      padding: "10px 20px",
                      borderRadius: "8px",
                      textDecoration: "none",
                      fontWeight: "bold",
                    }}
                  >
                    ▶ Entrar na Aula
                  </a>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* SECÇÃO DE AULAS GRAVADAS E MATERIAIS */}
        <div className="section-box">
          <div className="section-header">
            <h2>🎥 Últimas Aulas e Materiais</h2>
          </div>
          {loading ? (
            <p style={{ color: "#64748b" }}>A carregar aulas...</p>
          ) : aulas.length === 0 ? (
            <p style={{ color: "#64748b" }}>Ainda não há aulas publicadas.</p>
          ) : (
            <div
              style={{ display: "flex", flexDirection: "column", gap: "1rem" }}
            >
              {aulas.map((aula) => (
                <div
                  key={aula.id}
                  style={{
                    background: "white",
                    border: "1px solid #e2e8f0",
                    borderRadius: "12px",
                    padding: "1.5rem",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <div>
                    <span
                      style={{
                        fontSize: "0.8rem",
                        background: "#f1f5f9",
                        padding: "4px 8px",
                        borderRadius: "4px",
                        color: "#64748b",
                        fontWeight: "bold",
                      }}
                    >
                      {aula.disciplinas?.nome}
                    </span>
                    <h3 style={{ color: "#0b1c36", marginTop: "10px" }}>
                      {aula.titulo}
                    </h3>
                    <p
                      style={{
                        color: "#64748b",
                        fontSize: "0.9rem",
                        marginTop: "5px",
                      }}
                    >
                      {aula.descricao}
                    </p>
                  </div>
                  <div
                    style={{
                      display: "flex",
                      gap: "10px",
                      flexWrap: "wrap",
                      justifyContent: "flex-end",
                    }}
                  >
                    {aula.video_url && (
                      <>
                        <a
                          href={aula.video_url}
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
                          ▶ Assistir
                        </a>
                        <button
                          onClick={() =>
                            forcarDownload(
                              aula.video_url,
                              `Video-${aula.titulo}.mp4`,
                            )
                          }
                          style={{
                            background: "#eff6ff",
                            color: "#3b82f6",
                            padding: "10px 15px",
                            borderRadius: "8px",
                            border: "1px solid #bfdbfe",
                            cursor: "pointer",
                            fontWeight: "bold",
                          }}
                        >
                          ⬇️ Baixar Vídeo
                        </button>
                      </>
                    )}
                    {aula.material_url && (
                      <button
                        onClick={() =>
                          forcarDownload(
                            aula.material_url,
                            `Ficha-${aula.titulo}.pdf`,
                          )
                        }
                        style={{
                          background: "#fef2f2",
                          color: "#ef4444",
                          padding: "10px 15px",
                          borderRadius: "8px",
                          border: "1px solid #fecaca",
                          cursor: "pointer",
                          fontWeight: "bold",
                        }}
                      >
                        📄 Baixar Ficha
                      </button>
                    )}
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

export default DashboardEstudante;
