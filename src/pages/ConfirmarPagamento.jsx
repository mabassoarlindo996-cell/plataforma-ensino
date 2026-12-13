import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../services/supabaseClient'
import './Login.css'

function ConfirmarPagamento() {
  const navigate = useNavigate()
  const [nome, setNome] = useState('')
  const [mensagem, setMensagem] = useState('')
  const [enviado, setEnviado] = useState(false)
  const [erro, setErro] = useState(null)
  const [professorId, setProfessorId] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchProfessor = async () => {
      const { data: prof } = await supabase
        .from('profiles')
        .select('id')
        .eq('role', 'professor')
        .limit(1)
        .single()
      
      if (prof) setProfessorId(prof.id)
      setLoading(false)
    }
    fetchProfessor()
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setErro(null)

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      setErro("Precisas de estar logado para enviar a mensagem.")
      return
    }

    if (!professorId) {
      setErro("Erro ao encontrar o professor. Tenta novamente.")
      return
    }

    const { error } = await supabase.from('mensagens').insert([{
      remetente_id: user.id,
      destinatario_id: professorId,
      mensagem: `Nome: ${nome}\nComprovativo: ${mensagem}\nValor: 25 MTS`
    }])

    if (error) {
      setErro("Erro ao enviar: " + error.message)
    } else {
      setEnviado(true)
    }
  }

  return (
    <div className="login-wrapper">
      <div className="login-left">
        <div className="brand">
          <span className="brand-icon">🎓</span>
          <h1>NASCER DO SOL</h1>
        </div>
        <div className="quote-box">
          <h2>"Estás a um passo de começar a aprender."</h2>
          <p>Faz o pagamento e envia o comprovativo.</p>
        </div>
      </div>

      <div className="login-right">
        <div className="login-card">
          {enviado ? (
            <div style={{ textAlign: 'center', padding: '2rem' }}>
              <h2 style={{ color: '#22c55e' }}>✅ Mensagem enviada!</h2>
              <p style={{ color: '#64748b', marginTop: '1rem' }}>
                O professor vai confirmar o teu pagamento e aprovar o teu acesso em breve.
              </p>
              <Link to="/login" style={{ display: 'block', marginTop: '2rem', background: '#0b1c36', color: 'white', padding: '10px', borderRadius: '6px', textDecoration: 'none', fontWeight: 'bold' }}>
                Ir para o Login
              </Link>
            </div>
          ) : (
            <>
              <h2>Confirmar Pagamento</h2>
              <p className="subtitle">Faz o pagamento e envia-nos o comprovativo.</p>

              {erro && <div style={{ background: '#fee2e2', color: '#991b1b', padding: '10px', borderRadius: '8px', marginBottom: '1rem' }}>{erro}</div>}

              {/* Dados de Pagamento com o Valor destacado */}
              <div style={{ background: '#f8fafc', padding: '1.5rem', borderRadius: '12px', marginBottom: '1.5rem', border: '1px solid #e2e8f0' }}>
                <h3 style={{ color: '#0b1c36', fontSize: '1rem', marginBottom: '1rem' }}>📱 Dados para Pagamento</h3>
                
                <div style={{ background: '#fef3c7', border: '1px solid #f59e0b', padding: '10px', borderRadius: '8px', textAlign: 'center', marginBottom: '1rem' }}>
                  <p style={{ margin: 0, fontSize: '0.9rem', color: '#92400e' }}>Valor da Taxa de Inscrição</p>
                  <h2 style={{ margin: 0, color: '#b45309', fontSize: '1.8rem' }}>25 MTS</h2>
                </div>

                <p style={{ marginBottom: '0.5rem' }}><strong>M-Pesa:</strong> 84 247 1392</p>
                <p style={{ marginBottom: '0.5rem' }}><strong>e-Mola:</strong> 86 988 2374</p>
                <p><strong>Nome:</strong> Sérgio Elimone Mabasso</p>
              </div>

              <form onSubmit={handleSubmit} className="login-form">
                <div className="input-field">
                  <span className="input-icon">👤</span>
                  <input 
                    type="text" 
                    placeholder="O teu nome completo" 
                    value={nome}
                    onChange={(e) => setNome(e.target.value)}
                    required
                  />
                </div>
                <div className="input-field">
                  <span className="input-icon">💬</span>
                  <input 
                    type="text" 
                    placeholder="Número do comprovativo ou referência" 
                    value={mensagem}
                    onChange={(e) => setMensagem(e.target.value)}
                    required
                  />
                </div>
                <button type="submit" className="btn-entrar" disabled={loading}>
                  {loading ? 'A enviar...' : 'Enviar Comprovativo'}
                </button>
              </form>

              <div className="voltar-link">
                <Link to="/login">← Voltar ao Login</Link>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

export default ConfirmarPagamento