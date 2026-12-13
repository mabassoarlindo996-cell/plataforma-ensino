import { useState, useEffect } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { supabase } from '../services/supabaseClient'
import './Dashboard.css'

function DisciplinasProfessor() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const classeId = searchParams.get('classe')

  const [disciplinas, setDisciplinas] = useState([])
  const [classes, setClasses] = useState([])
  const [loading, setLoading] = useState(true)
  
  const [mostrarForm, setMostrarForm] = useState(false)
  const [editandoId, setEditandoId] = useState(null)
  const [nome, setNome] = useState('')
  const [descricao, setDescricao] = useState('')
  const [classeSelecionada, setClasseSelecionada] = useState(classeId || '')
  
  const [mostrarSemClasse, setMostrarSemClasse] = useState(false)

  const handleLogout = async () => {
    await supabase.auth.signOut()
    navigate('/login')
  }

  const fetchDados = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    
    // 1. Ir buscar as classes do professor
    const { data: classesData } = await supabase
      .from('classes')
      .select('*')
      .eq('professor_id', user.id)
    setClasses(classesData || [])

    // 2. Ir buscar as disciplinas
    let query = supabase
      .from('disciplinas')
      .select('*, classes(nome)')
      .eq('professor_id', user.id)
      .order('created_at', { ascending: false })

    if (classeId) {
      query = query.eq('classe_id', classeId)
    } else if (mostrarSemClasse) {
      query = query.is('classe_id', null)
    }

    const { data: discData } = await query
    setDisciplinas(discData || [])
    setLoading(false)
  }

  useEffect(() => {
    fetchDados()
  }, [classeId, mostrarSemClasse])

  const handleNovaDisciplina = () => {
    setEditandoId(null)
    setNome('')
    setDescricao('')
    setClasseSelecionada(classeId || '')
    setMostrarForm(true)
  }

  const handleEditar = (disc) => {
    setEditandoId(disc.id)
    setNome(disc.nome)
    setDescricao(disc.descricao || '')
    setClasseSelecionada(disc.classe_id || '')
    setMostrarForm(true)
    window.scrollTo(0, 0)
  }

  const guardarDisciplina = async (e) => {
    e.preventDefault()
    if (!classeSelecionada) {
      alert("Escolhe uma classe primeiro.")
      return
    }

    const { data: { user } } = await supabase.auth.getUser()

    if (editandoId) {
      const { error } = await supabase
        .from('disciplinas')
        .update({ nome, descricao, classe_id: classeSelecionada })
        .eq('id', editandoId)

      if (error) alert("Erro ao atualizar: " + error.message)
      else {
        setMostrarForm(false)
        fetchDados()
      }
    } else {
      const { error } = await supabase
        .from('disciplinas')
        .insert([{ nome, descricao, professor_id: user.id, classe_id: classeSelecionada }])

      if (error) alert("Erro ao criar: " + error.message)
      else {
        setMostrarForm(false)
        fetchDados()
      }
    }
  }

  const apagarDisciplina = async (id) => {
    const confirmar = window.confirm("Tens a certeza que queres apagar esta disciplina?")
    if (confirmar) {
      const { error } = await supabase.from('disciplinas').delete().eq('id', id)
      if (!error) fetchDados()
      else alert("Erro ao apagar: " + error.message)
    }
  }

  const moverParaClasse = async (discId) => {
    const select = document.getElementById(`select-classe-${discId}`);
    const novaClasseId = select.value;

    if (!novaClasseId) {
      alert("Escolhe uma classe primeiro.");
      return;
    }

    const { error } = await supabase
      .from('disciplinas')
      .update({ classe_id: novaClasseId })
      .eq('id', discId)
    
    if (error) alert("Erro ao mover: " + error.message)
    else fetchDados()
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
          <Link to="/dashboard/classes" className="nav-item"><span>🏫</span> Minhas Classes</Link>
          <Link to="/dashboard/disciplinas" className="nav-item active"><span>📚</span> Minhas Disciplinas</Link>
          <Link to="/dashboard/aulas-vivo-prof" className="nav-item"><span>📹</span> Aulas ao Vivo</Link>
          <Link to="/dashboard/mensagens" className="nav-item"><span>💬</span> Mensagens</Link>
          <Link to="/dashboard/configuracoes" className="nav-item"><span>⚙️</span> Configurações</Link>
          <Link to="/sobre" className="nav-item"><span>ℹ️</span> Sobre</Link>
        </nav>
        <button onClick={handleLogout} className="btn-logout">Terminar Sessão</button>
      </aside>

      <main className="dashboard-content">
        <header className="dashboard-header">
          <div className="header-left">
            <h1>Minhas Disciplinas</h1>
            <p>Gere as tuas disciplinas dentro da classe selecionada.</p>
            {classeId && (
              <button onClick={() => navigate('/dashboard/classes')} style={{ background: 'none', border: 'none', color: '#3b82f6', cursor: 'pointer', marginTop: '5px', fontWeight: 'bold', padding: 0 }}>
                ← Voltar às Classes
              </button>
            )}
            
            <div style={{ marginTop: '10px', display: 'flex', gap: '10px' }}>
              <button 
                onClick={() => { setMostrarSemClasse(false); navigate('/dashboard/disciplinas'); }}
                style={{ background: !mostrarSemClasse && !classeId ? '#0b1c36' : '#e2e8f0', color: !mostrarSemClasse && !classeId ? 'white' : '#475569', border: 'none', padding: '5px 15px', borderRadius: '20px', cursor: 'pointer', fontWeight: 'bold', fontSize: '0.8rem' }}>
                Todas
              </button>
              <button 
                onClick={() => setMostrarSemClasse(true)}
                style={{ background: mostrarSemClasse ? '#f59e0b' : '#e2e8f0', color: mostrarSemClasse ? 'white' : '#475569', border: 'none', padding: '5px 15px', borderRadius: '20px', cursor: 'pointer', fontWeight: 'bold', fontSize: '0.8rem' }}>
                Sem Classe (Antigas)
              </button>
            </div>
          </div>
          <button onClick={handleNovaDisciplina} style={{ background: '#0b1c36', color: 'white', padding: '10px 20px', borderRadius: '8px', border: 'none', cursor: 'pointer', fontWeight: 'bold' }}>
            + Nova Disciplina
          </button>
        </header>

        {mostrarForm && (
          <div className="section-card" style={{ marginBottom: '2rem', background: '#f8fafc', border: '1px solid #e2e8f0' }}>
            <h2>{editandoId ? 'Editar Disciplina' : 'Criar Nova Disciplina'}</h2>
            <form onSubmit={guardarDisciplina} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1rem' }}>
              
              <select value={classeSelecionada} onChange={(e) => setClasseSelecionada(e.target.value)} required style={{ padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}>
                <option value="">Seleciona a Classe</option>
                {classes.map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}
              </select>

              <input type="text" placeholder="Nome da Disciplina (ex: Matemática)" value={nome} onChange={(e) => setNome(e.target.value)} required style={{ padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }} />
              <textarea placeholder="Breve descrição da disciplina..." value={descricao} onChange={(e) => setDescricao(e.target.value)} style={{ padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', minHeight: '80px' }} />
              <div style={{ display: 'flex', gap: '10px' }}>
                <button type="submit" style={{ background: '#22c55e', color: 'white', padding: '10px 20px', borderRadius: '6px', border: 'none', fontWeight: 'bold', cursor: 'pointer' }}>
                  {editandoId ? 'Guardar Alterações' : 'Criar Disciplina'}
                </button>
                <button type="button" onClick={() => setMostrarForm(false)} style={{ background: '#e2e8f0', color: '#475569', padding: '10px 20px', borderRadius: '6px', border: 'none', fontWeight: 'bold', cursor: 'pointer' }}>
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        )}

        <div className="section-card">
          <h2>{mostrarSemClasse ? 'Disciplinas Antigas (Sem Classe)' : 'Lista de Disciplinas'}</h2>
          {loading ? (
            <p className="empty-state">A carregar...</p>
          ) : disciplinas.length === 0 ? (
            <p className="empty-state">Ainda não há disciplinas aqui.</p>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1rem', marginTop: '1rem' }}>
              {disciplinas.map(disc => (
                <div key={disc.id} style={{ background: 'white', padding: '1.5rem', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 2px 5px rgba(0,0,0,0.05)', display: 'flex', flexDirection: 'column' }}>
                  <h3 style={{ color: '#0b1c36', marginBottom: '0.5rem' }}>{disc.nome}</h3>
                  <p style={{ color: '#64748b', fontSize: '0.85rem', marginBottom: '0.5rem', fontWeight: 'bold' }}>
                    🏫 {disc.classes?.nome || 'Sem classe'}
                  </p>
                  <p style={{ color: '#64748b', fontSize: '0.9rem', marginBottom: '1.5rem', flex: 1 }}>{disc.descricao || 'Sem descrição.'}</p>
                  
                  <div style={{ display: 'flex', gap: '8px', marginBottom: '10px' }}>
                    <button onClick={() => handleEditar(disc)} style={{ flex: 1, background: '#eff6ff', color: '#3b82f6', border: 'none', padding: '8px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}>✏️ Editar</button>
                    <button onClick={() => apagarDisciplina(disc.id)} style={{ flex: 1, background: '#fef2f2', color: '#ef4444', border: 'none', padding: '8px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}>🗑️ Apagar</button>
                  </div>

                  {!disc.classe_id && (
                    <div style={{ display: 'flex', gap: '5px', marginBottom: '10px' }}>
                      <select id={`select-classe-${disc.id}`} style={{ flex: 1, padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }}>
                        <option value="">Mover para...</option>
                        {classes.map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}
                      </select>
                      <button onClick={() => moverParaClasse(disc.id)} style={{ background: '#f59e0b', color: 'white', border: 'none', padding: '8px 12px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}>
                        Mover
                      </button>
                    </div>
                  )}

                  {/* NOVO BOTÃO: Gerir Temas */}
                  <button onClick={() => navigate(`/dashboard/temas/${disc.id}`)} style={{ background: '#f1f5f9', color: '#0b1c36', border: 'none', padding: '0.6rem 1rem', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', width: '100%', marginBottom: '10px' }}>
                    Gerir Temas
                  </button>
                  
                  <button onClick={() => navigate(`/dashboard/aulas/${disc.id}`)} style={{ background: '#0b1c36', color: 'white', border: 'none', padding: '0.6rem 1rem', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', width: '100%' }}>
                    Gerir Aulas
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

export default DisciplinasProfessor