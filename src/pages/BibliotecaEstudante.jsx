import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../services/supabaseClient'
import './DashboardEstudante.css'

function BibliotecaEstudante() {
  const navigate = useNavigate()
  const [categorias, setCategorias] = useState([])
  const [itens, setItens] = useState([])
  const [catFiltro, setCatFiltro] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchDados = async () => {
      const { data: cats } = await supabase.from('biblioteca_categorias').select('*')
      setCategorias(cats || [])
      setLoading(false)
    }
    fetchDados()
  }, [])

  useEffect(() => {
    const fetchItens = async () => {
      let query = supabase.from('biblioteca_itens').select('*').order('created_at', { ascending: false })
      if (catFiltro) query = query.eq('categoria_id', catFiltro)
      const { data } = await query
      setItens(data || [])
    }
    fetchItens()
  }, [catFiltro])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    navigate('/login')
  }

  const forcarDownload = async (url, nome) => {
    try {
      const response = await fetch(url)
      const blob = await response.blob()
      const link = document.createElement('a')
      link.href = window.URL.createObjectURL(blob)
      link.download = nome
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    } catch (error) {
      alert("Erro ao descarregar.")
    }
  }

  return (
    <div className="student-layout">
      <aside className="student-sidebar">
        <div className="sidebar-brand">
          <span className="brand-icon">🎓</span>
          <h2>NASCER DO SOL</h2>
        </div>
        <nav className="sidebar-nav">
          <Link to="/dashboard-estudante" className="nav-item"><span>🏠</span> Início</Link>
          <Link to="/dashboard-estudante/disciplinas" className="nav-item"><span>📖</span> Minhas Disciplinas</Link>
          <Link to="/dashboard-estudante/enviar-exercicio" className="nav-item"><span>📤</span> Enviar Exercício</Link>
          <Link to="/dashboard-estudante/biblioteca" className="nav-item active"><span>📚</span> Biblioteca</Link>
          <Link to="/dashboard/mensagens" className="nav-item"><span>💬</span> Mensagens</Link>
          <Link to="/dashboard-estudante/configuracoes" className="nav-item"><span>⚙️</span> Configurações</Link>
        </nav>
        <button onClick={handleLogout} className="btn-logout"><span>🚪</span> Terminar Sessão</button>
      </aside>

      <main className="student-content">
        <header className="student-header">
          <div className="header-title">
            <h1>Biblioteca</h1>
          </div>
        </header>

        <div className="section-box">
          <div className="section-header"><h2>Filtrar por Categoria</h2></div>
          <select value={catFiltro} onChange={(e) => setCatFiltro(e.target.value)} style={{ padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', width: '100%', marginBottom: '1rem' }}>
            <option value="">Todas as Categorias</option>
            {categorias.map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}
          </select>
        </div>

        <div className="section-box">
          <div className="section-header"><h2>Livros e Fichas Disponíveis</h2></div>
          {loading ? <p>A carregar...</p> : itens.length === 0 ? <p>Nenhum item disponível.</p> : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {itens.map(item => (
                <div key={item.id} style={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '1.5rem' }}>
                  <h3 style={{ color: '#0b1c36', marginBottom: '0.5rem' }}>{item.titulo}</h3>
                  <p style={{ color: '#64748b', fontSize: '0.9rem', marginBottom: '1rem' }}>{item.descricao}</p>
                  <div style={{ display: 'flex', gap: '10px' }}>
                    <a href={item.ficheiro_url} target="_blank" rel="noreferrer" style={{ background: '#0b1c36', color: 'white', padding: '10px 15px', borderRadius: '6px', textDecoration: 'none', fontWeight: 'bold' }}>👁️ Ver Online</a>
                    <button onClick={() => forcarDownload(item.ficheiro_url, `${item.titulo}.pdf`)} style={{ background: '#f59e0b', color: '#0b1c36', padding: '10px 15px', borderRadius: '6px', border: 'none', cursor: 'pointer', fontWeight: 'bold' }}>⬇️ Baixar</button>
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

export default BibliotecaEstudante