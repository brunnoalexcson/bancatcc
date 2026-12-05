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
import type { NovaSala, Sala } from '../models/Sala';
import { bancaService } from '../services/bancaService';
import { salaService } from '../services/salaService';

const formVazio = { nome: '', bloco: '', capacidade: '', possuiProjetor: 'sim' };

export default function Salas() {
    const [salas, setSalas] = useState<Sala[]>([]);
    const [form, setForm] = useState(formVazio);
    const [erros, setErros] = useState<Record<string, string>>({});
    const [editandoId, setEditandoId] = useState<number | null>(null);
    const [modalAberto, setModalAberto] = useState(false);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState('');
    const [mensagem, setMensagem] = useState('');
    const [recarga, setRecarga] = useState(0);

    useEffect(() => {
        salaService.listar()
            .then(setSalas)
            .catch((e: Error) => setErro(e.message))
            .finally(() => setCarregando(false));
    }, [recarga]);

    function alterar(evento: ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
        setForm({ ...form, [evento.target.name]: evento.target.value });
    }

    function abrirNova() {
        setForm(formVazio);
        setEditandoId(null);
        setErros({});
        setModalAberto(true);
    }

    function abrirEdicao(sala: Sala) {
        setForm({
            nome: sala.nome,
            bloco: sala.bloco,
            capacidade: String(sala.capacidade),
            possuiProjetor: sala.possuiProjetor ? 'sim' : 'nao'
        });
        setEditandoId(sala.id);
        setErros({});
        setModalAberto(true);
    }

    function salvar() {
        const novosErros: Record<string, string> = {};
        if (!form.nome.trim()) {
            novosErros.nome = 'Informe o nome da sala.';
        }
        if (!form.bloco.trim()) {
            novosErros.bloco = 'Informe o bloco.';
        }
        if (Number(form.capacidade) <= 0) {
            novosErros.capacidade = 'Informe uma capacidade maior que zero.';
        }
        setErros(novosErros);
        if (Object.keys(novosErros).length > 0) {
            return;
        }

        const dados: NovaSala = {
            nome: form.nome.trim(),
            bloco: form.bloco.trim(),
            capacidade: Number(form.capacidade),
            possuiProjetor: form.possuiProjetor === 'sim'
        };
        const operacao = editandoId ? salaService.atualizar(editandoId, dados) : salaService.criar(dados);
        operacao
            .then(() => {
                setMensagem(editandoId ? 'Sala atualizada.' : 'Sala cadastrada.');
                setModalAberto(false);
                setRecarga((n) => n + 1);
            })
            .catch((e: Error) => setErro(e.message));
    }

    function excluir(sala: Sala) {
        if (!window.confirm(`Excluir a sala ${sala.nome}?`)) {
            return;
        }
        bancaService.listarPorSala(sala.id)
            .then((bancas) => {
                if (bancas.length > 0) {
                    throw new Error(`A sala ${sala.nome} tem bancas cadastradas e não pode ser excluída.`);
                }
                return salaService.excluir(sala.id);
            })
            .then(() => {
                setMensagem('Sala excluída.');
                setRecarga((n) => n + 1);
            })
            .catch((e: Error) => setErro(e.message));
    }

    return (
        <>
            <div className="d-flex justify-content-between align-items-center mb-3">
                <h3 className="mb-0">Salas</h3>
                <Button onClick={abrirNova}>
                    <i className="bi bi-plus-lg me-1" />
                    Nova sala
                </Button>
            </div>

            {erro && <Alert variant="danger" onClose={() => setErro('')}>{erro}</Alert>}
            {mensagem && <Alert variant="success" onClose={() => setMensagem('')}>{mensagem}</Alert>}

            <Card>
                {carregando ? <Spinner /> : (
                    <Table
                        columns={[
                            { titulo: 'Nome', render: (s) => s.nome },
                            { titulo: 'Bloco', render: (s) => s.bloco },
                            { titulo: 'Capacidade', render: (s) => s.capacidade },
                            { titulo: 'Projetor', render: (s) => (s.possuiProjetor ? 'Sim' : 'Não') }
                        ]}
                        data={salas}
                        renderActions={(s) => (
                            <div className="d-flex gap-2">
                                <Button size="sm" variant="outline-primary" onClick={() => abrirEdicao(s)}>Editar</Button>
                                <Button size="sm" variant="outline-secondary" onClick={() => excluir(s)}>Excluir</Button>
                            </div>
                        )}
                    />
                )}
            </Card>

            <Modal
                show={modalAberto}
                title={editandoId ? 'Editar sala' : 'Nova sala'}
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
                        <Input label="Bloco" name="bloco" value={form.bloco} onChange={alterar} error={erros.bloco} />
                    </div>
                    <div className="col-md-6">
                        <Input label="Capacidade" name="capacidade" type="number" value={form.capacidade} onChange={alterar} error={erros.capacidade} />
                    </div>
                    <div className="col-md-6">
                        <Select
                            label="Projetor"
                            name="possuiProjetor"
                            value={form.possuiProjetor}
                            onChange={alterar}
                            options={[{ value: 'sim', label: 'Sim' }, { value: 'nao', label: 'Não' }]}
                        />
                    </div>
                </div>
            </Modal>
        </>
    );
}
