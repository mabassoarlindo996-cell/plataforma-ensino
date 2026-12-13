import { useState, useEffect } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { supabase } from '../services/supabaseClient'
import './Dashboard.css'

function GerirTemas() {
  const navigate = useNavigate()
  const { disciplinaId } = useParams()
  const [temas, setTemas] = useState([])
  const [loading, setLoading] = useState(true)
  const [mostrarForm, setMostrarForm] = useState(false)
  const [nome, setNome] = useState('')
  const [editandoId, setEditandoId] = useState(null)

  const handleLogout = async () => {
    await supabase.auth.signOut()
    navigate('/login')
  }

  const fetchTemas = async () => {
    const { data } = await supabase
      .from('temas')
      .select('*')
      .eq('disciplina_id', disciplinaId)
      .order('created_at', { ascending: true })
    setTemas(data || [])
    setLoading(false)
  }

  useEffect(() => {
    fetchTemas()
  }, [disciplinaId])

  const guardarTema = async (e) => {
    e.preventDefault()
    if (editandoId) {
      await supabase.from('temas').update({ nome }).eq('id', editandoId)
    } else {
      await supabase.from('temas').insert([{ nome, disciplina_id: disciplinaId }])
    }
    setMostrarForm(false)
    setNome('')
    setEditandoId(null)
    fetchTemas()
  }

  const editarTema = (tema) => {
    setEditandoId(tema.id)
    setNome(tema.nome)
    setMostrarForm(true)
  }

  const apagarTema = async (id) => {
    if (window.confirm("Apagar este tema? As aulas ligadas a ele ficarão sem tema.")) {
      await supabase.from('temas').delete().eq('id', id)
      fetchTemas()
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
            <h1>Temas da Disciplina</h1>
            <p>Organiza as aulas por temas (ex: Tema 1, Tema 2).</p>
          </div>
          <button onClick={() => { setMostrarForm(true); setNome(''); setEditandoId(null); }} style={{ background: '#0b1c36', color: 'white', padding: '10px 20px', borderRadius: '8px', border: 'none', cursor: 'pointer', fontWeight: 'bold' }}>
            + Novo Tema
          </button>
        </header>

        {mostrarForm && (
          <div className="section-card" style={{ marginBottom: '2rem' }}>
            <h2>{editandoId ? 'Editar Tema' : 'Criar Novo Tema'}</h2>
            <form onSubmit={guardarTema} style={{ display: 'flex', gap: '10px', marginTop: '1rem' }}>
              <input type="text" placeholder="Nome do Tema (ex: Tema 1: Funções)" value={nome} onChange={(e) => setNome(e.target.value)} required style={{ flex: 1, padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }} />
              <button type="submit" style={{ background: '#22c55e', color: 'white', padding: '10px 20px', borderRadius: '6px', border: 'none', fontWeight: 'bold', cursor: 'pointer' }}>Guardar</button>
              <button type="button" onClick={() => setMostrarForm(false)} style={{ background: '#e2e8f0', color: '#475569', padding: '10px 20px', borderRadius: '6px', border: 'none', fontWeight: 'bold', cursor: 'pointer' }}>Cancelar</button>
            </form>
          </div>
        )}

        <div className="section-card">
          <h2>Lista de Temas</h2>
          {loading ? <p>A carregar...</p> : temas.length === 0 ? <p>Nenhum tema criado.</p> : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '1rem' }}>
              {temas.map(tema => (
                <div key={tema.id} style={{ background: 'white', padding: '1rem', borderRadius: '8px', border: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontWeight: 'bold', color: '#0b1c36' }}>{tema.nome}</span>
                  <div style={{ display: 'flex', gap: '10px' }}>
                    <button onClick={() => navigate(`/dashboard/aulas/${disciplinaId}?tema=${tema.id}`)} style={{ background: '#eff6ff', color: '#3b82f6', border: 'none', padding: '5px 10px', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>Ver Aulas</button>
                    <button onClick={() => editarTema(tema)} style={{ background: '#fef3c7', color: '#b45309', border: 'none', padding: '5px 10px', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>✏️</button>
                    <button onClick={() => apagarTema(tema.id)} style={{ background: '#fef2f2', color: '#ef4444', border: 'none', padding: '5px 10px', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>🗑️</button>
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

export default GerirTemas