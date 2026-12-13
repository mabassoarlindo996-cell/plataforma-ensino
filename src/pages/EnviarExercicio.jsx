import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../services/supabaseClient'
import './DashboardEstudante.css'

function EnviarExercicio() {
  const navigate = useNavigate()
  const [disciplinas, setDisciplinas] = useState([])
  const [disciplinaId, setDisciplinaId] = useState('')
  const [descricao, setDescricao] = useState('')
  const [ficheiro, setFicheiro] = useState(null)
  const [enviando, setEnviando] = useState(false) // ESTADO PARA BLOQUEAR ENVIO DUPLO
  const [mensagem, setMensagem] = useState(null)
  const [menuAberto, setMenuAberto] = useState(false)

  useEffect(() => {
    const fetchDisciplinas = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      
      const { data: inscricoes } = await supabase
        .from('inscricoes')
        .select('classe_id')
        .eq('estudante_id', user.id)
        .eq('status', 'aprovado')

      const classesIds = inscricoes?.map(i => i.classe_id).filter(id => id) || []

      if (classesIds.length > 0) {
        const { data: discs } = await supabase
          .from('disciplinas')
          .select('id, nome')
          .in('classe_id', classesIds)
        setDisciplinas(discs || [])
      }
    }
    fetchDisciplinas()
  }, [])

  const handleEnviar = async (e) => {
    e.preventDefault()
    
    // VERIFICAÇÃO: Se já estiver a enviar, não faz nada
    if (enviando) return
    
    if (!ficheiro || !disciplinaId) {
      setMensagem({ tipo: 'erro', texto: 'Escolhe a disciplina e o ficheiro.' })
      return
    }

    setEnviando(true)
    setMensagem(null)

    // 1. Upload do ficheiro
    const fileExt = ficheiro.name.split('.').pop()
    const fileName = `exercicio-${Math.random()}.${fileExt}`
    const { error: uploadError } = await supabase.storage
      .from('materiais')
      .upload(fileName, ficheiro)

    if (uploadError) {
      setMensagem({ tipo: 'erro', texto: 'Erro ao enviar ficheiro: ' + uploadError.message })
      setEnviando(false)
      return
    }

    const { data: urlData } = supabase.storage.from('materiais').getPublicUrl(fileName)
    const { data: { user } } = await supabase.auth.getUser()
    
    // 2. Guardar na tabela de envios
    const { error: insertError } = await supabase.from('envios_exercicios').insert([{
      estudante_id: user.id,
      disciplina_id: disciplinaId,
      descricao: descricao,
      ficheiro_url: urlData.publicUrl
    }])

    if (insertError) {
      setMensagem({ tipo: 'erro', texto: 'Erro ao registar envio: ' + insertError.message })
    } else {
      // 3. Enviar mensagem ao professor
      const { data: professor } = await supabase.from('profiles').select('id').eq('role', 'professor').limit(1).single()
      
      if (professor) {
        await supabase.from('mensagens').insert([{
          remetente_id: user.id,
          destinatario_id: professor.id,
          mensagem: `Enviei um exercício resolvido. ${descricao || ''}`,
          anexo_url: urlData.publicUrl
        }])
      }

      setMensagem({ tipo: 'sucesso', texto: 'Exercício enviado com sucesso!' })
      setFicheiro(null)
      setDescricao('')
      setDisciplinaId('')
    }
    setEnviando(false)
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    navigate('/login')
  }

  return (
    <div className="student-layout">
      <aside className={`student-sidebar ${menuAberto ? 'open' : ''}`}>
        <div className="sidebar-brand">
          <span className="brand-icon">🎓</span>
          <h2>NASCER DO SOL</h2>
        </div>
        <nav className="sidebar-nav">
          <Link to="/dashboard-estudante" className="nav-item" onClick={() => setMenuAberto(false)}><span>🏠</span> Início</Link>
          <Link to="/dashboard-estudante/disciplinas" className="nav-item" onClick={() => setMenuAberto(false)}><span>📖</span> Minhas Disciplinas</Link>
          <Link to="/dashboard-estudante/enviar-exercicio" className="nav-item active" onClick={() => setMenuAberto(false)}><span>📤</span> Enviar Exercício</Link>
          <Link to="/dashboard/mensagens" className="nav-item" onClick={() => setMenuAberto(false)}><span>💬</span> Mensagens</Link>
        </nav>
        <button onClick={handleLogout} className="btn-logout"><span>🚪</span> Terminar Sessão</button>
      </aside>

      <main className="student-content">
        <header className="student-header">
          <div className="header-title">
            <button className="mobile-menu-btn" onClick={() => setMenuAberto(!menuAberto)}>☰</button>
            <h1>Enviar Exercício Resolvido</h1>
          </div>
        </header>

        <div className="section-box">
          <form onSubmit={handleEnviar} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {mensagem && (
              <div style={{ padding: '1rem', borderRadius: '8px', background: mensagem.tipo === 'erro' ? '#fee2e2' : '#dcfce7', color: mensagem.tipo === 'erro' ? '#991b1b' : '#166534', fontWeight: 'bold' }}>
                {mensagem.texto}
              </div>
            )}

            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold', color: '#0b1c36' }}>Disciplina</label>
              <select 
                value={disciplinaId} 
                onChange={(e) => setDisciplinaId(e.target.value)} 
                required 
                style={{ 
                  width: '100%', 
                  padding: '12px', 
                  borderRadius: '8px', 
                  border: '1px solid #cbd5e1',
                  backgroundColor: 'white',
                  fontSize: '1rem',
                  color: '#0b1c36'
                }}
              >
                <option value="">Seleciona a Disciplina</option>
                {disciplinas.map(d => <option key={d.id} value={d.id}>{d.nome}</option>)}
              </select>
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold', color: '#0b1c36' }}>Fotografia ou PDF do Exercício</label>
              <input type="file" accept="image/*,.pdf" onChange={(e) => setFicheiro(e.target.files[0])} required style={{ padding: '10px', border: '1px dashed #cbd5e1', borderRadius: '8px', width: '100%' }} />
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold', color: '#0b1c36' }}>Descrição (opcional)</label>
              <textarea placeholder="Ex: Ficha 1, exercícios 1 ao 5" value={descricao} onChange={(e) => setDescricao(e.target.value)} style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', minHeight: '80px' }} />
            </div>

            <button 
              type="submit" 
              disabled={enviando} 
              style={{ 
                background: enviando ? '#94a3b8' : '#0b1c36', // Muda de cor quando está a enviar
                color: 'white', 
                padding: '1rem', 
                borderRadius: '8px', 
                border: 'none', 
                fontWeight: 'bold', 
                cursor: enviando ? 'not-allowed' : 'pointer', // Bloqueia o cursor
                fontSize: '1rem' 
              }}
            >
              {enviando ? 'A enviar... Por favor espera.' : 'Enviar Exercício'}
            </button>
          </form>
        </div>
      </main>
    </div>
  )
}

export default EnviarExercicio