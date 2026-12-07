import { useEffect, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { Link } from 'react-router-dom';
import Alert from '../components/Alert';
import Button from '../components/Button';
import Card from '../components/Card';
import Input from '../components/Input';
import Select from '../components/Select';
import type { Curso } from '../models/Curso';
import type { Titulacao } from '../models/Professor';
import type { PerfilUsuario } from '../models/Usuario';
import { alunoService } from '../services/alunoService';
import { cursoService } from '../services/cursoService';
import { professorService } from '../services/professorService';
import { usuarioService } from '../services/usuarioService';

const formVazio = {
    perfil: 'ALUNO',
    nome: '',
    email: '',
    senha: '',
    matricula: '',
    cursoId: '',
    siape: '',
    titulacao: '',
    areaAtuacao: '',
    externo: 'nao',
    instituicaoOrigem: 'PUC-GO'
};

const perfis = [
    { value: 'ALUNO', label: 'Aluno' },
    { value: 'PROFESSOR', label: 'Professor' },
    { value: 'COORDENADOR', label: 'Coordenador' }
];

const titulacoes = [
    { value: 'ESPECIALISTA', label: 'Especialista' },
    { value: 'MESTRE', label: 'Mestre' },
    { value: 'DOUTOR', label: 'Doutor' }
];

export default function Cadastro() {
    const [cursos, setCursos] = useState<Curso[]>([]);
    const [form, setForm] = useState(formVazio);
    const [erros, setErros] = useState<Record<string, string>>({});
    const [erro, setErro] = useState('');
    const [mensagem, setMensagem] = useState('');
    const [enviando, setEnviando] = useState(false);

    useEffect(() => {
        cursoService.listar()
            .then(setCursos)
            .catch((e: Error) => setErro(e.message));
    }, []);

    function alterar(evento: ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
        setForm({ ...form, [evento.target.name]: evento.target.value });
    }

    function cadastrar(evento: FormEvent<HTMLFormElement>) {
        evento.preventDefault();
        const novosErros: Record<string, string> = {};
        if (!form.perfil) {
            novosErros.perfil = 'Escolha o perfil.';
        }
        if (!form.nome.trim()) {
            novosErros.nome = 'Informe o nome.';
        }
        if (!form.email.includes('@')) {
            novosErros.email = 'Informe um e-mail válido.';
        }
        if (form.senha.length < 3) {
            novosErros.senha = 'A senha deve ter pelo menos 3 caracteres.';
        }
        if (form.perfil === 'ALUNO') {
            if (!form.matricula.trim()) {
                novosErros.matricula = 'Informe a matrícula.';
            }
            if (!form.cursoId) {
                novosErros.cursoId = 'Escolha o curso.';
            }
        }
        if (form.perfil === 'PROFESSOR') {
            if (!form.siape.trim()) {
                novosErros.siape = 'Informe o SIAPE.';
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
        }
        setErros(novosErros);
        if (Object.keys(novosErros).length > 0) {
            return;
        }

        const email = form.email.trim();
        setEnviando(true);
        setErro('');
        Promise.all([usuarioService.listar(), alunoService.listar(), professorService.listar()])
            .then(([usuarios, alunos, professores]) => {
                const repetidos: Record<string, string> = {};
                if (usuarios.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
                    repetidos.email = 'Já existe uma conta com esse e-mail.';
                }
                if (form.perfil === 'ALUNO' && alunos.some((a) => a.matricula === form.matricula.trim())) {
                    repetidos.matricula = 'Já existe um aluno com essa matrícula.';
                }
                if (form.perfil === 'PROFESSOR' && professores.some((p) => p.siape === form.siape.trim())) {
                    repetidos.siape = 'Já existe um professor com esse SIAPE.';
                }
                setErros(repetidos);
                if (Object.keys(repetidos).length > 0) {
                    return;
                }
                return criarConta(email);
            })
            .catch((e: Error) => setErro(e.message))
            .finally(() => setEnviando(false));
    }

    function criarConta(email: string) {
        return usuarioService.criar({
            nome: form.nome.trim(),
            email,
            senha: form.senha,
            perfil: form.perfil as PerfilUsuario,
            ativo: true,
            criadoEm: new Date().toISOString()
        })
            .then((usuario) => criarDadosDoPerfil(usuario.id))
            .then(() => {
                setMensagem('Conta criada! Volte para o login e entre com o seu e-mail e senha.');
                setForm(formVazio);
            });
    }

    function criarDadosDoPerfil(usuarioId: number): Promise<unknown> {
        if (form.perfil === 'ALUNO') {
            return alunoService.criar({ usuarioId, matricula: form.matricula.trim(), cursoId: Number(form.cursoId) });
        }
        if (form.perfil === 'PROFESSOR') {
            return professorService.criar({
                usuarioId,
                siape: form.siape.trim(),
                titulacao: form.titulacao as Titulacao,
                areaAtuacao: form.areaAtuacao.trim(),
                externo: form.externo === 'sim',
                instituicaoOrigem: form.instituicaoOrigem.trim()
            });
        }
        return Promise.resolve();
    }

    const opcoesCursos = cursos.map((c) => ({ value: String(c.id), label: `${c.codigo} – ${c.nome}` }));

    return (
        <div className="container min-vh-100 d-flex align-items-center justify-content-center py-4">
            <div className="row w-100 justify-content-center">
                <div className="col-md-8 col-lg-6">
                    <h2 className="text-center mb-4">
                        <i className="bi bi-mortarboard-fill me-2" />
                        BancaTCC
                    </h2>
                    <Card title="Criar conta">
                        {erro && <Alert variant="danger" onClose={() => setErro('')}>{erro}</Alert>}
                        {mensagem && <Alert variant="success" onClose={() => setMensagem('')}>{mensagem}</Alert>}
                        <form onSubmit={cadastrar} noValidate>
                            <Select label="Perfil" name="perfil" value={form.perfil} onChange={alterar} options={perfis} error={erros.perfil} />
                            <div className="row">
                                <div className="col-md-6">
                                    <Input label="Nome" name="nome" value={form.nome} onChange={alterar} error={erros.nome} />
                                </div>
                                <div className="col-md-6">
                                    <Input label="E-mail" name="email" type="email" value={form.email} onChange={alterar} error={erros.email} />
                                </div>
                                <div className="col-md-6">
                                    <Input label="Senha" name="senha" type="password" value={form.senha} onChange={alterar} error={erros.senha} />
                                </div>
                            </div>

                            {form.perfil === 'ALUNO' && (
                                <div className="row">
                                    {cursos.length === 0 && (
                                        <div className="col-12">
                                            <Alert variant="warning">Ainda não há cursos cadastrados. O coordenador precisa cadastrar o curso primeiro.</Alert>
                                        </div>
                                    )}
                                    <div className="col-md-6">
                                        <Input label="Matrícula" name="matricula" value={form.matricula} onChange={alterar} error={erros.matricula} />
                                    </div>
                                    <div className="col-md-6">
                                        <Select label="Curso" name="cursoId" value={form.cursoId} onChange={alterar} options={opcoesCursos} error={erros.cursoId} />
                                    </div>
                                </div>
                            )}

                            {form.perfil === 'PROFESSOR' && (
                                <div className="row">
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
                            )}

                            <div className="d-grid">
                                <Button type="submit" disabled={enviando}>
                                    {enviando ? 'Criando...' : 'Criar conta'}
                                </Button>
                            </div>
                        </form>
                    </Card>
                    <p className="text-center mt-3">
                        Já tem conta? <Link to="/login">Entrar</Link>
                    </p>
                </div>
            </div>
        </div>
    );
}
