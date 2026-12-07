import { useEffect, useState } from 'react';
import type { ChangeEvent } from 'react';
import { useOutletContext } from 'react-router-dom';
import Alert from '../components/Alert';
import Button from '../components/Button';
import Card from '../components/Card';
import Input from '../components/Input';
import Modal from '../components/Modal';
import Spinner from '../components/Spinner';
import Table from '../components/Table';
import type { Curso, NovoCurso } from '../models/Curso';
import type { Sessao } from '../services/authService';
import { alunoService } from '../services/alunoService';
import { cursoService } from '../services/cursoService';

const formVazio = { nome: '', codigo: '' };

export default function Cursos() {
    const sessao = useOutletContext<Sessao>();
    const [cursos, setCursos] = useState<Curso[]>([]);
    const [form, setForm] = useState(formVazio);
    const [erros, setErros] = useState<Record<string, string>>({});
    const [editandoId, setEditandoId] = useState<number | null>(null);
    const [modalAberto, setModalAberto] = useState(false);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState('');
    const [mensagem, setMensagem] = useState('');
    const [recarga, setRecarga] = useState(0);

    useEffect(() => {
        cursoService.listar()
            .then(setCursos)
            .catch((e: Error) => setErro(e.message))
            .finally(() => setCarregando(false));
    }, [recarga]);

    function alterar(evento: ChangeEvent<HTMLInputElement>) {
        setForm({ ...form, [evento.target.name]: evento.target.value });
    }

    function abrirNovo() {
        setForm(formVazio);
        setEditandoId(null);
        setErros({});
        setModalAberto(true);
    }

    function abrirEdicao(curso: Curso) {
        setForm({ nome: curso.nome, codigo: curso.codigo });
        setEditandoId(curso.id);
        setErros({});
        setModalAberto(true);
    }

    function salvar() {
        const novosErros: Record<string, string> = {};
        if (!form.nome.trim()) {
            novosErros.nome = 'Informe o nome do curso.';
        }
        if (!form.codigo.trim()) {
            novosErros.codigo = 'Informe o código do curso.';
        } else if (cursos.some((c) => c.codigo.toUpperCase() === form.codigo.trim().toUpperCase() && c.id !== editandoId)) {
            novosErros.codigo = 'Já existe um curso com esse código.';
        }
        setErros(novosErros);
        if (Object.keys(novosErros).length > 0) {
            return;
        }

        const dados: NovoCurso = {
            nome: form.nome.trim(),
            codigo: form.codigo.trim().toUpperCase(),
            coordenadorId: sessao.usuario.id
        };
        const operacao = editandoId ? cursoService.atualizar(editandoId, dados) : cursoService.criar(dados);
        operacao
            .then(() => {
                setMensagem(editandoId ? 'Curso atualizado.' : 'Curso cadastrado.');
                setModalAberto(false);
                setRecarga((n) => n + 1);
            })
            .catch((e: Error) => setErro(e.message));
    }

    function excluir(curso: Curso) {
        if (!window.confirm(`Excluir o curso ${curso.nome}?`)) {
            return;
        }
        alunoService.listar()
            .then((alunos) => {
                if (alunos.some((a) => a.cursoId === curso.id)) {
                    throw new Error(`O curso ${curso.nome} tem alunos cadastrados e não pode ser excluído.`);
                }
                return cursoService.excluir(curso.id);
            })
            .then(() => {
                setMensagem('Curso excluído.');
                setRecarga((n) => n + 1);
            })
            .catch((e: Error) => setErro(e.message));
    }

    return (
        <>
            <div className="d-flex justify-content-between align-items-center mb-3">
                <h3 className="mb-0">Cursos</h3>
                <Button onClick={abrirNovo}>
                    <i className="bi bi-plus-lg me-1" />
                    Novo curso
                </Button>
            </div>

            {erro && <Alert variant="danger" onClose={() => setErro('')}>{erro}</Alert>}
            {mensagem && <Alert variant="success" onClose={() => setMensagem('')}>{mensagem}</Alert>}

            <Card>
                {carregando ? <Spinner /> : (
                    <Table
                        columns={[
                            { titulo: 'Nome', render: (c) => c.nome },
                            { titulo: 'Código', render: (c) => c.codigo }
                        ]}
                        data={cursos}
                        renderActions={(c) => (
                            <div className="d-flex gap-2">
                                <Button size="sm" variant="outline-primary" onClick={() => abrirEdicao(c)}>Editar</Button>
                                <Button size="sm" variant="outline-secondary" onClick={() => excluir(c)}>Excluir</Button>
                            </div>
                        )}
                    />
                )}
            </Card>

            <Modal
                show={modalAberto}
                title={editandoId ? 'Editar curso' : 'Novo curso'}
                onClose={() => setModalAberto(false)}
                footer={
                    <>
                        <Button variant="outline-secondary" onClick={() => setModalAberto(false)}>Cancelar</Button>
                        <Button onClick={salvar}>Salvar</Button>
                    </>
                }
            >
                <div className="row">
                    <div className="col-md-8">
                        <Input label="Nome" name="nome" value={form.nome} onChange={alterar} error={erros.nome} />
                    </div>
                    <div className="col-md-4">
                        <Input label="Código" name="codigo" value={form.codigo} onChange={alterar} error={erros.codigo} placeholder="Ex.: CC" />
                    </div>
                </div>
            </Modal>
        </>
    );
}
