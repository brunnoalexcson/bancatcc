import { useEffect, useState } from 'react';
import Alert from '../components/Alert';
import Badge from '../components/Badge';
import Button from '../components/Button';
import Card from '../components/Card';
import Input from '../components/Input';
import Modal from '../components/Modal';
import Select from '../components/Select';
import Spinner from '../components/Spinner';
import Table from '../components/Table';
import type { AlunoComUsuario } from '../models/Aluno';
import { existeConflitoDeHorario } from '../models/Banca';
import type { BancaDetalhada } from '../models/Banca';
import type { Sala } from '../models/Sala';
import { alunoService } from '../services/alunoService';
import { bancaService } from '../services/bancaService';
import { salaService } from '../services/salaService';
import { tccService } from '../services/tccService';

const filtros = ['SOLICITADA', 'CONFIRMADA', 'REAGENDADA', 'REALIZADA', 'CANCELADA'].map((status) => ({ value: status, label: status }));

function verificarConflito(banca: BancaDetalhada, dataHora: string) {
    if (!banca.salaId) {
        return Promise.resolve(false);
    }
    return bancaService.listarPorSala(banca.salaId)
        .then((bancasDaSala) => existeConflitoDeHorario(bancasDaSala, dataHora, banca.duracaoMinutos, banca.id));
}

export default function AgendaBancas() {
    const [bancas, setBancas] = useState<BancaDetalhada[]>([]);
    const [alunos, setAlunos] = useState<AlunoComUsuario[]>([]);
    const [salas, setSalas] = useState<Sala[]>([]);
    const [filtro, setFiltro] = useState('');
    const [reagendando, setReagendando] = useState<BancaDetalhada | null>(null);
    const [novaData, setNovaData] = useState('');
    const [erroData, setErroData] = useState('');
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState('');
    const [mensagem, setMensagem] = useState('');
    const [recarga, setRecarga] = useState(0);

    useEffect(() => {
        Promise.all([bancaService.listarDetalhadas(), alunoService.listarComUsuario(), salaService.listar()])
            .then(([listaBancas, listaAlunos, listaSalas]) => {
                setBancas(listaBancas.sort((a, b) => a.dataHoraInicio.localeCompare(b.dataHoraInicio)));
                setAlunos(listaAlunos);
                setSalas(listaSalas);
            })
            .catch((e: Error) => setErro(e.message))
            .finally(() => setCarregando(false));
    }, [recarga]);

    function nomeAluno(alunoId: number) {
        return alunos.find((a) => a.id === alunoId)?.usuario.nome || '—';
    }

    function concluir(texto: string) {
        setMensagem(texto);
        setErro('');
        setRecarga((n) => n + 1);
    }

    function confirmar(banca: BancaDetalhada) {
        verificarConflito(banca, banca.dataHoraInicio)
            .then((conflito) => {
                if (conflito) {
                    throw new Error('Sala ocupada nesse horário: reagende a banca antes de confirmar.');
                }
                return Promise.all([
                    bancaService.atualizar(banca.id, { status: 'CONFIRMADA' }),
                    tccService.atualizar(banca.tccId, { status: 'AGENDADO' })
                ]);
            })
            .then(() => concluir('Banca confirmada.'))
            .catch((e: Error) => setErro(e.message));
    }

    function cancelar(banca: BancaDetalhada) {
        if (!window.confirm(`Cancelar a banca de "${banca.tcc.titulo}"?`)) {
            return;
        }
        Promise.all([
            bancaService.atualizar(banca.id, { status: 'CANCELADA' }),
            tccService.atualizar(banca.tccId, { status: 'APTO_BANCA' })
        ])
            .then(() => concluir('Banca cancelada.'))
            .catch((e: Error) => setErro(e.message));
    }

    function abrirReagendamento(banca: BancaDetalhada) {
        setReagendando(banca);
        setNovaData(banca.dataHoraInicio.slice(0, 16));
        setErroData('');
    }

    function salvarReagendamento() {
        if (!reagendando) {
            return;
        }
        if (!novaData) {
            setErroData('Informe a nova data e hora.');
            return;
        }
        const banca = reagendando;
        verificarConflito(banca, novaData)
            .then((conflito) => {
                if (conflito) {
                    throw new Error('Sala ocupada nesse horário.');
                }
                return bancaService.atualizar(banca.id, { dataHoraInicio: novaData, status: 'REAGENDADA' });
            })
            .then(() => {
                setReagendando(null);
                concluir('Banca reagendada. Confirme o novo horário.');
            })
            .catch((e: Error) => setErroData(e.message));
    }

    if (carregando) {
        return <Spinner />;
    }

    const visiveis = filtro ? bancas.filter((b) => b.status === filtro) : bancas;
    const indicadores = ['SOLICITADA', 'CONFIRMADA', 'REALIZADA'].map((status) => ({
        status,
        total: bancas.filter((b) => b.status === status).length
    }));

    return (
        <>
            <h3 className="mb-3">Agenda de bancas</h3>

            {erro && <Alert variant="danger" onClose={() => setErro('')}>{erro}</Alert>}
            {mensagem && <Alert variant="success" onClose={() => setMensagem('')}>{mensagem}</Alert>}

            <div className="row">
                {indicadores.map((indicador) => (
                    <div className="col-md-4" key={indicador.status}>
                        <Card>
                            <div className="text-muted small">{indicador.status}</div>
                            <div className="fs-3 fw-bold">{indicador.total}</div>
                        </Card>
                    </div>
                ))}
            </div>

            <Card>
                <div className="row">
                    <div className="col-md-4">
                        <Select
                            label="Filtrar por status"
                            name="filtro"
                            value={filtro}
                            onChange={(evento) => setFiltro(evento.target.value)}
                            options={filtros}
                            placeholder="Todos os status"
                        />
                    </div>
                </div>
                <Table
                    columns={[
                        { titulo: 'Data e hora', render: (b) => new Date(b.dataHoraInicio).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }) },
                        { titulo: 'Aluno', render: (b) => nomeAluno(b.tcc.alunoId) },
                        { titulo: 'Título', render: (b) => b.tcc.titulo },
                        { titulo: 'Local', render: (b) => salas.find((s) => s.id === b.salaId)?.nome || 'Remota' },
                        { titulo: 'Status', render: (b) => <Badge status={b.status} /> },
                        { titulo: 'Resultado', render: (b) => (b.resultado ? <><Badge status={b.resultado} /> {b.notaFinal}</> : '—') }
                    ]}
                    data={visiveis}
                    mensagemVazia="Nenhuma banca com esse status."
                    renderActions={(b) => (
                        <div className="d-flex gap-2">
                            {(b.status === 'SOLICITADA' || b.status === 'REAGENDADA') && (
                                <Button size="sm" variant="success" onClick={() => confirmar(b)}>Confirmar</Button>
                            )}
                            {(b.status === 'SOLICITADA' || b.status === 'CONFIRMADA' || b.status === 'REAGENDADA') && (
                                <>
                                    <Button size="sm" variant="outline-secondary" onClick={() => abrirReagendamento(b)}>Reagendar</Button>
                                    <Button size="sm" variant="outline-secondary" onClick={() => cancelar(b)}>Cancelar</Button>
                                </>
                            )}
                        </div>
                    )}
                />
            </Card>

            <Modal
                show={reagendando !== null}
                title="Reagendar banca"
                onClose={() => setReagendando(null)}
                footer={
                    <>
                        <Button variant="outline-secondary" onClick={() => setReagendando(null)}>Cancelar</Button>
                        <Button onClick={salvarReagendamento}>Salvar</Button>
                    </>
                }
            >
                <p className="text-muted">{reagendando?.tcc.titulo}</p>
                <Input
                    label="Nova data e hora"
                    name="novaData"
                    type="datetime-local"
                    value={novaData}
                    onChange={(evento) => setNovaData(evento.target.value)}
                    error={erroData}
                />
            </Modal>
        </>
    );
}
