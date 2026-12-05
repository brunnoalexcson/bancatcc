import { useEffect, useState } from 'react';
import type { ChangeEvent } from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import Alert from '../components/Alert';
import Badge from '../components/Badge';
import Button from '../components/Button';
import Card from '../components/Card';
import Input from '../components/Input';
import Select from '../components/Select';
import Spinner from '../components/Spinner';
import Table from '../components/Table';
import TextArea from '../components/TextArea';
import type { Banca } from '../models/Banca';
import type { PeriodoLetivo } from '../models/PeriodoLetivo';
import type { ProfessorComUsuario } from '../models/Professor';
import type { StatusTcc, Tcc } from '../models/Tcc';
import type { Sessao } from '../services/authService';
import { bancaService } from '../services/bancaService';
import { periodoService } from '../services/periodoService';
import { professorService } from '../services/professorService';
import { tccService } from '../services/tccService';

const formVazio = { titulo: '', resumo: '', palavrasChave: '', orientadorId: '', coorientadorId: '', periodoId: '' };

const proximoPasso: Record<StatusTcc, string> = {
    EM_ANDAMENTO: 'Envie a versão PRE_BANCA do PDF para a aprovação do orientador.',
    APTO_BANCA: 'PDF aprovado pelo orientador. Solicite o agendamento da banca.',
    AGENDADO: 'Banca confirmada pelo coordenador. Prepare a apresentação.',
    APROVADO: 'Parabéns! TCC aprovado.',
    APROVADO_COM_RESSALVAS: 'TCC aprovado com ressalvas: envie a versão corrigida.',
    REPROVADO: 'TCC reprovado pela banca.',
    CONCLUIDO: 'TCC concluído.'
};

export default function PainelAluno() {
    const sessao = useOutletContext<Sessao>();
    const navigate = useNavigate();
    const [tcc, setTcc] = useState<Tcc | null>(null);
    const [bancas, setBancas] = useState<Banca[]>([]);
    const [professores, setProfessores] = useState<ProfessorComUsuario[]>([]);
    const [periodos, setPeriodos] = useState<PeriodoLetivo[]>([]);
    const [form, setForm] = useState(formVazio);
    const [erros, setErros] = useState<Record<string, string>>({});
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState('');
    const [mensagem, setMensagem] = useState('');
    const [recarga, setRecarga] = useState(0);

    useEffect(() => {
        Promise.all([
            tccService.listarPorAluno(sessao.alunoId),
            professorService.listarComUsuario(),
            periodoService.listar()
        ])
            .then(([tccs, listaProfessores, listaPeriodos]) => {
                setProfessores(listaProfessores);
                setPeriodos(listaPeriodos);
                const meuTcc = tccs.length > 0 ? tccs[0] : null;
                setTcc(meuTcc);
                return meuTcc ? bancaService.listarPorTcc(meuTcc.id) : [];
            })
            .then(setBancas)
            .catch((e: Error) => setErro(e.message))
            .finally(() => setCarregando(false));
    }, [sessao.alunoId, recarga]);

    function nomeProfessor(id?: number) {
        return professores.find((p) => p.id === id)?.usuario.nome || '—';
    }
    function alterar(evento: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) {
        setForm({ ...form, [evento.target.name]: evento.target.value });
    }

    function cadastrar() {
        const novosErros: Record<string, string> = {};
        if (!form.titulo.trim()) {
            novosErros.titulo = 'Informe o título.';
        }
        if (!form.resumo.trim()) {
            novosErros.resumo = 'Informe o resumo.';
        }
        if (!form.palavrasChave.trim()) {
            novosErros.palavrasChave = 'Informe as palavras-chave.';
        }
        if (!form.orientadorId) {
            novosErros.orientadorId = 'Escolha o orientador.';
        }
        if (form.coorientadorId && form.coorientadorId === form.orientadorId) {
            novosErros.coorientadorId = 'O coorientador deve ser diferente do orientador.';
        }
        if (!form.periodoId) {
            novosErros.periodoId = 'Escolha o período letivo.';
        }
        setErros(novosErros);
        if (Object.keys(novosErros).length > 0) {
            return;
        }

        tccService.criar({
            alunoId: sessao.alunoId,
            orientadorId: Number(form.orientadorId),
            coorientadorId: form.coorientadorId ? Number(form.coorientadorId) : undefined,
            periodoId: Number(form.periodoId),
            titulo: form.titulo.trim(),
            resumo: form.resumo.trim(),
            palavrasChave: form.palavrasChave.trim(),
            status: 'EM_ANDAMENTO',
            criadoEm: new Date().toISOString()
        })
            .then(() => {
                setMensagem('TCC cadastrado com sucesso.');
                setRecarga((n) => n + 1);
            })
            .catch((e: Error) => setErro(e.message));
    }

    if (carregando) {
        return <Spinner />;
    }

    const opcoesProfessores = professores.map((p) => ({ value: String(p.id), label: p.usuario.nome }));

    return (
        <>
            <h3 className="mb-1">Olá, {sessao.usuario.nome}</h3>
            <p className="text-muted">Acompanhe o andamento do seu TCC.</p>

            {erro && <Alert variant="danger" onClose={() => setErro('')}>{erro}</Alert>}
            {mensagem && <Alert variant="success" onClose={() => setMensagem('')}>{mensagem}</Alert>}

            {tcc ? (
                <>
                    <Card title={tcc.titulo}>
                        <p className="mb-2"><Badge status={tcc.status} /></p>
                        <p className="mb-1"><strong>Orientador:</strong> {nomeProfessor(tcc.orientadorId)}</p>
                        {tcc.coorientadorId !== undefined && (
                            <p className="mb-1"><strong>Coorientador:</strong> {nomeProfessor(tcc.coorientadorId)}</p>
                        )}
                        <p className="mb-1"><strong>Palavras-chave:</strong> {tcc.palavrasChave}</p>
                        <p className="mb-0 text-muted">{tcc.resumo}</p>
                    </Card>

                    <Card title="Próximo passo">
                        <p>{proximoPasso[tcc.status]}</p>
                        {(tcc.status === 'EM_ANDAMENTO' || tcc.status === 'APROVADO_COM_RESSALVAS') && <Button onClick={() => navigate('/envio-pdf')}>Enviar PDF</Button>}
                        {tcc.status === 'APTO_BANCA' && <Button onClick={() => navigate('/solicitar-banca')}>Solicitar banca</Button>}
                    </Card>

                    <Card title="Bancas">
                        <Table
                            columns={[
                                { titulo: 'Data e hora', render: (b) => new Date(b.dataHoraInicio).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }) },
                                { titulo: 'Modalidade', render: (b) => b.modalidade },
                                { titulo: 'Status', render: (b) => <Badge status={b.status} /> },
                                { titulo: 'Resultado', render: (b) => (b.resultado ? <><Badge status={b.resultado} /> nota {b.notaFinal}</> : '—') }
                            ]}
                            data={bancas}
                            mensagemVazia="Nenhuma banca solicitada."
                        />
                    </Card>
                </>
            ) : (
                <Card title="Cadastrar TCC">
                    <Input label="Título" name="titulo" value={form.titulo} onChange={alterar} error={erros.titulo} />
                    <TextArea label="Resumo" name="resumo" value={form.resumo} onChange={alterar} rows={4} error={erros.resumo} />
                    <Input
                        label="Palavras-chave"
                        name="palavrasChave"
                        value={form.palavrasChave}
                        onChange={alterar}
                        placeholder="separadas por vírgula"
                        error={erros.palavrasChave}
                    />
                    <div className="row">
                        <div className="col-md-4">
                            <Select label="Orientador" name="orientadorId" value={form.orientadorId} onChange={alterar} options={opcoesProfessores} error={erros.orientadorId} />
                        </div>
                        <div className="col-md-4">
                            <Select
                                label="Coorientador (opcional)"
                                name="coorientadorId"
                                value={form.coorientadorId}
                                onChange={alterar}
                                options={opcoesProfessores}
                                placeholder="Sem coorientador"
                                error={erros.coorientadorId}
                            />
                        </div>
                        <div className="col-md-4">
                            <Select
                                label="Período letivo"
                                name="periodoId"
                                value={form.periodoId}
                                onChange={alterar}
                                options={periodos.map((p) => ({ value: String(p.id), label: p.descricao }))}
                                error={erros.periodoId}
                            />
                        </div>
                    </div>
                    <Button onClick={cadastrar}>Cadastrar TCC</Button>
                </Card>
            )}
        </>
    );
}
