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
  const [naoLidasPorAluno, setNaoLidasPorAluno] = useState({})
  const [mostrarLista, setMostrarLista] = useState(true)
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
          setMostrarLista(false)
        }

        if (profile?.role === 'professor') {
          const { data: alunosData } = await supabase.from('profiles').select('id, full_name').eq('role', 'estudante').eq('status', 'aprovado')
          setAlunos(alunosData || [])
          setMostrarLista(true)

          const { data: naoLidas } = await supabase
            .from('mensagens')
            .select('remetente_id')
            .eq('destinatario_id', user.id)
            .eq('lida', false)
          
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

    if (role === 'professor' && alunoSelecionado) {
      const idsNaoLidas = (data || [])
        .filter(m => m.remetente_id === alunoSelecionado && m.lida === false)
        .map(m => m.id)
      
      if (idsNaoLidas.length > 0) {
        await supabase.from('mensagens').update({ lida: true }).in('id', idsNaoLidas)
        setNaoLidasPorAluno(prev => {
          const novo = { ...prev }
          delete novo[alunoSelecionado]
          return novo
        })
      }
    } else if (role === 'estudante') {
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
    if (!destinatario) return

    setAEnviar(true)
    const { error } = await supabase.from('mensagens').insert([{ remetente_id: user.id, destinatario_id: destinatario, mensagem: texto }])

    if (!error) {
      setTexto('')
      fetchMensagens()
    }
    setAEnviar(false)
  }

  // FUNÇÃO DE APAGAR MENSAGEM
  const apagarMensagem = async (id) => {
    const confirmar = window.confirm("Tens a certeza que queres apagar esta mensagem?")
    if (confirmar) {
      const { error } = await supabase.from('mensagens').delete().eq('id', id)
      if (!error) fetchMensagens()
      else alert("Erro ao apagar: " + error.message)
    }
  }

  const selecionarAluno = (id) => {
    setAlunoSelecionado(id)
    setMostrarLista(false)
  }

  const voltarLista = () => {
    setMostrarLista(true)
    setAlunoSelecionado(null)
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

        <div className="chat-container">
          {role === 'professor' && (
            <div className={`chat-alunos ${!mostrarLista ? 'mobile-hidden' : ''}`}>
              <h3 style={{ color: '#0b1c36', marginBottom: '1rem', fontSize: '1rem' }}>Alunos</h3>
              <ul style={{ listStyle: 'none', padding: 0 }}>
                {alunos.map(a => {
                  const temNaoLidas = naoLidasPorAluno[a.id] > 0;
                  return (
                    <li key={a.id}>
                      <button 
                        onClick={() => selecionarAluno(a.id)} 
                        className={`aluno-item ${alunoSelecionado === a.id ? 'selected' : ''}`}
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

          <div className={`chat-area ${role === 'professor' && mostrarLista ? 'mobile-hidden' : ''}`}>
            {role === 'professor' && !alunoSelecionado ? (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 1, color: '#64748b', padding: '2rem' }}>
                ← Seleciona um aluno para ver a conversa
              </div>
            ) : (
              <>
                {role === 'professor' && (
                  <div className="chat-header-mobile">
                    <button onClick={voltarLista} className="btn-voltar-lista">← Voltar à lista</button>
                    <span style={{ fontWeight: 'bold', color: '#0b1c36' }}>
                      {alunos.find(a => a.id === alunoSelecionado)?.full_name || 'Conversa'}
                    </span>
                  </div>
                )}

                <div className="chat-mensagens">
                  {mensagens.map(msg => (
                    <div key={msg.id} style={{ display: 'flex', justifyContent: msg.remetente_id === user.id ? 'flex-end' : 'flex-start' }}>
                      <div className="chat-balao" style={{ background: msg.remetente_id === user.id ? '#0b1c36' : '#f1f5f9', color: msg.remetente_id === user.id ? 'white' : '#0b1c36', position: 'relative' }}>
                        <p style={{ margin: 0, wordBreak: 'break-word' }}>{msg.mensagem}</p>
                        {msg.anexo_url && (
                          <a href={msg.anexo_url} target="_blank" rel="noreferrer" style={{ display: 'inline-block', marginTop: '8px', background: 'rgba(255,255,255,0.2)', padding: '5px 10px', borderRadius: '6px', color: msg.remetente_id === user.id ? 'white' : '#0b1c36', textDecoration: 'underline', fontWeight: 'bold', fontSize: '0.85rem' }}>
                            📎 Ver Anexo
                          </a>
                        )}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '5px' }}>
                          <span style={{ fontSize: '0.7rem', opacity: 0.7 }}>
                            {new Date(msg.created_at).toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' })}
                          </span>
                          {/* BOTÃO APAGAR - só para quem enviou */}
                          {msg.remetente_id === user.id && (
                            <button 
                              onClick={() => apagarMensagem(msg.id)}
                              style={{ background: 'transparent', border: 'none', color: msg.remetente_id === user.id ? '#fca5a5' : '#ef4444', cursor: 'pointer', fontSize: '0.8rem', marginLeft: '10px' }}>
                              🗑️
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                  <div ref={chatEndRef} />
                </div>

                <form onSubmit={enviarMensagem} className="chat-input-area">
                  <input type="text" placeholder="Escreve a tua mensagem..." value={texto} onChange={(e) => setTexto(e.target.value)} className="chat-input" />
                  <button type="submit" disabled={aEnviar} className="chat-btn-enviar">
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