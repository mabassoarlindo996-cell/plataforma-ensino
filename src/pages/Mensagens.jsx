import { useState, useEffect, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../services/supabaseClient'
import './Dashboard.css'

function Mensagens() {
  const navigate = useNavigate()
  const [user, setUser] = useState(null)
  const [role, setRole] = useState('')
  const [mensagens, setMensagens] = useState([])
  const [texto, setTexto] = useState('')
  const [loading, setLoading] = useState(true)
  const [professorId, setProfessorId] = useState(null)
  const [alunos, setAlunos] = useState([])
  const [alunoSelecionado, setAlunoSelecionado] = useState(null)
  const [aEnviar, setAEnviar] = useState(false)
  const [naoLidasPorAluno, setNaoLidasPorAluno] = useState({}) // NOVO: Contador por aluno
  const chatEndRef = useRef(null)

  useEffect(() => {
    const fetchUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        setUser(user)
        const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
        setRole(profile?.role || '')

        if (profile?.role === 'estudante') {
          const { data: prof } = await supabase.from('profiles').select('id').eq('role', 'professor').limit(1).single()
          if (prof) setProfessorId(prof.id)
        }

        if (profile?.role === 'professor') {
          // Vai buscar os alunos
          const { data: alunosData } = await supabase.from('profiles').select('id, full_name').eq('role', 'estudante').eq('status', 'aprovado')
          setAlunos(alunosData || [])

          // Vai buscar as mensagens não lidas agrupadas por remetente
          const { data: naoLidas } = await supabase
            .from('mensagens')
            .select('remetente_id')
            .eq('destinatario_id', user.id)
            .eq('lida', false)
          
          // Conta quantas mensagens não lidas cada aluno tem
          const contagem = {}
          naoLidas?.forEach(msg => {
            contagem[msg.remetente_id] = (contagem[msg.remetente_id] || 0) + 1
          })
          setNaoLidasPorAluno(contagem)
        }
      }
      setLoading(false)
    }
    fetchUser()
  }, [])

  const fetchMensagens = async () => {
    if (!user) return

    let query = supabase.from('mensagens').select('*, remetente:remetente_id(full_name)').order('created_at', { ascending: true })

    if (role === 'estudante' && professorId) {
      query = query.or(`and(remetente_id.eq.${user.id},destinatario_id.eq.${professorId}),and(remetente_id.eq.${professorId},destinatario_id.eq.${user.id})`)
    } else if (role === 'professor' && alunoSelecionado) {
      query = query.or(`and(remetente_id.eq.${user.id},destinatario_id.eq.${alunoSelecionado}),and(remetente_id.eq.${alunoSelecionado},destinatario_id.eq.${user.id})`)
    } else {
      return
    }

    const { data } = await query
    setMensagens(data || [])
    setTimeout(() => chatEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 100)

    // Se for professor, marca as mensagens do aluno selecionado como lidas
    if (role === 'professor' && alunoSelecionado) {
      const idsNaoLidas = (data || [])
        .filter(m => m.remetente_id === alunoSelecionado && m.lida === false)
        .map(m => m.id)
      
      if (idsNaoLidas.length > 0) {
        await supabase.from('mensagens').update({ lida: true }).in('id', idsNaoLidas)
        
        // Atualiza o badge na lista de alunos
        setNaoLidasPorAluno(prev => {
          const novo = { ...prev }
          delete novo[alunoSelecionado]
          return novo
        })
      }
    } else if (role === 'estudante') {
      // Aluno marca as mensagens do professor como lidas
      const idsNaoLidas = (data || [])
        .filter(m => m.destinatario_id === user.id && m.lida === false)
        .map(m => m.id)
      
      if (idsNaoLidas.length > 0) {
        await supabase.from('mensagens').update({ lida: true }).in('id', idsNaoLidas)
      }
    }
  }

  useEffect(() => {
    fetchMensagens()
    // eslint-disable-next-line
  }, [user, professorId, alunoSelecionado])

  const enviarMensagem = async (e) => {
    e.preventDefault()
    if (aEnviar) return
    if (!texto.trim()) return

    const destinatario = role === 'estudante' ? professorId : alunoSelecionado
    if (!destinatario) {
      alert("Seleciona um aluno primeiro.")
      return
    }

    setAEnviar(true)
    const { error } = await supabase.from('mensagens').insert([{ remetente_id: user.id, destinatario_id: destinatario, mensagem: texto }])

    if (!error) {
      setTexto('')
      fetchMensagens()
    }
    setAEnviar(false)
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    navigate('/login')
  }

  if (loading) return <p style={{ padding: '2rem' }}>A carregar...</p>

  return (
    <div className="dashboard-layout">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div><h2>NASCER DO SOL</h2><span className="sidebar-subtitle">Explicações</span></div>
        </div>
        <nav className="sidebar-nav">
          <Link to={role === 'professor' ? '/dashboard' : '/dashboard-estudante'} className="nav-item"><span>🏠</span> Painel Principal</Link>
          <Link to="/dashboard/mensagens" className="nav-item active"><span>💬</span> Mensagens</Link>
        </nav>
        <button onClick={handleLogout} className="btn-logout">Terminar Sessão</button>
      </aside>

      <main className="dashboard-content">
        <header className="dashboard-header">
          <div className="header-left"><h1>Mensagens</h1><p>Envia as tuas dúvidas ou recebe exercícios.</p></div>
        </header>

        <div style={{ display: 'flex', gap: '1.5rem', height: 'calc(100vh - 150px)' }}>
          {role === 'professor' && (
            <div style={{ width: '280px', background: 'white', borderRadius: '12px', padding: '1rem', overflowY: 'auto' }}>
              <h3 style={{ color: '#0b1c36', marginBottom: '1rem', fontSize: '1rem' }}>Alunos</h3>
              <ul style={{ listStyle: 'none', padding: 0 }}>
                {alunos.map(a => {
                  const temNaoLidas = naoLidasPorAluno[a.id] > 0;
                  return (
                    <li key={a.id}>
                      <button 
                        onClick={() => setAlunoSelecionado(a.id)} 
                        style={{ 
                          width: '100%', 
                          textAlign: 'left', 
                          padding: '10px', 
                          borderRadius: '8px', 
                          border: 'none', 
                          background: alunoSelecionado === a.id ? '#eff6ff' : 'transparent', 
                          color: alunoSelecionado === a.id ? '#2563eb' : '#0b1c36', 
                          fontWeight: 'bold', 
                          cursor: 'pointer', 
                          marginBottom: '5px',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center'
                        }}
                      >
                        <span>{a.full_name}</span>
                        {temNaoLidas && (
                          <span style={{ background: '#ef4444', color: 'white', fontSize: '0.7rem', padding: '2px 6px', borderRadius: '10px', fontWeight: 'bold' }}>
                            {naoLidasPorAluno[a.id]}
                          </span>
                        )}
                      </button>
                    </li>
                  )
                })}
              </ul>
            </div>
          )}

          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: 'white', borderRadius: '12px', overflow: 'hidden' }}>
            {role === 'professor' && !alunoSelecionado ? (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 1, color: '#64748b' }}>
                ← Seleciona um aluno para ver a conversa
              </div>
            ) : (
              <>
                <div style={{ flex: 1, padding: '1.5rem', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {mensagens.map(msg => (
                    <div key={msg.id} style={{ display: 'flex', justifyContent: msg.remetente_id === user.id ? 'flex-end' : 'flex-start' }}>
                      <div style={{ background: msg.remetente_id === user.id ? '#0b1c36' : '#f1f5f9', color: msg.remetente_id === user.id ? 'white' : '#0b1c36', padding: '10px 15px', borderRadius: '12px', maxWidth: '70%' }}>
                        <p style={{ margin: 0 }}>{msg.mensagem}</p>
                        {msg.anexo_url && (
                          <a href={msg.anexo_url} target="_blank" rel="noreferrer" style={{ display: 'inline-block', marginTop: '8px', background: 'rgba(255,255,255,0.2)', padding: '5px 10px', borderRadius: '6px', color: msg.remetente_id === user.id ? 'white' : '#0b1c36', textDecoration: 'underline', fontWeight: 'bold' }}>
                            📎 Ver Anexo
                          </a>
                        )}
                        <span style={{ fontSize: '0.7rem', opacity: 0.7, display: 'block', marginTop: '5px', textAlign: msg.remetente_id === user.id ? 'right' : 'left' }}>
                          {new Date(msg.created_at).toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    </div>
                  ))}
                  <div ref={chatEndRef} />
                </div>

                <form onSubmit={enviarMensagem} style={{ padding: '1rem', borderTop: '1px solid #e2e8f0', display: 'flex', gap: '10px' }}>
                  <input type="text" placeholder="Escreve a tua mensagem..." value={texto} onChange={(e) => setTexto(e.target.value)} style={{ flex: 1, padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1' }} />
                  <button type="submit" disabled={aEnviar} style={{ background: '#0b1c36', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}>
                    {aEnviar ? '...' : 'Enviar'}
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}

export default Mensagens