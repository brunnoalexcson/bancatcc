import { useEffect, useState } from 'react';
import type { ChangeEvent } from 'react';
import Alert from '../components/Alert';
import Button from '../components/Button';
import Card from '../components/Card';
import Input from '../components/Input';
import Modal from '../components/Modal';
import Spinner from '../components/Spinner';
import Table from '../components/Table';
import type { NovoPeriodoLetivo, PeriodoLetivo } from '../models/PeriodoLetivo';
import { periodoService } from '../services/periodoService';
import { tccService } from '../services/tccService';

const formVazio: NovoPeriodoLetivo = {
    descricao: '',
    inicioAgendamento: '',
    fimAgendamento: '',
    prazoEnvioPreBanca: '',
    prazoEnvioVersaoFinal: ''
};

function formatarData(data: string) {
    return data.split('-').reverse().join('/');
}

export default function Periodos() {
    const [periodos, setPeriodos] = useState<PeriodoLetivo[]>([]);
    const [form, setForm] = useState(formVazio);
    const [erros, setErros] = useState<Record<string, string>>({});
    const [editandoId, setEditandoId] = useState<number | null>(null);
    const [modalAberto, setModalAberto] = useState(false);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState('');
    const [mensagem, setMensagem] = useState('');
    const [recarga, setRecarga] = useState(0);

    useEffect(() => {
        periodoService.listar()
            .then(setPeriodos)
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

    function abrirEdicao(periodo: PeriodoLetivo) {
        setForm({
            descricao: periodo.descricao,
            inicioAgendamento: periodo.inicioAgendamento,
            fimAgendamento: periodo.fimAgendamento,
            prazoEnvioPreBanca: periodo.prazoEnvioPreBanca,
            prazoEnvioVersaoFinal: periodo.prazoEnvioVersaoFinal
        });
        setEditandoId(periodo.id);
        setErros({});
        setModalAberto(true);
    }

    function salvar() {
        const novosErros: Record<string, string> = {};
        if (!form.descricao.trim()) {
            novosErros.descricao = 'Informe a descrição (ex.: 2027-1).';
        }
        if (!form.inicioAgendamento) {
            novosErros.inicioAgendamento = 'Informe o início do agendamento.';
        }
        if (!form.fimAgendamento) {
            novosErros.fimAgendamento = 'Informe o fim do agendamento.';
        } else if (form.fimAgendamento < form.inicioAgendamento) {
            novosErros.fimAgendamento = 'O fim deve ser depois do início.';
        }
        if (!form.prazoEnvioPreBanca) {
            novosErros.prazoEnvioPreBanca = 'Informe o prazo da pré-banca.';
        }
        if (!form.prazoEnvioVersaoFinal) {
            novosErros.prazoEnvioVersaoFinal = 'Informe o prazo da versão final.';
        }
        setErros(novosErros);
        if (Object.keys(novosErros).length > 0) {
            return;
        }

        const dados = { ...form, descricao: form.descricao.trim() };
        const operacao = editandoId ? periodoService.atualizar(editandoId, dados) : periodoService.criar(dados);
        operacao
            .then(() => {
                setMensagem(editandoId ? 'Período atualizado.' : 'Período cadastrado.');
                setModalAberto(false);
                setRecarga((n) => n + 1);
            })
            .catch((e: Error) => setErro(e.message));
    }

    function excluir(periodo: PeriodoLetivo) {
        if (!window.confirm(`Excluir o período ${periodo.descricao}?`)) {
            return;
        }
        tccService.listar()
            .then((tccs) => {
                if (tccs.some((t) => t.periodoId === periodo.id)) {
                    throw new Error(`O período ${periodo.descricao} tem TCCs cadastrados e não pode ser excluído.`);
                }
                return periodoService.excluir(periodo.id);
            })
            .then(() => {
                setMensagem('Período excluído.');
                setRecarga((n) => n + 1);
            })
            .catch((e: Error) => setErro(e.message));
    }

    return (
        <>
            <div className="d-flex justify-content-between align-items-center mb-3">
                <h3 className="mb-0">Períodos letivos</h3>
                <Button onClick={abrirNovo}>
                    <i className="bi bi-plus-lg me-1" />
                    Novo período
                </Button>
            </div>

            {erro && <Alert variant="danger" onClose={() => setErro('')}>{erro}</Alert>}
            {mensagem && <Alert variant="success" onClose={() => setMensagem('')}>{mensagem}</Alert>}

            <Card>
                {carregando ? <Spinner /> : (
                    <Table
                        columns={[
                            { titulo: 'Período', render: (p) => p.descricao },
                            { titulo: 'Agendamento de bancas', render: (p) => `${formatarData(p.inicioAgendamento)} a ${formatarData(p.fimAgendamento)}` },
                            { titulo: 'Prazo pré-banca', render: (p) => formatarData(p.prazoEnvioPreBanca) },
                            { titulo: 'Prazo versão final', render: (p) => formatarData(p.prazoEnvioVersaoFinal) }
                        ]}
                        data={periodos}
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
                title={editandoId ? 'Editar período' : 'Novo período'}
                onClose={() => setModalAberto(false)}
                footer={
                    <>
                        <Button variant="outline-secondary" onClick={() => setModalAberto(false)}>Cancelar</Button>
                        <Button onClick={salvar}>Salvar</Button>
                    </>
                }
            >
                <Input label="Descrição" name="descricao" value={form.descricao} onChange={alterar} placeholder="2027-1" error={erros.descricao} />
                <div className="row">
                    <div className="col-md-6">
                        <Input label="Início do agendamento" name="inicioAgendamento" type="date" value={form.inicioAgendamento} onChange={alterar} error={erros.inicioAgendamento} />
                    </div>
                    <div className="col-md-6">
                        <Input label="Fim do agendamento" name="fimAgendamento" type="date" value={form.fimAgendamento} onChange={alterar} error={erros.fimAgendamento} />
                    </div>
                    <div className="col-md-6">
                        <Input label="Prazo da pré-banca" name="prazoEnvioPreBanca" type="date" value={form.prazoEnvioPreBanca} onChange={alterar} error={erros.prazoEnvioPreBanca} />
                    </div>
                    <div className="col-md-6">
                        <Input label="Prazo da versão final" name="prazoEnvioVersaoFinal" type="date" value={form.prazoEnvioVersaoFinal} onChange={alterar} error={erros.prazoEnvioVersaoFinal} />
                    </div>
                </div>
            </Modal>
        </>
    );
}
