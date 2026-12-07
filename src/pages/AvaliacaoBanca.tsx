import { useEffect, useState } from 'react';
import type { ChangeEvent } from 'react';
import { useOutletContext } from 'react-router-dom';
import Alert from '../components/Alert';
import Badge from '../components/Badge';
import Button from '../components/Button';
import Card from '../components/Card';
import Input from '../components/Input';
import Modal from '../components/Modal';
import Select from '../components/Select';
import Spinner from '../components/Spinner';
import Table from '../components/Table';
import TextArea from '../components/TextArea';
import { algumMembroExigeCorrecoes, calcularNotaFinal } from '../models/Avaliacao';
import type { Avaliacao } from '../models/Avaliacao';
import { definirResultado } from '../models/Banca';
import type { BancaDetalhada } from '../models/Banca';
import type { MembroBanca } from '../models/MembroBanca';
import type { Sala } from '../models/Sala';
import type { Sessao } from '../services/authService';
import { avaliacaoService } from '../services/avaliacaoService';
import { bancaService } from '../services/bancaService';
import { membroBancaService } from '../services/membroBancaService';
import { salaService } from '../services/salaService';
import { tccService } from '../services/tccService';

interface Participacao {
    id: number;
    membro: MembroBanca;
    banca: BancaDetalhada;
    avaliacao?: Avaliacao;
}

const formVazio = { nota: '', parecer: '', exigeCorrecoes: 'nao' };

export default function AvaliacaoBanca() {
    const sessao = useOutletContext<Sessao>();
    const [membros, setMembros] = useState<MembroBanca[]>([]);
    const [bancas, setBancas] = useState<BancaDetalhada[]>([]);
    const [avaliacoes, setAvaliacoes] = useState<Avaliacao[]>([]);
    const [salas, setSalas] = useState<Sala[]>([]);
    const [selecionada, setSelecionada] = useState<Participacao | null>(null);
    const [form, setForm] = useState(formVazio);
    const [erros, setErros] = useState<Record<string, string>>({});
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState('');
    const [mensagem, setMensagem] = useState('');
    const [recarga, setRecarga] = useState(0);

    useEffect(() => {
        Promise.all([
            membroBancaService.listarPorProfessor(sessao.professorId),
            bancaService.listarDetalhadas(),
            avaliacaoService.listar(),
            salaService.listar()
        ])
            .then(([listaMembros, listaBancas, listaAvaliacoes, listaSalas]) => {
                setMembros(listaMembros);
                setBancas(listaBancas);
                setAvaliacoes(listaAvaliacoes);
                setSalas(listaSalas);
            })
            .catch((e: Error) => setErro(e.message))
            .finally(() => setCarregando(false));
    }, [sessao.professorId, recarga]);

    const participacoes: Participacao[] = [];
    membros.forEach((membro) => {
        const banca = bancas.find((b) => b.id === membro.bancaId);
        if (banca) {
            const avaliacao = avaliacoes.find((a) => a.membroBancaId === membro.id);
            participacoes.push({ id: membro.id, membro, banca, avaliacao });
        }
    });

    function alterar(evento: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) {
        setForm({ ...form, [evento.target.name]: evento.target.value });
    }

    function abrirAvaliacao(participacao: Participacao) {
        setSelecionada(participacao);
        setForm(formVazio);
        setErros({});
    }

    function registrar() {
        if (!selecionada) {
            return;
        }
        const nota = Number(form.nota);
        const novosErros: Record<string, string> = {};
        if (form.nota === '' || Number.isNaN(nota) || nota < 0 || nota > 10) {
            novosErros.nota = 'Informe uma nota de 0 a 10.';
        }
        if (!form.parecer.trim()) {
            novosErros.parecer = 'Escreva o parecer.';
        }
        setErros(novosErros);
        if (Object.keys(novosErros).length > 0) {
            return;
        }

        const { banca, membro } = selecionada;
        avaliacaoService.criar({
            membroBancaId: membro.id,
            nota,
            parecer: form.parecer.trim(),
            exigeCorrecoes: form.exigeCorrecoes === 'sim',
            registradaEm: new Date().toISOString()
        })
            .then((novaAvaliacao) => calcularResultado(banca, novaAvaliacao))
            .then((texto) => {
                setMensagem(texto);
                setSelecionada(null);
                setRecarga((n) => n + 1);
            })
            .catch((e: Error) => setErro(e.message));
    }

    function calcularResultado(banca: BancaDetalhada, novaAvaliacao: Avaliacao) {
        const titulares = banca.membrosBanca.filter((m) => m.papel !== 'SUPLENTE');
        const avaliacoesDosTitulares = [...avaliacoes, novaAvaliacao]
            .filter((a) => titulares.some((m) => m.id === a.membroBancaId));

        if (avaliacoesDosTitulares.length < titulares.length) {
            return Promise.resolve('Avaliação registrada. Aguardando os demais membros da banca.');
        }

        const media = calcularNotaFinal(avaliacoesDosTitulares);
        const resultado = definirResultado(media, algumMembroExigeCorrecoes(avaliacoesDosTitulares));
        return Promise.all([
            bancaService.atualizar(banca.id, { notaFinal: media, resultado, status: 'REALIZADA' }),
            tccService.atualizar(banca.tccId, { status: resultado })
        ]).then(() => `Avaliação registrada. Banca concluída: média ${media} — ${resultado}.`);
    }

    if (carregando) {
        return <Spinner />;
    }

    return (
        <>
            <h3 className="mb-3">Minhas bancas</h3>

            {erro && <Alert variant="danger" onClose={() => setErro('')}>{erro}</Alert>}
            {mensagem && <Alert variant="success" onClose={() => setMensagem('')}>{mensagem}</Alert>}

            <Card>
                <Table
                    columns={[
                        { titulo: 'Data e hora', render: (p) => new Date(p.banca.dataHoraInicio).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }) },
                        { titulo: 'TCC', render: (p) => p.banca.tcc.titulo },
                        { titulo: 'Local', render: (p) => salas.find((s) => s.id === p.banca.salaId)?.nome || 'Remota' },
                        { titulo: 'Papel', render: (p) => <Badge status={p.membro.papel} /> },
                        { titulo: 'Banca', render: (p) => <Badge status={p.banca.status} /> },
                        { titulo: 'Minha nota', render: (p) => (p.avaliacao ? p.avaliacao.nota : '—') },
                        { titulo: 'Resultado', render: (p) => (p.banca.resultado ? <Badge status={p.banca.resultado} /> : '—') }
                    ]}
                    data={participacoes}
                    mensagemVazia="Você não participa de nenhuma banca."
                    renderActions={(p) => (p.membro.papel !== 'SUPLENTE' && p.banca.status === 'CONFIRMADA' && !p.avaliacao
                        ? <Button size="sm" onClick={() => abrirAvaliacao(p)}>Avaliar</Button>
                        : '—')}
                />
            </Card>

            <Modal
                show={selecionada !== null}
                title="Avaliação da banca"
                onClose={() => setSelecionada(null)}
                footer={
                    <>
                        <Button variant="outline-secondary" onClick={() => setSelecionada(null)}>Cancelar</Button>
                        <Button onClick={registrar}>Registrar avaliação</Button>
                    </>
                }
            >
                <p className="text-muted">{selecionada?.banca.tcc.titulo}</p>
                <div className="row">
                    <div className="col-md-6">
                        <Input label="Nota (0 a 10)" name="nota" type="number" value={form.nota} onChange={alterar} error={erros.nota} />
                    </div>
                    <div className="col-md-6">
                        <Select
                            label="Exigir correções?"
                            name="exigeCorrecoes"
                            value={form.exigeCorrecoes}
                            onChange={alterar}
                            options={[{ value: 'nao', label: 'Não' }, { value: 'sim', label: 'Sim' }]}
                        />
                    </div>
                </div>
                <TextArea label="Parecer" name="parecer" value={form.parecer} onChange={alterar} rows={4} error={erros.parecer} />
            </Modal>
        </>
    );
}
