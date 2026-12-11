import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../services/supabaseClient'
import './Dashboard.css'

function ClassesProfessor() {
  const navigate = useNavigate()
  const [classes, setClasses] = useState([])
  const [loading, setLoading] = useState(true)
  const [mostrarForm, setMostrarForm] = useState(false)
  
  const [nome, setNome] = useState('')
  const [descricao, setDescricao] = useState('')
  const [editandoId, setEditandoId] = useState(null)

  const handleLogout = async () => {
    await supabase.auth.signOut()
    navigate('/login')
  }

  const fetchClasses = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    const { data, error } = await supabase
      .from('classes')
      .select('*')
      .eq('professor_id', user.id)
      .order('created_at', { ascending: false })

    if (!error) setClasses(data || [])
    setLoading(false)
  }

  useEffect(() => {
    fetchClasses()
  }, [])

  const abrirFormulario = () => {
    setEditandoId(null)
    setNome('')
    setDescricao('')
    setMostrarForm(true)
  }

  const editarClasse = (c) => {
    setEditandoId(c.id)
    setNome(c.nome)
    setDescricao(c.descricao || '')
    setMostrarForm(true)
    window.scrollTo(0, 0)
  }

  const guardarClasse = async (e) => {
    e.preventDefault()
    const { data: { user } } = await supabase.auth.getUser()

    if (editandoId) {
      const { error } = await supabase
        .from('classes')
        .update({ nome, descricao })
        .eq('id', editandoId)
      if (error) alert("Erro: " + error.message)
      else {
        setMostrarForm(false)
        fetchClasses()
      }
    } else {
      const { error } = await supabase
        .from('classes')
        .insert([{ nome, descricao, professor_id: user.id }])
      if (error) alert("Erro: " + error.message)
      else {
        setMostrarForm(false)
        fetchClasses()
      }
    }
  }

  const apagarClasse = async (id) => {
    if (window.confirm("Tens a certeza que queres apagar esta classe? As disciplinas ligadas a ela também serão afetadas.")) {
      const { error } = await supabase.from('classes').delete().eq('id', id)
      if (!error) fetchClasses()
      else alert("Erro: " + error.message)
    }
  }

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
          <Link to="/dashboard" className="nav-item"><span>🏠</span> Painel Principal</Link>
          <Link to="/dashboard/pedidos" className="nav-item"><span>📝</span> Pedidos de Acesso</Link>
          <Link to="/dashboard/classes" className="nav-item active"><span>🏫</span> Minhas Classes</Link>
          <Link to="/dashboard/disciplinas" className="nav-item"><span>📚</span> Minhas Disciplinas</Link>
          <Link to="/dashboard/aulas-vivo-prof" className="nav-item"><span>📹</span> Aulas ao Vivo</Link>
          <Link to="/dashboard/mensagens" className="nav-item"><span>💬</span> Mensagens</Link>
          <Link to="/dashboard/configuracoes" className="nav-item"><span>⚙️</span> Configurações</Link>
        </nav>
        <button onClick={handleLogout} className="btn-logout">Terminar Sessão</button>
      </aside>

      <main className="dashboard-content">
        <header className="dashboard-header">
          <div className="header-left">
            <h1>Minhas Classes</h1>
            <p>Gere as suas turmas (ex: 9ª Classe, 12ª Classe, etc).</p>
          </div>
          <button onClick={abrirFormulario} style={{ background: '#0b1c36', color: 'white', padding: '10px 20px', borderRadius: '8px', border: 'none', cursor: 'pointer', fontWeight: 'bold' }}>
            + Nova Classe
          </button>
        </header>

        {mostrarForm && (
          <div className="section-card" style={{ marginBottom: '2rem', background: '#f8fafc', border: '1px solid #e2e8f0' }}>
            <h2>{editandoId ? 'Editar Classe' : 'Criar Nova Classe'}</h2>
            <form onSubmit={guardarClasse} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1rem' }}>
              <input type="text" placeholder="Nome da Classe (ex: 9ª Classe, 12ª Classe)" value={nome} onChange={(e) => setNome(e.target.value)} required style={{ padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }} />
              <textarea placeholder="Descrição (opcional)" value={descricao} onChange={(e) => setDescricao(e.target.value)} style={{ padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', minHeight: '80px' }} />
              <div style={{ display: 'flex', gap: '10px' }}>
                <button type="submit" style={{ background: '#22c55e', color: 'white', padding: '10px 20px', borderRadius: '6px', border: 'none', fontWeight: 'bold', cursor: 'pointer' }}>
                  {editandoId ? 'Guardar Alterações' : 'Criar Classe'}
                </button>
                <button type="button" onClick={() => setMostrarForm(false)} style={{ background: '#e2e8f0', color: '#475569', padding: '10px 20px', borderRadius: '6px', border: 'none', fontWeight: 'bold', cursor: 'pointer' }}>Cancelar</button>
              </div>
            </form>
          </div>
        )}

        <div className="section-card">
          <h2>Lista de Classes</h2>
          {loading ? (
            <p className="empty-state">A carregar...</p>
          ) : classes.length === 0 ? (
            <p className="empty-state">Ainda não criaste nenhuma classe.</p>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1rem', marginTop: '1rem' }}>
              {classes.map(c => (
                <div key={c.id} style={{ background: 'white', padding: '1.5rem', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 2px 5px rgba(0,0,0,0.05)', display: 'flex', flexDirection: 'column' }}>
                  <h3 style={{ color: '#0b1c36', marginBottom: '0.5rem' }}>{c.nome}</h3>
                  <p style={{ color: '#64748b', fontSize: '0.9rem', marginBottom: '1.5rem', flex: 1 }}>{c.descricao || 'Sem descrição.'}</p>
                  <div style={{ display: 'flex', gap: '8px', marginBottom: '10px' }}>
                    <button onClick={() => editarClasse(c)} style={{ flex: 1, background: '#eff6ff', color: '#3b82f6', border: 'none', padding: '8px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}>✏️ Editar</button>
                    <button onClick={() => apagarClasse(c.id)} style={{ flex: 1, background: '#fef2f2', color: '#ef4444', border: 'none', padding: '8px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}>🗑️ Apagar</button>
                  </div>
                  <button onClick={() => navigate(`/dashboard/disciplinas?classe=${c.id}`)} style={{ background: '#0b1c36', color: 'white', border: 'none', padding: '0.6rem 1rem', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', width: '100%' }}>
                    Ver Disciplinas
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  )
}

export default ClassesProfessor