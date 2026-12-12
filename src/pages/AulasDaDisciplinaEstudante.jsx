import { useState, useEffect } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { supabase } from '../services/supabaseClient'
import './DashboardEstudante.css'

function AulasDaDisciplinaEstudante() {
  const navigate = useNavigate()
  const { disciplinaId } = useParams()
  const [aulas, setAulas] = useState([])
  const [nomeDisciplina, setNomeDisciplina] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchDados = async () => {
      // 1. Nome da disciplina
      const { data: disc } = await supabase.from('disciplinas').select('nome').eq('id', disciplinaId).single()
      if (disc) setNomeDisciplina(disc.nome)

      // 2. Aulas dessa disciplina
      const { data: a } = await supabase
        .from('aulas')
        .select('*')
        .eq('disciplina_id', disciplinaId)
        .order('created_at', { ascending: false })
      setAulas(a || [])
      setLoading(false)
    }
    fetchDados()
  }, [disciplinaId])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    navigate('/login')
  }

  const forcarDownload = async (url, nomeFicheiro) => {
    try {
      const response = await fetch(url)
      const blob = await response.blob()
      const link = document.createElement('a')
      link.href = window.URL.createObjectURL(blob)
      link.download = nomeFicheiro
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
          <Link to="/dashboard/mensagens" className="nav-item"><span>💬</span> Mensagens</Link>
          <Link to="/dashboard-estudante/configuracoes" className="nav-item"><span>⚙️</span> Configurações</Link>
          <Link to="/sobre" className="nav-item"><span>ℹ️</span> Sobre</Link>
        </nav>
        <button onClick={handleLogout} className="btn-logout"><span>🚪</span> Terminar Sessão</button>
      </aside>

      <main className="student-content">
        <header className="student-header">
          <div className="header-title">
            <button onClick={() => navigate(-1)} style={{ background: 'none', border: 'none', color: '#3b82f6', cursor: 'pointer', fontWeight: 'bold', padding: 0, marginBottom: '5px' }}>
              ← Voltar às Disciplinas
            </button>
            <h1>Aulas de {nomeDisciplina}</h1>
          </div>
        </header>

        <div className="section-box">
          {loading ? <p>A carregar...</p> : aulas.length === 0 ? <p>Não há aulas nesta disciplina.</p> : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {aulas.map(aula => (
                <div key={aula.id} style={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '1.5rem' }}>
                  <h3 style={{ color: '#0b1c36', marginBottom: '0.5rem' }}>{aula.titulo}</h3>
                  <p style={{ color: '#64748b', fontSize: '0.9rem', marginBottom: '1rem' }}>{aula.descricao}</p>
                  <div style={{ display: 'flex', gap: '10px' }}>
                    {aula.video_url && (
                      <>
                        <a href={aula.video_url} target="_blank" rel="noreferrer" style={{ background: '#0b1c36', color: 'white', padding: '10px 15px', borderRadius: '8px', textDecoration: 'none', fontWeight: 'bold' }}>▶ Assistir</a>
                        <button onClick={() => forcarDownload(aula.video_url, `Video-${aula.titulo}.mp4`)} style={{ background: '#eff6ff', color: '#3b82f6', padding: '10px 15px', borderRadius: '8px', border: '1px solid #bfdbfe', cursor: 'pointer', fontWeight: 'bold' }}>⬇️ Baixar Vídeo</button>
                      </>
                    )}
                    {aula.material_url && (
                      <button onClick={() => forcarDownload(aula.material_url, `Ficha-${aula.titulo}.pdf`)} style={{ background: '#fef2f2', color: '#ef4444', padding: '10px 15px', borderRadius: '8px', border: '1px solid #fecaca', cursor: 'pointer', fontWeight: 'bold' }}>📄 Baixar Ficha</button>
                    )}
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

export default AulasDaDisciplinaEstudante