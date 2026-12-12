import { useState, useEffect } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { supabase } from '../services/supabaseClient'
import './DashboardEstudante.css'

function DisciplinasDaClasseEstudante() {
  const navigate = useNavigate()
  const { classeId } = useParams()
  const [disciplinas, setDisciplinas] = useState([])
  const [nomeClasse, setNomeClasse] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchDados = async () => {
      // 1. Nome da classe
      const { data: classe } = await supabase.from('classes').select('nome').eq('id', classeId).single()
      if (classe) setNomeClasse(classe.nome)

      // 2. Disciplinas dessa classe
      const { data: disc } = await supabase.from('disciplinas').select('*').eq('classe_id', classeId)
      setDisciplinas(disc || [])
      setLoading(false)
    }
    fetchDados()
  }, [classeId])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    navigate('/login')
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
          <Link to="/dashboard-estudante/disciplinas" className="nav-item active"><span>📖</span> Minhas Disciplinas</Link>
          <Link to="/dashboard/mensagens" className="nav-item"><span>💬</span> Mensagens</Link>
          <Link to="/dashboard-estudante/configuracoes" className="nav-item"><span>⚙️</span> Configurações</Link>
          <Link to="/sobre" className="nav-item"><span>ℹ️</span> Sobre</Link>
        </nav>
        <button onClick={handleLogout} className="btn-logout"><span>🚪</span> Terminar Sessão</button>
      </aside>

      <main className="student-content">
        <header className="student-header">
          <div className="header-title">
            <button onClick={() => navigate('/dashboard-estudante/disciplinas')} style={{ background: 'none', border: 'none', color: '#3b82f6', cursor: 'pointer', fontWeight: 'bold', padding: 0, marginBottom: '5px' }}>
              ← Voltar às Classes
            </button>
            <h1>Disciplinas da {nomeClasse}</h1>
          </div>
        </header>

        <div className="section-box">
          {loading ? <p>A carregar...</p> : disciplinas.length === 0 ? <p>Não há disciplinas nesta classe.</p> : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '1rem' }}>
              {disciplinas.map(d => (
                <div key={d.id} style={{ background: 'white', padding: '1.5rem', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                  <h3 style={{ color: '#0b1c36', marginBottom: '10px' }}>{d.nome}</h3>
                  <p style={{ color: '#64748b', fontSize: '0.9rem', marginBottom: '1rem' }}>{d.descricao || 'Sem descrição.'}</p>
                  <button 
                    onClick={() => navigate(`/dashboard-estudante/disciplinas/${d.id}/aulas`)}
                    style={{ background: '#0b1c36', color: 'white', border: 'none', padding: '10px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', width: '100%' }}>
                    Ver Aulas e Materiais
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

export default DisciplinasDaClasseEstudante