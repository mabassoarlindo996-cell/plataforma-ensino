import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../services/supabaseClient'
import './Dashboard.css'

function PedidosAcesso() {
  const navigate = useNavigate()
  const [pedidos, setPedidos] = useState([])
  const [loading, setLoading] = useState(true)
  const [erro, setErro] = useState(null)

  const handleLogout = async () => {
    await supabase.auth.signOut()
    navigate('/login')
  }

  const fetchPedidos = async () => {
    setErro(null)
    const { data: inscricoes, error: erroInsc } = await supabase
      .from('inscricoes')
      .select('*')
      .order('created_at', { ascending: false })

    if (erroInsc) {
      setErro("Erro ao carregar inscrições: " + erroInsc.message)
      setLoading(false)
      return
    }

    const { data: perfis } = await supabase.from('profiles').select('id, full_name')
    const { data: classes } = await supabase.from('classes').select('id, nome')
    const { data: disciplinas } = await supabase.from('disciplinas').select('id, nome')

    const pedidosCompletos = (inscricoes || []).map(i => {
      const perfil = (perfis || []).find(p => p.id === i.estudante_id)
      const classe = (classes || []).find(c => c.id === i.classe_id)
      const disciplina = (disciplinas || []).find(d => d.id === i.disciplina_id)

      return {
        ...i,
        nome_aluno: perfil?.full_name || 'Sem nome',
        nome_classe: classe?.nome || null,
        nome_disciplina: disciplina?.nome || null
      }
    })

    setPedidos(pedidosCompletos)
    setLoading(false)
  }

  useEffect(() => {
    fetchPedidos()
  }, [])

  const aprovarPedido = async (id) => {
    const { error } = await supabase
      .from('inscricoes')
      .update({ status: 'aprovado' })
      .eq('id', id)
    
    if (!error) fetchPedidos()
  }

  const rejeitarPedido = async (id) => {
    const { error } = await supabase
      .from('inscricoes')
      .update({ status: 'rejeitado' })
      .eq('id', id)
    
    if (!error) fetchPedidos()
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
          <Link to="/dashboard/pedidos" className="nav-item active"><span>📝</span> Pedidos de Acesso</Link>
          <Link to="/dashboard/classes" className="nav-item"><span>🏫</span> Minhas Classes</Link>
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
            <h1>Pedidos de Acesso</h1>
            <p>Alunos que pediram para se inscrever nas tuas classes.</p>
          </div>
        </header>

        {erro && <div style={{ background: '#fee2e2', color: '#991b1b', padding: '10px', borderRadius: '8px', marginBottom: '1rem' }}>{erro}</div>}

        <div className="section-card">
          {loading ? (
            <p className="empty-state">A carregar pedidos...</p>
          ) : pedidos.length === 0 ? (
            <p className="empty-state">Ainda não há pedidos de inscrição.</p>
          ) : (
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid #e2e8f0', textAlign: 'left', color: '#64748b' }}>
                  <th style={{ padding: '10px' }}>Aluno</th>
                  <th style={{ padding: '10px' }}>Pedido</th>
                  <th style={{ padding: '10px' }}>Estado</th>
                  <th style={{ padding: '10px' }}>Ações</th>
                </tr>
              </thead>
              <tbody>
                {pedidos.map(pedido => {
                  const nomePedido = pedido.nome_classe 
                    ? `🏫 ${pedido.nome_classe}` 
                    : pedido.nome_disciplina 
                      ? `📚 ${pedido.nome_disciplina}` 
                      : 'Desconhecido';
                  
                  return (
                    <tr key={pedido.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                      <td style={{ padding: '10px' }}>{pedido.nome_aluno}</td>
                      <td style={{ padding: '10px' }}>{nomePedido}</td>
                      <td style={{ padding: '10px' }}>
                        <span style={{ 
                          padding: '4px 8px', borderRadius: '12px', fontSize: '0.8rem',
                          background: pedido.status === 'aprovado' ? '#dcfce7' : pedido.status === 'pendente' ? '#fef9c3' : '#fee2e2',
                          color: pedido.status === 'aprovado' ? '#166534' : pedido.status === 'pendente' ? '#854d0e' : '#991b1b'
                        }}>
                          {pedido.status.toUpperCase()}
                        </span>
                      </td>
                      <td style={{ padding: '10px' }}>
                        {pedido.status === 'pendente' && (
                          <div style={{ display: 'flex', gap: '10px' }}>
                            <button onClick={() => aprovarPedido(pedido.id)} style={{ background: '#22c55e', color: 'white', border: 'none', padding: '5px 10px', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>
                              Aprovar
                            </button>
                            <button onClick={() => rejeitarPedido(pedido.id)} style={{ background: '#ef4444', color: 'white', border: 'none', padding: '5px 10px', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>
                              Rejeitar
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          )}
        </div>
      </main>
    </div>
  )
}

export default PedidosAcesso