import { useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../services/supabaseClient";
import "./Sobre.css";

function Sobre() {
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [mensagem, setMensagem] = useState("");
  const [enviado, setEnviado] = useState(false);
  const [erro, setErro] = useState(null);
  const [aEnviar, setAEnviar] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (aEnviar) return;
    setAEnviar(true);
    setErro(null);
    setEnviado(false);

    const { error } = await supabase.from("sugestoes").insert([
      {
        nome: nome || "Anónimo",
        email: email || "Não fornecido",
        mensagem,
      },
    ]);

    if (error) {
      setErro("Erro ao enviar a sugestão: " + error.message);
    } else {
      setEnviado(true);
      setNome("");
      setEmail("");
      setMensagem("");
    }
    setAEnviar(false);
  };

  return (
    <div className="sobre-container">
      <header className="sobre-header">
        <Link to="/" className="logo-link">
          <span className="logo-icon">🎓</span>
          <h1>NASCER DO SOL</h1>
        </Link>
        <Link to="/" className="btn-voltar">
          ← Voltar ao Início
        </Link>
      </header>

      <main className="sobre-main">
        <section className="sobre-hero">
          <h2>Nascer do Sol — Plataforma de Ensino e Aprendizagem</h2>
          <p className="frase-destaque">
            "Levanta-te, resplandece, porque já vem a tua luz, e a glória do
            Senhor vai nascendo sobre ti."
            <br />
            <span className="referencia">— Isaías 60:1</span>
          </p>
        </section>

        <section className="sobre-criador">
          <div className="criador-card">
            <div className="criador-avatar">A</div>
            <div className="criador-info">
              <h3>Arlindo Elimone Mabasso</h3>
              <p className="criador-cargo">Idealizador e Desenvolvedor</p>
              <p className="criador-bio">
                Estudante de Informática na Universidade Eduardo Mondlane (UEM),
                em Moçambique, é o idealizador da plataforma{" "}
                <strong>Nascer do Sol</strong>, um projeto concebido com o
                propósito de contribuir para a transformação do processo de
                ensino e aprendizagem através da tecnologia.
              </p>
              <p className="criador-bio">
                A iniciativa nasceu da convicção de que a educação de qualidade
                deve ser cada vez mais acessível, dinâmica e orientada para o
                desenvolvimento das capacidades dos estudantes. Com esse
                propósito, foi desenvolvida esta plataforma, que procura
                aproximar os estudantes de professores qualificados,
                disponibilizar recursos educativos e proporcionar experiências
                de aprendizagem que incentivem a autonomia, a compreensão e o
                sucesso académico.
              </p>
              <p className="criador-bio">
                Mais do que desenvolver um sistema informático, o projeto
                representa uma visão: utilizar a tecnologia como instrumento de
                transformação da educação, criando oportunidades para que cada
                estudante possa aprender melhor, desenvolver o seu potencial e
                construir um futuro promissor.
              </p>
            </div>
          </div>
        </section>

        <section className="sobre-colaboradores">
          <h2>Colaboradores do Projeto</h2>
          <div className="colaboradores-grid">
            <div className="colaborador-card">
              <div className="colaborador-avatar">E</div>
              <h3>Ernesto Elimone Mabasso</h3>
              <p className="colaborador-cargo">
                Professor, Investigador e Pesquisador
              </p>
              <p className="colaborador-bio">
                Formado pela Universidade Eduardo Mondlane. A sua participação
                representa um contributo importante para a dimensão académica e
                científica da iniciativa, reforçando a importância da
                investigação e da qualidade no processo educativo.
              </p>
            </div>
            <div className="colaborador-card">
              <div className="colaborador-avatar">S</div>
              <h3>Sérgio Elimone Mabasso</h3>
              <p className="colaborador-cargo">Matemático Puro</p>
              <p className="colaborador-bio">
                Formado pela Universidade Eduardo Mondlane. A sua colaboração
                contribuiu para fortalecer a componente científica e matemática
                do projeto, valorizando o rigor, o raciocínio lógico e a
                excelência na aprendizagem.
              </p>
            </div>
          </div>
        </section>

        <section className="sobre-visao">
          <h2>A Nossa Visão</h2>
          <p>
            O <strong>Nascer do Sol</strong> representa o início de novas
            oportunidades. Acreditamos que cada estudante possui capacidades que
            podem ser desenvolvidas quando encontra orientação adequada,
            professores competentes e ferramentas de aprendizagem de qualidade.
          </p>
          <p>
            Por isso, esta plataforma não foi concebida apenas para transmitir
            conteúdos, mas para incentivar o conhecimento, despertar a
            curiosidade, desenvolver competências e apoiar os estudantes na
            concretização dos seus objetivos académicos.
          </p>
          <p>
            A nossa ambição é contribuir para uma educação mais moderna,
            inclusiva e eficiente, na qual a tecnologia e o conhecimento
            caminhem lado a lado.
          </p>
          <p className="frase-final">
            <strong>
              Nascer do Sol — Onde cada aprendizagem representa o começo de uma
              nova oportunidade.
            </strong>
          </p>
        </section>

        {/* CONTACTOS */}
        <section
          className="sobre-contactos"
          style={{
            background: "white",
            padding: "2rem",
            borderRadius: "16px",
            boxShadow: "0 4px 15px rgba(0,0,0,0.05)",
            textAlign: "center",
          }}
        >
          <h2 style={{ color: "#0b1c36", marginBottom: "1rem" }}>
            📞 Contactos
          </h2>
          <p style={{ color: "#475569", marginBottom: "0.5rem" }}>
            📧 Email:{" "}
            <a
              href="mailto:mabassoarlindo@gmail.com"
              style={{ color: "#2563eb", fontWeight: "bold" }}
            >
              mabassoarlindo@gmail.com
            </a>
          </p>
          <p style={{ color: "#475569" }}>
            📱 Telefone:{" "}
            <a
              href="tel:+258856411963"
              style={{ color: "#2563eb", fontWeight: "bold" }}
            >
              +258 85 641 1963
            </a>
          </p>
        </section>

        <section className="sobre-feedback">
          <h2>💡 Tens uma ideia ou sugestão?</h2>
          <p>
            O teu feedback é muito importante para melhorarmos a plataforma.
            Diz-nos o que achas que pode ser melhorado!
          </p>

          {enviado && (
            <div className="alert sucesso">
              ✅ Sugestão enviada com sucesso! Obrigado pelo teu contributo.
            </div>
          )}

          {erro && <div className="alert erro">❌ {erro}</div>}

          <form onSubmit={handleSubmit} className="feedback-form">
            <div className="input-group">
              <label>Nome (opcional)</label>
              <input
                type="text"
                placeholder="O teu nome"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
              />
            </div>
            <div className="input-group">
              <label>Email (opcional)</label>
              <input
                type="email"
                placeholder="O teu email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="input-group">
              <label>A tua sugestão *</label>
              <textarea
                placeholder="Escreve aqui a tua ideia ou sugestão..."
                value={mensagem}
                onChange={(e) => setMensagem(e.target.value)}
                required
                rows={5}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    if (mensagem.trim() && !aEnviar) {
                      handleSubmit(e);
                    }
                  }
                }}
              />
            </div>
            <button type="submit" className="btn-enviar" disabled={aEnviar}>
              {aEnviar ? "A enviar..." : "Enviar Sugestão"}
            </button>
          </form>
        </section>
      </main>

      <footer className="sobre-footer">
        <p>© 2026 Nascer do Sol — Todos os direitos reservados.</p>
      </footer>
    </div>
  );
}

export default Sobre;
