import { useEffect, useState } from 'react';
import type { ChangeEvent } from 'react';
import Alert from '../components/Alert';
import Button from '../components/Button';
import Card from '../components/Card';
import Input from '../components/Input';
import Modal from '../components/Modal';
import Select from '../components/Select';
import Spinner from '../components/Spinner';
import Table from '../components/Table';
import type { AlunoComUsuario } from '../models/Aluno';
import type { Curso } from '../models/Curso';
import { alunoService } from '../services/alunoService';
import { cursoService } from '../services/cursoService';
import { tccService } from '../services/tccService';
import { usuarioService } from '../services/usuarioService';

const formVazio = {
    nome: '',
    email: '',
    senha: '',
    matricula: '',
    cursoId: ''
};

export default function Alunos() {
    const [alunos, setAlunos] = useState<AlunoComUsuario[]>([]);
    const [cursos, setCursos] = useState<Curso[]>([]);
    const [form, setForm] = useState(formVazio);
    const [erros, setErros] = useState<Record<string, string>>({});
    const [editando, setEditando] = useState<AlunoComUsuario | null>(null);
    const [modalAberto, setModalAberto] = useState(false);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState('');
    const [mensagem, setMensagem] = useState('');
    const [recarga, setRecarga] = useState(0);

    useEffect(() => {
        Promise.all([alunoService.listarComUsuario(), cursoService.listar()])
            .then(([listaAlunos, listaCursos]) => {
                setAlunos(listaAlunos);
                setCursos(listaCursos);
            })
            .catch((e: Error) => setErro(e.message))
            .finally(() => setCarregando(false));
    }, [recarga]);

    function nomeCurso(cursoId: number) {
        return cursos.find((c) => c.id === cursoId)?.nome || '—';
    }

    function alterar(evento: ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
        setForm({ ...form, [evento.target.name]: evento.target.value });
    }

    function abrirNovo() {
        setForm(formVazio);
        setEditando(null);
        setErros({});
        setModalAberto(true);
    }

    function abrirEdicao(aluno: AlunoComUsuario) {
        setForm({
            nome: aluno.usuario.nome,
            email: aluno.usuario.email,
            senha: '',
            matricula: aluno.matricula,
            cursoId: String(aluno.cursoId)
        });
        setEditando(aluno);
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
        if (!form.matricula.trim()) {
            novosErros.matricula = 'Informe a matrícula.';
        } else if (alunos.some((a) => a.matricula === form.matricula.trim() && a.id !== editando?.id)) {
            novosErros.matricula = 'Já existe um aluno com essa matrícula.';
        }
        if (!form.cursoId) {
            novosErros.cursoId = 'Escolha o curso.';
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
        const dadosAluno = {
            matricula: form.matricula.trim(),
            cursoId: Number(form.cursoId)
        };

        if (editando) {
            Promise.all([
                usuarioService.atualizar(editando.usuarioId, { nome: form.nome.trim(), email: form.email.trim() }),
                alunoService.atualizar(editando.id, dadosAluno)
            ])
                .then(() => concluir('Aluno atualizado.'))
                .catch((e: Error) => setErro(e.message));
        } else {
            usuarioService.criar({
                nome: form.nome.trim(),
                email: form.email.trim(),
                senha: form.senha,
                perfil: 'ALUNO',
                ativo: true,
                criadoEm: new Date().toISOString()
            })
                .then((usuario) => alunoService.criar({ ...dadosAluno, usuarioId: usuario.id }))
                .then(() => concluir('Aluno cadastrado.'))
                .catch((e: Error) => setErro(e.message));
        }
    }

    function concluir(texto: string) {
        setMensagem(texto);
        setModalAberto(false);
        setRecarga((n) => n + 1);
    }

    function excluir(aluno: AlunoComUsuario) {
        if (!window.confirm(`Excluir o aluno ${aluno.usuario.nome}?`)) {
            return;
        }
        tccService.listarPorAluno(aluno.id)
            .then((tccs) => {
                if (tccs.length > 0) {
                    throw new Error(`${aluno.usuario.nome} tem TCC cadastrado e não pode ser excluído.`);
                }
                return alunoService.excluir(aluno.id);
            })
            .then(() => usuarioService.excluir(aluno.usuarioId))
            .then(() => {
                setMensagem('Aluno excluído.');
                setRecarga((n) => n + 1);
            })
            .catch((e: Error) => setErro(e.message));
    }

    const opcoesCursos = cursos.map((c) => ({ value: String(c.id), label: `${c.codigo} – ${c.nome}` }));

    return (
        <>
            <div className="d-flex justify-content-between align-items-center mb-3">
                <h3 className="mb-0">Alunos</h3>
                <Button onClick={abrirNovo}>
                    <i className="bi bi-plus-lg me-1" />
                    Novo aluno
                </Button>
            </div>

            {erro && <Alert variant="danger" onClose={() => setErro('')}>{erro}</Alert>}
            {mensagem && <Alert variant="success" onClose={() => setMensagem('')}>{mensagem}</Alert>}
            {!carregando && cursos.length === 0 && <Alert variant="warning">Cadastre um curso em "Cursos" antes de cadastrar alunos.</Alert>}

            <Card>
                {carregando ? <Spinner /> : (
                    <Table
                        columns={[
                            { titulo: 'Nome', render: (a) => a.usuario.nome },
                            { titulo: 'E-mail', render: (a) => a.usuario.email },
                            { titulo: 'Matrícula', render: (a) => a.matricula },
                            { titulo: 'Curso', render: (a) => nomeCurso(a.cursoId) }
                        ]}
                        data={alunos}
                        renderActions={(a) => (
                            <div className="d-flex gap-2">
                                <Button size="sm" variant="outline-primary" onClick={() => abrirEdicao(a)}>Editar</Button>
                                <Button size="sm" variant="outline-secondary" onClick={() => excluir(a)}>Excluir</Button>
                            </div>
                        )}
                    />
                )}
            </Card>

            <Modal
                show={modalAberto}
                title={editando ? 'Editar aluno' : 'Novo aluno'}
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
                        <Input label="Matrícula" name="matricula" value={form.matricula} onChange={alterar} error={erros.matricula} />
                    </div>
                    <div className="col-md-6">
                        <Select label="Curso" name="cursoId" value={form.cursoId} onChange={alterar} options={opcoesCursos} error={erros.cursoId} />
                    </div>
                </div>
            </Modal>
        </>
    );
}
