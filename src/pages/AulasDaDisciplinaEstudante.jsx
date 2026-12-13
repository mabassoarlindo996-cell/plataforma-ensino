import { useState, useEffect } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { supabase } from '../services/supabaseClient'
import './DashboardEstudante.css'

function AulasDaDisciplinaEstudante() {
  const navigate = useNavigate()
  const { disciplinaId } = useParams()
  const [aulas, setAulas] = useState([])
  const [temas, setTemas] = useState([])
  const [nomeDisciplina, setNomeDisciplina] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchDados = async () => {
      // 1. Nome da disciplina
      const { data: disc } = await supabase.from('disciplinas').select('nome').eq('id', disciplinaId).single()
      if (disc) setNomeDisciplina(disc.nome)

      // 2. Temas da disciplina
      const { data: temasData } = await supabase.from('temas').select('*').eq('disciplina_id', disciplinaId).order('created_at', { ascending: true })
      setTemas(temasData || [])

      // 3. Aulas da disciplina
      const { data: a } = await supabase.from('aulas').select('*').eq('disciplina_id', disciplinaId).order('created_at', { ascending: false })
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

  // Agrupar as aulas por tema
  const aulasPorTema = (temaId) => aulas.filter(a => a.tema_id === temaId)
  const aulasSemTema = aulas.filter(a => !a.tema_id)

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
            <button onClick={() => navigate(-1)} style={{ background: 'none', border: 'none', color: '#3b82f6', cursor: 'pointer', fontWeight: 'bold', padding: 0, marginBottom: '5px' }}>← Voltar</button>
            <h1>Aulas de {nomeDisciplina}</h1>
          </div>
        </header>

        {loading ? <p>A carregar...</p> : (
          <>
            {/* Temas com aulas */}
            {temas.map(tema => {
              const aulasDoTema = aulasPorTema(tema.id)
              if (aulasDoTema.length === 0) return null
              return (
                <div className="section-box" key={tema.id}>
                  <div className="section-header">
                    <h2>📚 {tema.nome}</h2>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    {aulasDoTema.map(aula => (
                      <div key={aula.id} style={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '1.5rem' }}>
                        <h3 style={{ color: '#0b1c36', marginBottom: '0.5rem' }}>{aula.titulo}</h3>
                        <p style={{ color: '#64748b', fontSize: '0.9rem', marginBottom: '1rem' }}>{aula.descricao}</p>
                        <div style={{ display: 'flex', gap: '10px' }}>
                          {aula.video_url && <a href={aula.video_url} target="_blank" rel="noreferrer" style={{ background: '#0b1c36', color: 'white', padding: '8px 15px', borderRadius: '6px', textDecoration: 'none', fontWeight: 'bold' }}>▶ Assistir</a>}
                          {aula.material_url && <button onClick={() => forcarDownload(aula.material_url, `Ficha-${aula.titulo}.pdf`)} style={{ background: '#fef2f2', color: '#ef4444', padding: '8px 15px', borderRadius: '6px', border: '1px solid #fecaca', cursor: 'pointer', fontWeight: 'bold' }}>📄 Baixar Ficha</button>}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )
            })}

            {/* Aulas sem tema */}
            {aulasSemTema.length > 0 && (
              <div className="section-box">
                <div className="section-header"><h2>📄 Outras Aulas</h2></div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {aulasSemTema.map(aula => (
                    <div key={aula.id} style={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '1.5rem' }}>
                      <h3 style={{ color: '#0b1c36', marginBottom: '0.5rem' }}>{aula.titulo}</h3>
                      <p style={{ color: '#64748b', fontSize: '0.9rem', marginBottom: '1rem' }}>{aula.descricao}</p>
                      <div style={{ display: 'flex', gap: '10px' }}>
                        {aula.video_url && <a href={aula.video_url} target="_blank" rel="noreferrer" style={{ background: '#0b1c36', color: 'white', padding: '8px 15px', borderRadius: '6px', textDecoration: 'none', fontWeight: 'bold' }}>▶ Assistir</a>}
                        {aula.material_url && <button onClick={() => forcarDownload(aula.material_url, `Ficha-${aula.titulo}.pdf`)} style={{ background: '#fef2f2', color: '#ef4444', padding: '8px 15px', borderRadius: '6px', border: '1px solid #fecaca', cursor: 'pointer', fontWeight: 'bold' }}>📄 Baixar Ficha</button>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {aulas.length === 0 && (
              <div className="section-box">
                <p style={{ color: '#64748b', textAlign: 'center' }}>Ainda não há aulas publicadas nesta disciplina.</p>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  )
}

export default AulasDaDisciplinaEstudante