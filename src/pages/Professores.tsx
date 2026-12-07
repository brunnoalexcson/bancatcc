import { useEffect, useState } from 'react';
import type { ChangeEvent } from 'react';
import Alert from '../components/Alert';
import Badge from '../components/Badge';
import Button from '../components/Button';
import Card from '../components/Card';
import Input from '../components/Input';
import Modal from '../components/Modal';
import Select from '../components/Select';
import Spinner from '../components/Spinner';
import Table from '../components/Table';
import type { ProfessorComUsuario, Titulacao } from '../models/Professor';
import { membroBancaService } from '../services/membroBancaService';
import { professorService } from '../services/professorService';
import { tccService } from '../services/tccService';
import { usuarioService } from '../services/usuarioService';

const formVazio = {
    nome: '',
    email: '',
    senha: '',
    siape: '',
    titulacao: '',
    areaAtuacao: '',
    externo: 'nao',
    instituicaoOrigem: 'PUC-GO'
};

const titulacoes = [
    { value: 'ESPECIALISTA', label: 'Especialista' },
    { value: 'MESTRE', label: 'Mestre' },
    { value: 'DOUTOR', label: 'Doutor' }
];

export default function Professores() {
    const [professores, setProfessores] = useState<ProfessorComUsuario[]>([]);
    const [form, setForm] = useState(formVazio);
    const [erros, setErros] = useState<Record<string, string>>({});
    const [editando, setEditando] = useState<ProfessorComUsuario | null>(null);
    const [modalAberto, setModalAberto] = useState(false);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState('');
    const [mensagem, setMensagem] = useState('');
    const [recarga, setRecarga] = useState(0);

    useEffect(() => {
        professorService.listarComUsuario()
            .then(setProfessores)
            .catch((e: Error) => setErro(e.message))
            .finally(() => setCarregando(false));
    }, [recarga]);

    function alterar(evento: ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
        setForm({ ...form, [evento.target.name]: evento.target.value });
    }

    function abrirNovo() {
        setForm(formVazio);
        setEditando(null);
        setErros({});
        setModalAberto(true);
    }

    function abrirEdicao(professor: ProfessorComUsuario) {
        setForm({
            nome: professor.usuario.nome,
            email: professor.usuario.email,
            senha: '',
            siape: professor.siape,
            titulacao: professor.titulacao,
            areaAtuacao: professor.areaAtuacao,
            externo: professor.externo ? 'sim' : 'nao',
            instituicaoOrigem: professor.instituicaoOrigem
        });
        setEditando(professor);
        setErros({});
        setModalAberto(true);
    }

    function salvar() {
        const novosErros: Record<string, string> = {};
        if (!form.nome.trim()) {
            novosErros.nome = 'Informe o nome.';
        }
        if (!form.email.includes('@')) {
            novosErros.email = 'Informe um e-mail válido.';
        }
        if (!editando && !form.senha) {
            novosErros.senha = 'Informe a senha de acesso.';
        }
        if (!form.siape.trim()) {
            novosErros.siape = 'Informe o SIAPE.';
        } else if (professores.some((p) => p.siape === form.siape.trim() && p.id !== editando?.id)) {
            novosErros.siape = 'Já existe um professor com esse SIAPE.';
        }
        if (!form.titulacao) {
            novosErros.titulacao = 'Escolha a titulação.';
        }
        if (!form.areaAtuacao.trim()) {
            novosErros.areaAtuacao = 'Informe a área de atuação.';
        }
        if (!form.instituicaoOrigem.trim()) {
            novosErros.instituicaoOrigem = 'Informe a instituição.';
        }
        setErros(novosErros);
        if (Object.keys(novosErros).length > 0) {
            return;
        }

        const email = form.email.trim();
        usuarioService.listar()
            .then((usuarios) => {
                if (usuarios.some((u) => u.email.toLowerCase() === email.toLowerCase() && u.id !== editando?.usuarioId)) {
                    setErros({ email: 'Já existe um usuário com esse e-mail.' });
                    return;
                }
                gravar();
            })
            .catch((e: Error) => setErro(e.message));
    }

    function gravar() {
        const dadosProfessor = {
            siape: form.siape.trim(),
            titulacao: form.titulacao as Titulacao,
            areaAtuacao: form.areaAtuacao.trim(),
            externo: form.externo === 'sim',
            instituicaoOrigem: form.instituicaoOrigem.trim()
        };

        if (editando) {
            Promise.all([
                usuarioService.atualizar(editando.usuarioId, { nome: form.nome.trim(), email: form.email.trim() }),
                professorService.atualizar(editando.id, dadosProfessor)
            ])
                .then(() => concluir('Professor atualizado.'))
                .catch((e: Error) => setErro(e.message));
        } else {
            usuarioService.criar({
                nome: form.nome.trim(),
                email: form.email.trim(),
                senha: form.senha,
                perfil: 'PROFESSOR',
                ativo: true,
                criadoEm: new Date().toISOString()
            })
                .then((usuario) => professorService.criar({ ...dadosProfessor, usuarioId: usuario.id }))
                .then(() => concluir('Professor cadastrado.'))
                .catch((e: Error) => setErro(e.message));
        }
    }

    function concluir(texto: string) {
        setMensagem(texto);
        setModalAberto(false);
        setRecarga((n) => n + 1);
    }

    function excluir(professor: ProfessorComUsuario) {
        if (!window.confirm(`Excluir o professor ${professor.usuario.nome}?`)) {
            return;
        }
        Promise.all([tccService.listar(), membroBancaService.listarPorProfessor(professor.id)])
            .then(([tccs, membros]) => {
                const orienta = tccs.some((t) => t.orientadorId === professor.id || t.coorientadorId === professor.id);
                if (orienta || membros.length > 0) {
                    throw new Error(`${professor.usuario.nome} orienta TCCs ou participa de bancas e não pode ser excluído.`);
                }
                return professorService.excluir(professor.id);
            })
            .then(() => usuarioService.excluir(professor.usuarioId))
            .then(() => {
                setMensagem('Professor excluído.');
                setRecarga((n) => n + 1);
            })
            .catch((e: Error) => setErro(e.message));
    }

    return (
        <>
            <div className="d-flex justify-content-between align-items-center mb-3">
                <h3 className="mb-0">Professores</h3>
                <Button onClick={abrirNovo}>
                    <i className="bi bi-plus-lg me-1" />
                    Novo professor
                </Button>
            </div>

            {erro && <Alert variant="danger" onClose={() => setErro('')}>{erro}</Alert>}
            {mensagem && <Alert variant="success" onClose={() => setMensagem('')}>{mensagem}</Alert>}

            <Card>
                {carregando ? <Spinner /> : (
                    <Table
                        columns={[
                            { titulo: 'Nome', render: (p) => p.usuario.nome },
                            { titulo: 'E-mail', render: (p) => p.usuario.email },
                            { titulo: 'Titulação', render: (p) => p.titulacao },
                            { titulo: 'Área', render: (p) => p.areaAtuacao },
                            { titulo: 'Vínculo', render: (p) => (p.externo ? <Badge variant="info">Externo – {p.instituicaoOrigem}</Badge> : <Badge variant="light">Interno</Badge>) }
                        ]}
                        data={professores}
                        renderActions={(p) => (
                            <div className="d-flex gap-2">
                                <Button size="sm" variant="outline-primary" onClick={() => abrirEdicao(p)}>Editar</Button>
                                <Button size="sm" variant="outline-secondary" onClick={() => excluir(p)}>Excluir</Button>
                            </div>
                        )}
                    />
                )}
            </Card>

            <Modal
                show={modalAberto}
                title={editando ? 'Editar professor' : 'Novo professor'}
                onClose={() => setModalAberto(false)}
                footer={
                    <>
                        <Button variant="outline-secondary" onClick={() => setModalAberto(false)}>Cancelar</Button>
                        <Button onClick={salvar}>Salvar</Button>
                    </>
                }
            >
                <div className="row">
                    <div className="col-md-6">
                        <Input label="Nome" name="nome" value={form.nome} onChange={alterar} error={erros.nome} />
                    </div>
                    <div className="col-md-6">
                        <Input label="E-mail" name="email" type="email" value={form.email} onChange={alterar} error={erros.email} />
                    </div>
                    {!editando && (
                        <div className="col-md-6">
                            <Input label="Senha de acesso" name="senha" type="password" value={form.senha} onChange={alterar} error={erros.senha} />
                        </div>
                    )}
                    <div className="col-md-6">
                        <Input label="SIAPE" name="siape" value={form.siape} onChange={alterar} error={erros.siape} />
                    </div>
                    <div className="col-md-6">
                        <Select label="Titulação" name="titulacao" value={form.titulacao} onChange={alterar} options={titulacoes} error={erros.titulacao} />
                    </div>
                    <div className="col-md-6">
                        <Input label="Área de atuação" name="areaAtuacao" value={form.areaAtuacao} onChange={alterar} error={erros.areaAtuacao} />
                    </div>
                    <div className="col-md-6">
                        <Select
                            label="Membro externo?"
                            name="externo"
                            value={form.externo}
                            onChange={alterar}
                            options={[{ value: 'nao', label: 'Não' }, { value: 'sim', label: 'Sim' }]}
                        />
                    </div>
                    <div className="col-md-6">
                        <Input label="Instituição de origem" name="instituicaoOrigem" value={form.instituicaoOrigem} onChange={alterar} error={erros.instituicaoOrigem} />
                    </div>
                </div>
            </Modal>
        </>
    );
}
