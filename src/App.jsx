import "./App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Header from "./components/Header";
import Hero from "./components/Hero";
import Footer from "./components/Footer";

import Login from "./pages/Login";
import Registo from "./pages/Registo";
import RecuperarSenha from "./pages/RecuperarSenha";
import AlterarSenha from "./pages/AlterarSenha";
import Sobre from "./pages/Sobre";
import ConfirmarPagamento from "./pages/ConfirmarPagamento";

import DashboardProfessor from "./pages/DashboardProfessor";
import ClassesProfessor from "./pages/ClassesProfessor";
import DisciplinasProfessor from "./pages/DisciplinasProfessor";
import GerirTemas from "./pages/GerirTemas";
import PedidosAcesso from "./pages/PedidosAcesso";
import GerirAulas from "./pages/GerirAulas";
import AulasAoVivoProfessor from "./pages/AulasAoVivoProfessor";
import Configuracoes from "./pages/Configuracoes";

import DashboardEstudante from "./pages/DashboardEstudante";
import MinhasDisciplinasEstudante from "./pages/MinhasDisciplinasEstudante";
import DisciplinasDaClasseEstudante from "./pages/DisciplinasDaClasseEstudante";
import AulasDaDisciplinaEstudante from "./pages/AulasDaDisciplinaEstudante";
import AulaAoVivo from "./pages/AulaAoVivo";

import Mensagens from "./pages/Mensagens";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<div className="app"><Header /><Hero /><Footer /></div>} />
        <Route path="/login" element={<Login />} />
        <Route path="/registo" element={<Registo />} />
        <Route path="/recuperar-senha" element={<RecuperarSenha />} />
        <Route path="/alterar-senha" element={<AlterarSenha />} />
        <Route path="/sobre" element={<Sobre />} />
        <Route path="/confirmar-pagamento" element={<ConfirmarPagamento />} />

        {/* Rotas do Professor */}
        <Route path="/dashboard" element={<DashboardProfessor />} />
        <Route path="/dashboard/classes" element={<ClassesProfessor />} />
        <Route path="/dashboard/disciplinas" element={<DisciplinasProfessor />} />
        <Route path="/dashboard/temas/:disciplinaId" element={<GerirTemas />} />
        <Route path="/dashboard/pedidos" element={<PedidosAcesso />} />
        <Route path="/dashboard/aulas/:disciplinaId" element={<GerirAulas />} />
        <Route path="/dashboard/aulas-vivo-prof" element={<AulasAoVivoProfessor />} />
        <Route path="/dashboard/configuracoes" element={<Configuracoes />} />

        {/* Rotas do Estudante */}
        <Route path="/dashboard-estudante" element={<DashboardEstudante />} />
        <Route path="/dashboard-estudante/disciplinas" element={<MinhasDisciplinasEstudante />} />
        <Route path="/dashboard-estudante/classe/:classeId" element={<DisciplinasDaClasseEstudante />} />
        <Route path="/dashboard-estudante/disciplinas/:disciplinaId/aulas" element={<AulasDaDisciplinaEstudante />} />
        <Route path="/dashboard-estudante/configuracoes" element={<Configuracoes />} />

        {/* Rotas Partilhadas */}
        <Route path="/dashboard/aulas-vivo" element={<AulaAoVivo />} />
        <Route path="/dashboard/mensagens" element={<Mensagens />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;