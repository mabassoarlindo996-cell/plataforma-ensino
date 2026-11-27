import { Link } from "react-router-dom";

function Hero() {
  return (
    <main className="hero">
      <h2>Aprende ao teu ritmo</h2>
      <p>Aulas ao vivo e gravadas, com professores que aprovam o teu acesso.</p>
      <div className="hero-buttons">
        <Link
          to="/registo"
          className="btn-primary"
          style={{ textDecoration: "none", textAlign: "center" }}
        >
          Criar conta
        </Link>
        {/* Este botão leva para a tela do Nascer do Sol */}
        <Link
          to="/login"
          className="btn-secondary"
          style={{ textDecoration: "none", textAlign: "center" }}
        >
          Já tenho conta
        </Link>
      </div>
    </main>
  );
}

export default Hero;
