import { Link } from "react-router-dom";

function Header() {
  return (
    <header className="header">
      <h1 className="logo">📚 Plataforma de Ensino</h1>
      <nav className="nav">
        <a href="#inicio">Início</a>
        <a href="#cursos">Cursos</a>
        <a href="#sobre">Sobre</a>
        {/* Usamos o Link para navegar para o login */}
        <Link
          to="/login"
          className="btn-login"
          style={{ textDecoration: "none" }}
        >
          Entrar
        </Link>
      </nav>
    </header>
  );
}

export default Header;
