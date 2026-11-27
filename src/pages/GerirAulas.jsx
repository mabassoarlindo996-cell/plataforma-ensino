import { useState, useEffect } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { supabase } from "../services/supabaseClient";
import "./Dashboard.css";

function GerirAulas() {
  const { disciplinaId } = useParams();
  const navigate = useNavigate();
  const [aulas, setAulas] = useState([]);
  const [loading, setLoading] = useState(true);

  const [mostrarForm, setMostrarForm] = useState(false);
  const [titulo, setTitulo] = useState("");
  const [descricao, setDescricao] = useState("");
  const [videoFile, setVideoFile] = useState(null);
  const [materialFile, setMaterialFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/login");
  };

  const fetchAulas = async () => {
    const { data, error } = await supabase
      .from("aulas")
      .select("*")
      .eq("disciplina_id", disciplinaId)
      .order("created_at", { ascending: false });

    if (!error) setAulas(data || []);
    setLoading(false);
  };

  useEffect(() => {
    fetchAulas();
  }, [disciplinaId]);

  const criarAula = async (e) => {
    e.preventDefault();
    setUploading(true);

    let video_url = null;
    let material_url = null;

    if (videoFile) {
      const fileExt = videoFile.name.split(".").pop();
      const fileName = `video-${Math.random()}.${fileExt}`;
      const { error: uploadError } = await supabase.storage
        .from("materiais")
        .upload(fileName, videoFile);
      if (uploadError) {
        alert("Erro no vídeo: " + uploadError.message);
        setUploading(false);
        return;
      }
      const { data: urlData } = supabase.storage
        .from("materiais")
        .getPublicUrl(fileName);
      video_url = urlData.publicUrl;
    }

    if (materialFile) {
      const fileExt = materialFile.name.split(".").pop();
      const fileName = `pdf-${Math.random()}.${fileExt}`;
      const { error: uploadError } = await supabase.storage
        .from("materiais")
        .upload(fileName, materialFile);
      if (uploadError) {
        alert("Erro no material: " + uploadError.message);
        setUploading(false);
        return;
      }
      const { data: urlData } = supabase.storage
        .from("materiais")
        .getPublicUrl(fileName);
      material_url = urlData.publicUrl;
    }

    const { error } = await supabase.from("aulas").insert([
      {
        disciplina_id: disciplinaId,
        titulo,
        descricao,
        video_url,
        material_url,
      },
    ]);

    if (error) alert("Erro ao guardar: " + error.message);
    else {
      setMostrarForm(false);
      setTitulo("");
      setDescricao("");
      setVideoFile(null);
      setMaterialFile(null);
      fetchAulas();
    }
    setUploading(false);
  };

  const apagarAula = async (id) => {
    const confirmar = window.confirm(
      "Tens a certeza que queres apagar esta aula?",
    );
    if (confirmar) {
      const { error } = await supabase.from("aulas").delete().eq("id", id);
      if (!error) fetchAulas();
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
            <button
              onClick={() => navigate("/dashboard/disciplinas")}
              style={{
                background: "none",
                border: "none",
                color: "#3b82f6",
                cursor: "pointer",
                marginBottom: "10px",
                fontWeight: "bold",
                padding: 0,
              }}
            >
              ← Voltar às Disciplinas
            </button>
            <h1>Aulas da Disciplina</h1>
            <p>Gere os vídeos e materiais de estudo.</p>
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
            + Nova Aula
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
            <h2>Adicionar Aula</h2>
            <form
              onSubmit={criarAula}
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "1rem",
                marginTop: "1rem",
              }}
            >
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
              <textarea
                placeholder="Descrição da aula..."
                value={descricao}
                onChange={(e) => setDescricao(e.target.value)}
                style={{
                  padding: "10px",
                  borderRadius: "6px",
                  border: "1px solid #cbd5e1",
                  minHeight: "80px",
                }}
              />
              <div>
                <label
                  style={{
                    display: "block",
                    marginBottom: "5px",
                    fontWeight: "bold",
                    color: "#0b1c36",
                  }}
                >
                  Vídeo da Aula (opcional)
                </label>
                <input
                  type="file"
                  accept="video/*"
                  onChange={(e) => setVideoFile(e.target.files[0])}
                />
              </div>
              <div>
                <label
                  style={{
                    display: "block",
                    marginBottom: "5px",
                    fontWeight: "bold",
                    color: "#0b1c36",
                  }}
                >
                  Ficha de Exercícios / PDF (opcional)
                </label>
                <input
                  type="file"
                  accept=".pdf,.doc,.docx"
                  onChange={(e) => setMaterialFile(e.target.files[0])}
                />
              </div>
              <div style={{ display: "flex", gap: "10px" }}>
                <button
                  type="submit"
                  disabled={uploading}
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
                  {uploading ? "A carregar..." : "Guardar Aula"}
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
          <h2>Lista de Aulas</h2>
          {loading ? (
            <p className="empty-state">A carregar...</p>
          ) : aulas.length === 0 ? (
            <p className="empty-state">
              Ainda não criaste nenhuma aula para esta disciplina.
            </p>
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
                    boxShadow: "0 2px 5px rgba(0,0,0,0.05)",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "flex-start",
                    }}
                  >
                    <div>
                      <h3 style={{ color: "#0b1c36", marginBottom: "0.5rem" }}>
                        {aula.titulo}
                      </h3>
                      <p
                        style={{
                          color: "#64748b",
                          fontSize: "0.9rem",
                          marginBottom: "1rem",
                        }}
                      >
                        {aula.descricao}
                      </p>
                    </div>
                    <button
                      onClick={() => apagarAula(aula.id)}
                      style={{
                        background: "#fef2f2",
                        color: "#ef4444",
                        border: "1px solid #fecaca",
                        padding: "8px 12px",
                        borderRadius: "6px",
                        cursor: "pointer",
                        fontWeight: "bold",
                      }}
                    >
                      🗑️ Apagar
                    </button>
                  </div>

                  <div style={{ display: "flex", gap: "10px" }}>
                    {aula.video_url && (
                      <span
                        style={{
                          background: "#eff6ff",
                          color: "#3b82f6",
                          padding: "5px 10px",
                          borderRadius: "6px",
                          fontSize: "0.8rem",
                          fontWeight: "bold",
                        }}
                      >
                        🎥 Vídeo carregado
                      </span>
                    )}
                    {aula.material_url && (
                      <span
                        style={{
                          background: "#f0fdf4",
                          color: "#22c55e",
                          padding: "5px 10px",
                          borderRadius: "6px",
                          fontSize: "0.8rem",
                          fontWeight: "bold",
                        }}
                      >
                        📄 Ficha carregada
                      </span>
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

export default GerirAulas;
