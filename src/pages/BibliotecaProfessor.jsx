import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../services/supabaseClient'
import './Dashboard.css'

function BibliotecaProfessor() {
  const navigate = useNavigate()
  const [categorias, setCategorias] = useState([])
  const [itens, setItens] = useState([])
  const [loading, setLoading] = useState(true)
  const [mostrarFormCat, setMostrarFormCat] = useState(false)
  const [mostrarFormItem, setMostrarFormItem] = useState(false)
  
  const [novaCat, setNovaCat] = useState('')
  const [categoriaSelecionada, setCategoriaSelecionada] = useState('')
  const [titulo, setTitulo] = useState('')
  const [descricao, setDescricao] = useState('')
  const [ficheiro, setFicheiro] = useState(null)
  const [aCarregar, setACarregar] = useState(false)

  const handleLogout = async () => {
    await supabase.auth.signOut()
    navigate('/login')
  }

  const fetchDados = async () => {
    const { data: cats } = await supabase.from('biblioteca_categorias').select('*').order('created_at', { ascending: false })
    setCategorias(cats || [])
    const { data: items } = await supabase.from('biblioteca_itens').select('*, biblioteca_categorias(nome)').order('created_at', { ascending: false })
    setItens(items || [])
    setLoading(false)
  }

  useEffect(() => {
    fetchDados()
  }, [])

  const criarCategoria = async (e) => {
    e.preventDefault()
    const { data: { user } } = await supabase.auth.getUser()
    const { error } = await supabase.from('biblioteca_categorias').insert([{ nome: novaCat, professor_id: user.id }])
    if (!error) {
      setNovaCat('')
      setMostrarFormCat(false)
      fetchDados()
    }
  }

  const criarItem = async (e) => {
    e.preventDefault()
    setACarregar(true)
    const { data: { user } } = await supabase.auth.getUser()

    const fileExt = ficheiro.name.split('.').pop()
    const fileName = `biblioteca-${Math.random()}.${fileExt}`
    const { error: uploadError } = await supabase.storage.from('materiais').upload(fileName, ficheiro)

    if (uploadError) {
      alert("Erro ao enviar ficheiro: " + uploadError.message)
      setACarregar(false)
      return
    }

    const { data: urlData } = supabase.storage.from('materiais').getPublicUrl(fileName)

    const { error } = await supabase.from('biblioteca_itens').insert([{
      categoria_id: categoriaSelecionada,
      titulo,
      descricao,
      ficheiro_url: urlData.publicUrl,
      professor_id: user.id
    }])

    if (!error) {
      setTitulo(''); setDescricao(''); setFicheiro(null); setCategoriaSelecionada('')
      setMostrarFormItem(false)
      fetchDados()
    }
    setACarregar(false)
  }

  const apagarItem = async (id) => {
    if (window.confirm("Apagar este livro/ficha?")) {
      await supabase.from('biblioteca_itens').delete().eq('id', id)
      fetchDados()
    }
  }

  const apagarCategoria = async (id) => {
    if (window.confirm("Apagar esta categoria? Os itens serão apagados também.")) {
      await supabase.from('biblioteca_categorias').delete().eq('id', id)
      fetchDados()
    }
  }

  return (
    <div className="dashboard-layout">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div><h2>NASCER DO SOL</h2><span className="sidebar-subtitle">Explicações</span></div>
        </div>
        <nav className="sidebar-nav">
          <Link to="/dashboard" className="nav-item"><span>🏠</span> Painel Principal</Link>
          <Link to="/dashboard/pedidos" className="nav-item"><span>📝</span> Pedidos de Acesso</Link>
          <Link to="/dashboard/classes" className="nav-item"><span>🏫</span> Minhas Classes</Link>
          <Link to="/dashboard/disciplinas" className="nav-item"><span>📚</span> Minhas Disciplinas</Link>
          <Link to="/dashboard/aulas-vivo-prof" className="nav-item"><span>📹</span> Aulas ao Vivo</Link>
          <Link to="/dashboard/biblioteca" className="nav-item active"><span>📖</span> Biblioteca</Link>
          <Link to="/dashboard/mensagens" className="nav-item"><span>💬</span> Mensagens</Link>
          <Link to="/dashboard/configuracoes" className="nav-item"><span>⚙️</span> Configurações</Link>
        </nav>
        <button onClick={handleLogout} className="btn-logout">Terminar Sessão</button>
      </aside>

      <main className="dashboard-content">
        <header className="dashboard-header">
          <div className="header-left">
            <h1>Biblioteca</h1>
            <p>Gere categorias e livros/fichas.</p>
          </div>
          <div style={{ display: 'flex', gap: '10px' }}>
            <button onClick={() => setMostrarFormCat(!mostrarFormCat)} style={{ background: '#f1f5f9', color: '#0b1c36', padding: '10px 20px', borderRadius: '8px', border: 'none', cursor: 'pointer', fontWeight: 'bold' }}>
              + Categoria
            </button>
            <button onClick={() => setMostrarFormItem(!mostrarFormItem)} style={{ background: '#0b1c36', color: 'white', padding: '10px 20px', borderRadius: '8px', border: 'none', cursor: 'pointer', fontWeight: 'bold' }}>
              + Livro/Ficha
            </button>
          </div>
        </header>

        {mostrarFormCat && (
          <div className="section-card" style={{ marginBottom: '2rem' }}>
            <h2>Nova Categoria</h2>
            <form onSubmit={criarCategoria} style={{ display: 'flex', gap: '10px', marginTop: '1rem' }}>
              <input type="text" placeholder="Ex: Matemática, Física, Livros Didáticos" value={novaCat} onChange={(e) => setNovaCat(e.target.value)} required style={{ flex: 1, padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }} />
              <button type="submit" style={{ background: '#22c55e', color: 'white', padding: '10px 20px', borderRadius: '6px', border: 'none', fontWeight: 'bold', cursor: 'pointer' }}>Guardar</button>
              <button type="button" onClick={() => setMostrarFormCat(false)} style={{ background: '#e2e8f0', color: '#475569', padding: '10px 20px', borderRadius: '6px', border: 'none', fontWeight: 'bold', cursor: 'pointer' }}>Cancelar</button>
            </form>
          </div>
        )}

        {mostrarFormItem && (
          <div className="section-card" style={{ marginBottom: '2rem' }}>
            <h2>Novo Livro ou Ficha</h2>
            <form onSubmit={criarItem} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1rem' }}>
              <select value={categoriaSelecionada} onChange={(e) => setCategoriaSelecionada(e.target.value)} required style={{ padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}>
                <option value="">Seleciona a Categoria</option>
                {categorias.map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}
              </select>
              <input type="text" placeholder="Título" value={titulo} onChange={(e) => setTitulo(e.target.value)} required style={{ padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }} />
              <textarea placeholder="Descrição (opcional)" value={descricao} onChange={(e) => setDescricao(e.target.value)} style={{ padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', minHeight: '60px' }} />
              <input type="file" accept=".pdf" onChange={(e) => setFicheiro(e.target.files[0])} required />
              <div style={{ display: 'flex', gap: '10px' }}>
                <button type="submit" disabled={aCarregar} style={{ background: '#22c55e', color: 'white', padding: '10px 20px', borderRadius: '6px', border: 'none', fontWeight: 'bold', cursor: 'pointer' }}>
                  {aCarregar ? 'A carregar...' : 'Guardar'}
                </button>
                <button type="button" onClick={() => setMostrarFormItem(false)} style={{ background: '#e2e8f0', color: '#475569', padding: '10px 20px', borderRadius: '6px', border: 'none', fontWeight: 'bold', cursor: 'pointer' }}>Cancelar</button>
              </div>
            </form>
          </div>
        )}

        <div className="section-card">
          <h2>Categorias</h2>
          {categorias.length === 0 ? <p>Ainda não há categorias.</p> : (
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              {categorias.map(c => (
                <div key={c.id} style={{ background: '#eff6ff', padding: '10px 15px', borderRadius: '8px', display: 'flex', gap: '10px', alignItems: 'center' }}>
                  <span style={{ fontWeight: 'bold', color: '#0b1c36' }}>{c.nome}</span>
                  <button onClick={() => apagarCategoria(c.id)} style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer' }}>🗑️</button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="section-card" style={{ marginTop: '2rem' }}>
          <h2>Livros e Fichas</h2>
          {loading ? <p>A carregar...</p> : itens.length === 0 ? <p>Nenhum item na biblioteca.</p> : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1rem' }}>
              {itens.map(item => (
                <div key={item.id} style={{ background: 'white', border: '1px solid #e2e8f0', padding: '1.5rem', borderRadius: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <span style={{ fontSize: '0.8rem', background: '#f1f5f9', padding: '4px 8px', borderRadius: '4px', color: '#64748b', fontWeight: 'bold' }}>{item.biblioteca_categorias?.nome}</span>
                    <h3 style={{ color: '#0b1c36', marginTop: '10px' }}>{item.titulo}</h3>
                    <p style={{ color: '#64748b', fontSize: '0.9rem' }}>{item.descricao}</p>
                  </div>
                  <div style={{ display: 'flex', gap: '10px' }}>
                    <a href={item.ficheiro_url} target="_blank" rel="noreferrer" style={{ background: '#0b1c36', color: 'white', padding: '8px 15px', borderRadius: '6px', textDecoration: 'none', fontWeight: 'bold' }}>Ver</a>
                    <button onClick={() => apagarItem(item.id)} style={{ background: '#ef4444', color: 'white', border: 'none', padding: '8px 15px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}>🗑️</button>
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

export default BibliotecaProfessor