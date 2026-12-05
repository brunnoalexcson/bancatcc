import { Navigate, Outlet, Route, Routes, useNavigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import type { ItemMenu } from './components/Sidebar';
import type { PerfilUsuario } from './models/Usuario';
import { authService } from './services/authService';
import Login from './pages/Login';
import Cadastro from './pages/Cadastro';
import PainelAluno from './pages/PainelAluno';
import EnvioPdf from './pages/EnvioPdf';
import SolicitarBanca from './pages/SolicitarBanca';
import Orientandos from './pages/Orientandos';
import AvaliacaoBanca from './pages/AvaliacaoBanca';
import AgendaBancas from './pages/AgendaBancas';
import Salas from './pages/Salas';
import Periodos from './pages/Periodos';
import Professores from './pages/Professores';
import Cursos from './pages/Cursos';
import Alunos from './pages/Alunos';

const menus: Record<PerfilUsuario, ItemMenu[]> = {
    ALUNO: [
        { rotulo: 'Meu TCC', caminho: '/meu-tcc', icone: 'bi-mortarboard' },
        { rotulo: 'Envio do PDF', caminho: '/envio-pdf', icone: 'bi-file-earmark-pdf' },
        { rotulo: 'Solicitar banca', caminho: '/solicitar-banca', icone: 'bi-calendar-plus' }
    ],
    PROFESSOR: [
        { rotulo: 'Orientandos', caminho: '/orientandos', icone: 'bi-people' },
        { rotulo: 'Minhas bancas', caminho: '/minhas-bancas', icone: 'bi-clipboard-check' }
    ],
    COORDENADOR: [
        { rotulo: 'Agenda de bancas', caminho: '/agenda', icone: 'bi-calendar-week' },
        { rotulo: 'Salas', caminho: '/salas', icone: 'bi-door-open' },
        { rotulo: 'Períodos letivos', caminho: '/periodos', icone: 'bi-calendar-range' },
        { rotulo: 'Professores', caminho: '/professores', icone: 'bi-person-badge' },
        { rotulo: 'Cursos', caminho: '/cursos', icone: 'bi-book' },
        { rotulo: 'Alunos', caminho: '/alunos', icone: 'bi-person-vcard' }
    ]
};

const nomesPerfil: Record<PerfilUsuario, string> = {
    ALUNO: 'Aluno',
    PROFESSOR: 'Professor',
    COORDENADOR: 'Coordenador'
};

interface AreaLogadaProps {
    perfil: PerfilUsuario;
}

function AreaLogada({ perfil }: AreaLogadaProps) {
    const navigate = useNavigate();
    const sessao = authService.sessao();

    if (!sessao) {
        return <Navigate to="/login" replace />;
    }
    if (sessao.usuario.perfil !== perfil) {
        return <Navigate to={authService.rotaInicial(sessao.usuario.perfil)} replace />;
    }

    function sair() {
        authService.sair();
        navigate('/login');
    }

    return (
        <div className="d-md-flex">
            <Sidebar itens={menus[perfil]} />
            <div className="flex-grow-1 bg-light min-vh-100" style={{ minWidth: 0 }}>
                <Navbar nome={sessao.usuario.nome} perfil={nomesPerfil[perfil]} onSair={sair} />
                <main className="container-fluid p-4">
                    <Outlet context={sessao} />
                </main>
            </div>
        </div>
    );
}

function Redirecionar() {
    const sessao = authService.sessao();
    return <Navigate to={sessao ? authService.rotaInicial(sessao.usuario.perfil) : '/login'} replace />;
}

export default function App() {
    return (
        <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/cadastro" element={<Cadastro />} />
            <Route element={<AreaLogada perfil="ALUNO" />}>
                <Route path="/meu-tcc" element={<PainelAluno />} />
                <Route path="/envio-pdf" element={<EnvioPdf />} />
                <Route path="/solicitar-banca" element={<SolicitarBanca />} />
            </Route>
            <Route element={<AreaLogada perfil="PROFESSOR" />}>
                <Route path="/orientandos" element={<Orientandos />} />
                <Route path="/minhas-bancas" element={<AvaliacaoBanca />} />
            </Route>
            <Route element={<AreaLogada perfil="COORDENADOR" />}>
                <Route path="/agenda" element={<AgendaBancas />} />
                <Route path="/salas" element={<Salas />} />
                <Route path="/periodos" element={<Periodos />} />
                <Route path="/professores" element={<Professores />} />
                <Route path="/cursos" element={<Cursos />} />
                <Route path="/alunos" element={<Alunos />} />
            </Route>
            <Route path="*" element={<Redirecionar />} />
        </Routes>
    );
}
