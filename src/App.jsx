import "./App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";

// Componentes da Página Inicial
import Header from "./components/Header";
import Hero from "./components/Hero";
import Footer from "./components/Footer";

// Páginas de Autenticação
import Login from "./pages/Login";
import Registo from "./pages/Registo";
import RecuperarSenha from "./pages/RecuperarSenha";
import AlterarSenha from "./pages/AlterarSenha";
import Sobre from "./pages/Sobre";

// Páginas do Professor
import DashboardProfessor from "./pages/DashboardProfessor";
import ClassesProfessor from "./pages/ClassesProfessor"; // NOVA PÁGINA
import DisciplinasProfessor from "./pages/DisciplinasProfessor";
import PedidosAcesso from "./pages/PedidosAcesso";
import GerirAulas from "./pages/GerirAulas";
import AulasAoVivoProfessor from "./pages/AulasAoVivoProfessor";
import Configuracoes from "./pages/Configuracoes";

// Páginas do Estudante
import DashboardEstudante from "./pages/DashboardEstudante";
import MinhasDisciplinasEstudante from "./pages/MinhasDisciplinasEstudante";
import AulaAoVivo from "./pages/AulaAoVivo";

// Páginas Partilhadas
import Mensagens from "./pages/Mensagens";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* ===== PÁGINA INICIAL ===== */}
        <Route
          path="/"
          element={
            <div className="app">
              <Header />
              <Hero />
              <Footer />
            </div>
          }
        />

        {/* ===== AUTENTICAÇÃO ===== */}
        <Route path="/login" element={<Login />} />
        <Route path="/registo" element={<Registo />} />
        <Route path="/recuperar-senha" element={<RecuperarSenha />} />
        <Route path="/alterar-senha" element={<AlterarSenha />} />
        <Route path="/sobre" element={<Sobre />} />

        {/* ===== ROTAS DO PROFESSOR ===== */}
        <Route path="/dashboard" element={<DashboardProfessor />} />
        <Route path="/dashboard/classes" element={<ClassesProfessor />} /> {/* NOVA ROTA */}
        <Route path="/dashboard/disciplinas" element={<DisciplinasProfessor />} />
        <Route path="/dashboard/pedidos" element={<PedidosAcesso />} />
        <Route path="/dashboard/aulas/:disciplinaId" element={<GerirAulas />} />
        <Route path="/dashboard/aulas-vivo-prof" element={<AulasAoVivoProfessor />} />
        <Route path="/dashboard/configuracoes" element={<Configuracoes />} />

        {/* ===== ROTAS DO ESTUDANTE ===== */}
        <Route path="/dashboard-estudante" element={<DashboardEstudante />} />
        <Route path="/dashboard-estudante/disciplinas" element={<MinhasDisciplinasEstudante />} />

        {/* ===== ROTAS PARTILHADAS ===== */}
        <Route path="/dashboard/aulas-vivo" element={<AulaAoVivo />} />
        <Route path="/dashboard/mensagens" element={<Mensagens />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;