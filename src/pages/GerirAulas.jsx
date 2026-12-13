import { useState, useEffect } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { supabase } from '../services/supabaseClient'
import './Dashboard.css'

function GerirAulas() {
  const { disciplinaId } = useParams()
  const [searchParams] = useSearchParams()
  const temaFiltro = searchParams.get('tema')
  
  const navigate = useNavigate()
  const [aulas, setAulas] = useState([])
  const [temas, setTemas] = useState([])
  const [loading, setLoading] = useState(true)
  
  const [mostrarForm, setMostrarForm] = useState(false)
  const [editandoId, setEditandoId] = useState(null)
  const [titulo, setTitulo] = useState('')
  const [descricao, setDescricao] = useState('')
  const [temaId, setTemaId] = useState('')
  const [videoFile, setVideoFile] = useState(null)
  const [materialFile, setMaterialFile] = useState(null)
  const [uploading, setUploading] = useState(false)

  const handleLogout = async () => {
    await supabase.auth.signOut()
    navigate('/login')
  }

  const fetchDados = async () => {
    // Temas da disciplina
    const { data: temasData } = await supabase
      .from('temas')
      .select('*')
      .eq('disciplina_id', disciplinaId)
    setTemas(temasData || [])

    // Aulas
    let query = supabase
      .from('aulas')
      .select('*, temas(nome)')
      .eq('disciplina_id', disciplinaId)
      .order('created_at', { ascending: false })
    
    if (temaFiltro) {
      query = query.eq('tema_id', temaFiltro)
    }

    const { data: aulasData } = await query
    setAulas(aulasData || [])
    setLoading(false)
  }

  useEffect(() => {
    fetchDados()
  }, [disciplinaId, temaFiltro])

  const abrirFormulario = (aula = null) => {
    if (aula) {
      setEditandoId(aula.id)
      setTitulo(aula.titulo)
      setDescricao(aula.descricao || '')
      setTemaId(aula.tema_id || '')
    } else {
      setEditandoId(null)
      setTitulo('')
      setDescricao('')
      setTemaId(temaFiltro || '')
    }
    setVideoFile(null)
    setMaterialFile(null)
    setMostrarForm(true)
  }

  const guardarAula = async (e) => {
    e.preventDefault()
    setUploading(true)

    let video_url = null
    let material_url = null

    // Upload do vídeo
    if (videoFile) {
      const fileExt = videoFile.name.split('.').pop()
      const fileName = `video-${Math.random()}.${fileExt}`
      const { error } = await supabase.storage.from('materiais').upload(fileName, videoFile)
      if (error) { alert("Erro vídeo: " + error.message); setUploading(false); return; }
      const { data } = supabase.storage.from('materiais').getPublicUrl(fileName)
      video_url = data.publicUrl
    }

    // Upload da ficha
    if (materialFile) {
      const fileExt = materialFile.name.split('.').pop()
      const fileName = `pdf-${Math.random()}.${fileExt}`
      const { error } = await supabase.storage.from('materiais').upload(fileName, materialFile)
      if (error) { alert("Erro ficha: " + error.message); setUploading(false); return; }
      const { data } = supabase.storage.from('materiais').getPublicUrl(fileName)
      material_url = data.publicUrl
    }

    if (editandoId) {
      // Atualizar aula existente
      const updates = { titulo, descricao, tema_id: temaId || null }
      if (video_url) updates.video_url = video_url
      if (material_url) updates.material_url = material_url

      const { error } = await supabase.from('aulas').update(updates).eq('id', editandoId)
      if (error) alert("Erro: " + error.message)
      else {
        setMostrarForm(false)
        fetchDados()
      }
    } else {
      // Criar nova aula
      const { error } = await supabase.from('aulas').insert([{
        disciplina_id: disciplinaId,
        titulo,
        descricao,
        tema_id: temaId || null,
        video_url,
        material_url
      }])
      if (error) alert("Erro: " + error.message)
      else {
        setMostrarForm(false)
        fetchDados()
      }
    }
    setUploading(false)
  }

  const apagarAula = async (id) => {
    if (window.confirm("Apagar esta aula?")) {
      await supabase.from('aulas').delete().eq('id', id)
      fetchDados()
    }
  }

  return (
    <div className="dashboard-layout">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div><h2>NASCER DO SOL</h2><span className="sidebar-subtitle">Explicações</span></div>
        </div>
        <nav className="sidebar-nav">
          <Link to="/dashboard" className="nav-item"><span>🏠</span> Painel Principal</Link>
          <Link to="/dashboard/disciplinas" className="nav-item active"><span>📚</span> Minhas Disciplinas</Link>
        </nav>
        <button onClick={handleLogout} className="btn-logout">Terminar Sessão</button>
      </aside>

      <main className="dashboard-content">
        <header className="dashboard-header">
          <div className="header-left">
            <button onClick={() => navigate(-1)} style={{ background: 'none', border: 'none', color: '#3b82f6', cursor: 'pointer', marginBottom: '10px', fontWeight: 'bold' }}>← Voltar</button>
            <h1>Aulas {temaFiltro ? 'do Tema' : 'da Disciplina'}</h1>
            <p>Gere os vídeos e materiais.</p>
          </div>
          <div style={{ display: 'flex', gap: '10px' }}>
            <button onClick={() => navigate(`/dashboard/temas/${disciplinaId}`)} style={{ background: '#f1f5f9', color: '#0b1c36', padding: '10px 20px', borderRadius: '8px', border: 'none', cursor: 'pointer', fontWeight: 'bold' }}>
              Gerir Temas
            </button>
            <button onClick={() => abrirFormulario()} style={{ background: '#0b1c36', color: 'white', padding: '10px 20px', borderRadius: '8px', border: 'none', cursor: 'pointer', fontWeight: 'bold' }}>
              + Nova Aula
            </button>
          </div>
        </header>

        {mostrarForm && (
          <div className="section-card" style={{ marginBottom: '2rem', background: '#f8fafc', border: '1px solid #e2e8f0' }}>
            <h2>{editandoId ? 'Editar Aula' : 'Criar Nova Aula'}</h2>
            <form onSubmit={guardarAula} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1rem' }}>
              <select value={temaId} onChange={(e) => setTemaId(e.target.value)} style={{ padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}>
                <option value="">Sem Tema</option>
                {temas.map(t => <option key={t.id} value={t.id}>{t.nome}</option>)}
              </select>
              <input type="text" placeholder="Título da Aula" value={titulo} onChange={(e) => setTitulo(e.target.value)} required style={{ padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }} />
              <textarea placeholder="Descrição" value={descricao} onChange={(e) => setDescricao(e.target.value)} style={{ padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', minHeight: '80px' }} />
              
              <div>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#0b1c36' }}>Vídeo (opcional)</label>
                <input type="file" accept="video/*" onChange={(e) => setVideoFile(e.target.files[0])} />
                {editandoId && <p style={{ fontSize: '0.8rem', color: '#64748b' }}>Deixa vazio para manter o vídeo atual.</p>}
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#0b1c36' }}>Ficha/PDF (opcional)</label>
                <input type="file" accept=".pdf,.doc,.docx" onChange={(e) => setMaterialFile(e.target.files[0])} />
                {editandoId && <p style={{ fontSize: '0.8rem', color: '#64748b' }}>Deixa vazio para manter a ficha atual.</p>}
              </div>

              <div style={{ display: 'flex', gap: '10px' }}>
                <button type="submit" disabled={uploading} style={{ background: '#22c55e', color: 'white', padding: '10px 20px', borderRadius: '6px', border: 'none', fontWeight: 'bold', cursor: 'pointer' }}>
                  {uploading ? 'A guardar...' : (editandoId ? 'Guardar Alterações' : 'Criar Aula')}
                </button>
                <button type="button" onClick={() => setMostrarForm(false)} style={{ background: '#e2e8f0', color: '#475569', padding: '10px 20px', borderRadius: '6px', border: 'none', fontWeight: 'bold', cursor: 'pointer' }}>Cancelar</button>
              </div>
            </form>
          </div>
        )}

        <div className="section-card">
          <h2>Lista de Aulas</h2>
          {loading ? <p>A carregar...</p> : aulas.length === 0 ? <p>Nenhuma aula criada.</p> : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1rem' }}>
              {aulas.map(aula => (
                <div key={aula.id} style={{ background: 'white', padding: '1.5rem', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                    <div>
                      {aula.temas && <span style={{ fontSize: '0.75rem', background: '#f1f5f9', padding: '2px 6px', borderRadius: '4px', color: '#64748b', fontWeight: 'bold' }}>{aula.temas.nome}</span>}
                      <h3 style={{ color: '#0b1c36', marginTop: '5px' }}>{aula.titulo}</h3>
                    </div>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button onClick={() => abrirFormulario(aula)} style={{ background: '#eff6ff', color: '#3b82f6', border: 'none', padding: '5px 10px', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>✏️ Editar</button>
                      <button onClick={() => apagarAula(aula.id)} style={{ background: '#fef2f2', color: '#ef4444', border: 'none', padding: '5px 10px', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>🗑️</button>
                    </div>
                  </div>
                  <p style={{ color: '#64748b', fontSize: '0.9rem', marginBottom: '1rem' }}>{aula.descricao}</p>
                  <div style={{ display: 'flex', gap: '10px' }}>
                    {aula.video_url && <span style={{ background: '#eff6ff', color: '#3b82f6', padding: '5px 10px', borderRadius: '6px', fontSize: '0.8rem', fontWeight: 'bold' }}>🎥 Vídeo</span>}
                    {aula.material_url && <span style={{ background: '#f0fdf4', color: '#22c55e', padding: '5px 10px', borderRadius: '6px', fontSize: '0.8rem', fontWeight: 'bold' }}>📄 Ficha</span>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  )
}

export default GerirAulas