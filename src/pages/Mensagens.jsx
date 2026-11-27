import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../services/supabaseClient";
import "./Dashboard.css";

function Mensagens() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [role, setRole] = useState("");
  const [mensagens, setMensagens] = useState([]);
  const [texto, setTexto] = useState("");
  const [loading, setLoading] = useState(true);
  const [professorId, setProfessorId] = useState(null);
  const [alunos, setAlunos] = useState([]);
  const [alunoSelecionado, setAlunoSelecionado] = useState(null);
  const [aEnviar, setAEnviar] = useState(false);
  const chatEndRef = useRef(null);

  useEffect(() => {
    const fetchUser = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) {
        setUser(user);
        const { data: profile } = await supabase
          .from("profiles")
          .select("role")
          .eq("id", user.id)
          .single();
        setRole(profile?.role || "");

        if (profile?.role === "estudante") {
          const { data: prof } = await supabase
            .from("profiles")
            .select("id")
            .eq("role", "professor")
            .limit(1)
            .single();
          if (prof) setProfessorId(prof.id);
        }

        if (profile?.role === "professor") {
          const { data: alunosData } = await supabase
            .from("profiles")
            .select("id, full_name")
            .eq("role", "estudante")
            .eq("status", "aprovado");
          setAlunos(alunosData || []);
        }
      }
      setLoading(false);
    };
    fetchUser();
  }, []);

  const fetchMensagens = async () => {
    if (!user) return;

    let query = supabase
      .from("mensagens")
      .select("*, remetente:remetente_id(full_name)")
      .order("created_at", { ascending: true });

    if (role === "estudante" && professorId) {
      query = query.or(
        `and(remetente_id.eq.${user.id},destinatario_id.eq.${professorId}),and(remetente_id.eq.${professorId},destinatario_id.eq.${user.id})`,
      );
    } else if (role === "professor" && alunoSelecionado) {
      query = query.or(
        `and(remetente_id.eq.${user.id},destinatario_id.eq.${alunoSelecionado}),and(remetente_id.eq.${alunoSelecionado},destinatario_id.eq.${user.id})`,
      );
    } else {
      return;
    }

    const { data } = await query;
    setMensagens(data || []);
    setTimeout(
      () => chatEndRef.current?.scrollIntoView({ behavior: "smooth" }),
      100,
    );
  };

  useEffect(() => {
    fetchMensagens();
    // eslint-disable-next-line
  }, [user, professorId, alunoSelecionado]);

  const enviarMensagem = async (e) => {
    e.preventDefault();
    if (aEnviar) return;
    if (!texto.trim()) return;

    const destinatario = role === "estudante" ? professorId : alunoSelecionado;
    if (!destinatario) {
      alert("Seleciona um aluno primeiro.");
      return;
    }

    setAEnviar(true);

    const { error } = await supabase.from("mensagens").insert([
      {
        remetente_id: user.id,
        destinatario_id: destinatario,
        mensagem: texto,
      },
    ]);

    if (!error) {
      setTexto("");
      fetchMensagens();
    }
    setAEnviar(false);
  };

  const apagarMensagem = async (id) => {
    const confirmar = window.confirm(
      "Tens a certeza que queres apagar esta mensagem?",
    );
    if (confirmar) {
      const { error } = await supabase.from("mensagens").delete().eq("id", id);
      if (!error) fetchMensagens();
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/login");
  };

  if (loading) return <p style={{ padding: "2rem" }}>A carregar...</p>;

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
          <Link
            to={role === "professor" ? "/dashboard" : "/dashboard-estudante"}
            className="nav-item"
          >
            <span>🏠</span> Painel Principal
          </Link>
          <Link to="/dashboard/mensagens" className="nav-item active">
            <span>💬</span> Mensagens
          </Link>
        </nav>
        <button onClick={handleLogout} className="btn-logout">
          Terminar Sessão
        </button>
      </aside>

      <main className="dashboard-content">
        <header className="dashboard-header">
          <div className="header-left">
            <h1>Mensagens</h1>
            <p>Envia as tuas dúvidas ou reclamações.</p>
          </div>
        </header>

        <div
          style={{
            display: "flex",
            gap: "1.5rem",
            height: "calc(100vh - 150px)",
          }}
        >
          {role === "professor" && (
            <div
              style={{
                width: "250px",
                background: "white",
                borderRadius: "12px",
                padding: "1rem",
                boxShadow: "0 2px 10px rgba(0,0,0,0.05)",
                overflowY: "auto",
              }}
            >
              <h3
                style={{
                  color: "#0b1c36",
                  marginBottom: "1rem",
                  fontSize: "1rem",
                }}
              >
                Alunos
              </h3>
              {alunos.length === 0 ? (
                <p style={{ color: "#64748b", fontSize: "0.9rem" }}>
                  Ainda não tens alunos aprovados.
                </p>
              ) : (
                <ul style={{ listStyle: "none", padding: 0 }}>
                  {alunos.map((a) => (
                    <li key={a.id}>
                      <button
                        onClick={() => setAlunoSelecionado(a.id)}
                        style={{
                          width: "100%",
                          textAlign: "left",
                          padding: "10px",
                          borderRadius: "8px",
                          border: "none",
                          background:
                            alunoSelecionado === a.id
                              ? "#eff6ff"
                              : "transparent",
                          color:
                            alunoSelecionado === a.id ? "#2563eb" : "#0b1c36",
                          fontWeight: "bold",
                          cursor: "pointer",
                          marginBottom: "5px",
                        }}
                      >
                        {a.full_name}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          <div
            style={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              background: "white",
              borderRadius: "12px",
              boxShadow: "0 2px 10px rgba(0,0,0,0.05)",
              overflow: "hidden",
            }}
          >
            {role === "professor" && !alunoSelecionado ? (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flex: 1,
                  color: "#64748b",
                }}
              >
                ← Seleciona um aluno à esquerda para começar a conversar.
              </div>
            ) : (
              <>
                <div
                  style={{
                    flex: 1,
                    padding: "1.5rem",
                    overflowY: "auto",
                    display: "flex",
                    flexDirection: "column",
                    gap: "1rem",
                  }}
                >
                  {mensagens.length === 0 ? (
                    <p
                      style={{
                        color: "#64748b",
                        textAlign: "center",
                        marginTop: "2rem",
                      }}
                    >
                      Nenhuma mensagem ainda. Começa a conversa!
                    </p>
                  ) : (
                    mensagens.map((msg) => (
                      <div
                        key={msg.id}
                        style={{
                          display: "flex",
                          justifyContent:
                            msg.remetente_id === user.id
                              ? "flex-end"
                              : "flex-start",
                        }}
                      >
                        <div
                          style={{
                            background:
                              msg.remetente_id === user.id
                                ? "#0b1c36"
                                : "#f1f5f9",
                            color:
                              msg.remetente_id === user.id
                                ? "white"
                                : "#0b1c36",
                            padding: "10px 15px",
                            borderRadius: "12px",
                            maxWidth: "70%",
                            borderBottomRightRadius:
                              msg.remetente_id === user.id ? "4px" : "12px",
                            borderBottomLeftRadius:
                              msg.remetente_id === user.id ? "12px" : "4px",
                            position: "relative",
                          }}
                        >
                          <p style={{ margin: 0, fontSize: "0.95rem" }}>
                            {msg.mensagem}
                          </p>
                          <span
                            style={{
                              fontSize: "0.7rem",
                              opacity: 0.7,
                              display: "block",
                              marginTop: "5px",
                              textAlign:
                                msg.remetente_id === user.id ? "right" : "left",
                            }}
                          >
                            {new Date(msg.created_at).toLocaleTimeString(
                              "pt-PT",
                              { hour: "2-digit", minute: "2-digit" },
                            )}
                          </span>
                          {/* BOTÃO DE APAGAR (só para quem enviou) */}
                          {msg.remetente_id === user.id && (
                            <button
                              onClick={() => apagarMensagem(msg.id)}
                              style={{
                                background: "transparent",
                                border: "none",
                                color:
                                  msg.remetente_id === user.id
                                    ? "#fca5a5"
                                    : "#ef4444",
                                cursor: "pointer",
                                fontSize: "0.8rem",
                                marginLeft: "10px",
                              }}
                            >
                              🗑️
                            </button>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                  <div ref={chatEndRef} />
                </div>

                <form
                  onSubmit={enviarMensagem}
                  style={{
                    padding: "1rem",
                    borderTop: "1px solid #e2e8f0",
                    display: "flex",
                    gap: "10px",
                  }}
                >
                  <input
                    type="text"
                    placeholder="Escreve a tua mensagem..."
                    value={texto}
                    onChange={(e) => setTexto(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        if (texto.trim() && !aEnviar) {
                          enviarMensagem(e);
                        }
                      }
                    }}
                    style={{
                      flex: 1,
                      padding: "10px",
                      borderRadius: "8px",
                      border: "1px solid #cbd5e1",
                      outline: "none",
                    }}
                  />
                  <button
                    type="submit"
                    disabled={aEnviar}
                    style={{
                      background: "#0b1c36",
                      color: "white",
                      border: "none",
                      padding: "10px 20px",
                      borderRadius: "8px",
                      cursor: "pointer",
                      fontWeight: "bold",
                    }}
                  >
                    {aEnviar ? "A enviar..." : "Enviar"}
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

export default Mensagens;
