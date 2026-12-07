import { useEffect, useState } from 'react';
import type { ChangeEvent } from 'react';
import { useOutletContext } from 'react-router-dom';
import Alert from '../components/Alert';
import Button from '../components/Button';
import Card from '../components/Card';
import Input from '../components/Input';
import Select from '../components/Select';
import Spinner from '../components/Spinner';
import type { ArquivoTcc } from '../models/ArquivoTcc';
import { existeConflitoDeHorario } from '../models/Banca';
import type { Banca, ModalidadeBanca } from '../models/Banca';
import type { ProfessorComUsuario } from '../models/Professor';
import type { Sala } from '../models/Sala';
import type { Tcc } from '../models/Tcc';
import type { Sessao } from '../services/authService';
import { arquivoService } from '../services/arquivoService';
import { bancaService } from '../services/bancaService';
import { membroBancaService } from '../services/membroBancaService';
import { professorService } from '../services/professorService';
import { salaService } from '../services/salaService';
import { tccService } from '../services/tccService';

const formVazio = {
    presidente: '',
    avaliador1: '',
    avaliador2: '',
    suplente: '',
    dataHora: '',
    duracao: '90',
    modalidade: 'PRESENCIAL',
    salaId: '',
    linkRemoto: ''
};

const modalidades = [
    { value: 'PRESENCIAL', label: 'Presencial' },
    { value: 'REMOTA', label: 'Remota' },
    { value: 'HIBRIDA', label: 'Híbrida' }
];

const duracoes = [
    { value: '60', label: '60 minutos' },
    { value: '90', label: '90 minutos' },
    { value: '120', label: '120 minutos' }
];

export default function SolicitarBanca() {
    const sessao = useOutletContext<Sessao>();
    const [tcc, setTcc] = useState<Tcc | null>(null);
    const [arquivos, setArquivos] = useState<ArquivoTcc[]>([]);
    const [bancas, setBancas] = useState<Banca[]>([]);
    const [professores, setProfessores] = useState<ProfessorComUsuario[]>([]);
    const [salas, setSalas] = useState<Sala[]>([]);
    const [form, setForm] = useState(formVazio);
    const [erros, setErros] = useState<Record<string, string>>({});
    const [carregando, setCarregando] = useState(true);
    const [enviando, setEnviando] = useState(false);
    const [erro, setErro] = useState('');
    const [mensagem, setMensagem] = useState('');
    const [recarga, setRecarga] = useState(0);

    useEffect(() => {
        Promise.all([
            tccService.listarPorAluno(sessao.alunoId),
            arquivoService.listar(),
            bancaService.listar(),
            professorService.listarComUsuario(),
            salaService.listar()
        ])
            .then(([tccs, listaArquivos, listaBancas, listaProfessores, listaSalas]) => {
                const meuTcc = tccs.length > 0 ? tccs[0] : null;
                setTcc(meuTcc);
                setArquivos(listaArquivos.filter((a) => a.tccId === meuTcc?.id));
                setBancas(listaBancas.filter((b) => b.tccId === meuTcc?.id));
                setProfessores(listaProfessores);
                setSalas(listaSalas);
            })
            .catch((e: Error) => setErro(e.message))
            .finally(() => setCarregando(false));
    }, [sessao.alunoId, recarga]);

    function alterar(evento: ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
        setForm({ ...form, [evento.target.name]: evento.target.value });
    }

    if (carregando) {
        return <Spinner />;
    }
    if (!tcc) {
        return <Alert variant="warning">Cadastre o seu TCC em "Meu TCC" antes de solicitar a banca.</Alert>;
    }

    const tccAtual = tcc;
    const arquivoAprovado = arquivos.find((a) => a.tipo === 'PRE_BANCA' && a.status === 'APROVADO_ORIENTADOR');
    const bancaAtiva = bancas.find((b) => b.status === 'SOLICITADA' || b.status === 'CONFIRMADA' || b.status === 'REAGENDADA');
    const presidente = form.presidente || String(tccAtual.orientadorId);
    const opcoesMembros = professores.map((p) => ({
        value: String(p.id),
        label: p.externo ? `${p.usuario.nome} (externo – ${p.instituicaoOrigem})` : p.usuario.nome
    }));
    const opcoesSalas = salas.map((s) => ({
        value: String(s.id),
        label: `${s.nome} – ${s.bloco} (${s.capacidade} lugares${s.possuiProjetor ? ', projetor' : ''})`
    }));

    let aviso = '';
    if (bancaAtiva) {
        const data = new Date(bancaAtiva.dataHoraInicio).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });
        aviso = `Você já tem uma banca ${bancaAtiva.status} para ${data}.`;
    } else if (tccAtual.status !== 'APTO_BANCA' || !arquivoAprovado) {
        aviso = 'A banca só pode ser solicitada quando o TCC estiver APTO_BANCA, ou seja, com a versão PRE_BANCA do PDF aprovada pelo orientador.';
    }

    function enviar() {
        const novosErros: Record<string, string> = {};
        if (!form.avaliador1) {
            novosErros.avaliador1 = 'Escolha o primeiro avaliador.';
        } else if (form.avaliador1 === presidente) {
            novosErros.avaliador1 = 'O avaliador não pode ser o presidente.';
        }
        if (!form.avaliador2) {
            novosErros.avaliador2 = 'Escolha o segundo avaliador.';
        } else if (form.avaliador2 === form.avaliador1) {
            novosErros.avaliador2 = 'Os avaliadores devem ser diferentes.';
        } else if (form.avaliador2 === presidente) {
            novosErros.avaliador2 = 'O avaliador não pode ser o presidente.';
        }
        if (!form.suplente) {
            novosErros.suplente = 'Escolha o suplente.';
        } else if (form.suplente === form.avaliador1 || form.suplente === form.avaliador2) {
            novosErros.suplente = 'O suplente não pode ser um dos avaliadores.';
        } else if (form.suplente === presidente) {
            novosErros.suplente = 'O suplente não pode ser o presidente.';
        }
        if (!form.dataHora) {
            novosErros.dataHora = 'Informe a data e a hora.';
        } else if (new Date(form.dataHora) <= new Date()) {
            novosErros.dataHora = 'A data precisa ser no futuro.';
        }
        if (form.modalidade !== 'REMOTA' && !form.salaId) {
            novosErros.salaId = 'Escolha a sala.';
        }
        if (form.modalidade !== 'PRESENCIAL' && !form.linkRemoto.trim()) {
            novosErros.linkRemoto = 'Informe o link da reunião.';
        }
        setErros(novosErros);
        if (Object.keys(novosErros).length > 0 || !arquivoAprovado) {
            return;
        }

        const salaId = form.modalidade !== 'REMOTA' ? Number(form.salaId) : undefined;
        const duracao = Number(form.duracao);
        const arquivoId = arquivoAprovado.id;
        const verificacao = salaId
            ? bancaService.listarPorSala(salaId).then((lista) => existeConflitoDeHorario(lista, form.dataHora, duracao))
            : Promise.resolve(false);

        setEnviando(true);
        verificacao
            .then((conflito) => {
                if (conflito) {
                    setErros({ salaId: 'Sala ocupada nesse horário. Escolha outro horário ou outra sala.' });
                    return;
                }
                return criarBanca(salaId, duracao, arquivoId);
            })
            .catch((e: Error) => setErro(e.message))
            .finally(() => setEnviando(false));
    }

    function criarBanca(salaId: number | undefined, duracao: number, arquivoId: number) {
        const presidenteEhOrientador = Number(presidente) === tccAtual.orientadorId;
        return bancaService.criar({
            tccId: tccAtual.id,
            salaId,
            arquivoAvaliadoId: arquivoId,
            dataHoraInicio: form.dataHora,
            duracaoMinutos: duracao,
            modalidade: form.modalidade as ModalidadeBanca,
            linkRemoto: form.modalidade !== 'PRESENCIAL' ? form.linkRemoto.trim() : undefined,
            status: 'SOLICITADA',
            criadoEm: new Date().toISOString()
        })
            .then((banca) => Promise.all([
                membroBancaService.criar({
                    bancaId: banca.id,
                    professorId: Number(presidente),
                    papel: 'PRESIDENTE',
                    statusConvite: presidenteEhOrientador ? 'ACEITO' : 'PENDENTE',
                    respondidoEm: presidenteEhOrientador ? new Date().toISOString() : undefined
                }),
                membroBancaService.criar({ bancaId: banca.id, professorId: Number(form.avaliador1), papel: 'AVALIADOR', statusConvite: 'PENDENTE' }),
                membroBancaService.criar({ bancaId: banca.id, professorId: Number(form.avaliador2), papel: 'AVALIADOR', statusConvite: 'PENDENTE' }),
                membroBancaService.criar({ bancaId: banca.id, professorId: Number(form.suplente), papel: 'SUPLENTE', statusConvite: 'PENDENTE' })
            ]))
            .then(() => {
                setMensagem('Banca solicitada! Aguarde a confirmação do coordenador.');
                setForm(formVazio);
                setRecarga((n) => n + 1);
            });
    }

    return (
        <>
            <h3 className="mb-1">Solicitar agendamento de banca</h3>
            <p className="text-muted">TCC: {tccAtual.titulo}</p>

            {erro && <Alert variant="danger" onClose={() => setErro('')}>{erro}</Alert>}
            {mensagem && <Alert variant="success" onClose={() => setMensagem('')}>{mensagem}</Alert>}

            {aviso ? (
                <Alert variant="warning">{aviso}</Alert>
            ) : (
                <div className="row">
                    <div className="col-lg-6">
                        <Card title="1. Membros da banca">
                            <Select label="Presidente" name="presidente" value={presidente} onChange={alterar} options={opcoesMembros} />
                            <Select label="Avaliador 1" name="avaliador1" value={form.avaliador1} onChange={alterar} options={opcoesMembros} error={erros.avaliador1} />
                            <Select label="Avaliador 2" name="avaliador2" value={form.avaliador2} onChange={alterar} options={opcoesMembros} error={erros.avaliador2} />
                            <Select label="Suplente" name="suplente" value={form.suplente} onChange={alterar} options={opcoesMembros} error={erros.suplente} />
                        </Card>
                    </div>
                    <div className="col-lg-6">
                        <Card title="2. Data, local e modalidade">
                            <div className="row">
                                <div className="col-md-7">
                                    <Input label="Data e hora" name="dataHora" type="datetime-local" value={form.dataHora} onChange={alterar} error={erros.dataHora} />
                                </div>
                                <div className="col-md-5">
                                    <Select label="Duração" name="duracao" value={form.duracao} onChange={alterar} options={duracoes} />
                                </div>
                            </div>
                            <Select label="Modalidade" name="modalidade" value={form.modalidade} onChange={alterar} options={modalidades} />
                            {form.modalidade !== 'REMOTA' && (
                                <Select
                                    label="Sala"
                                    name="salaId"
                                    value={form.salaId}
                                    onChange={alterar}
                                    options={opcoesSalas}
                                    error={erros.salaId}
                                />
                            )}
                            {form.modalidade !== 'PRESENCIAL' && (
                                <Input label="Link da reunião" name="linkRemoto" value={form.linkRemoto} onChange={alterar} placeholder="https://meet.google.com/..." error={erros.linkRemoto} />
                            )}
                            <div className="d-grid">
                                <Button onClick={enviar} disabled={enviando}>
                                    {enviando ? 'Enviando...' : 'Enviar solicitação'}
                                </Button>
                            </div>
                        </Card>
                    </div>
                </div>
            )}
        </>
    );
}
