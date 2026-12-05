import { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import Alert from '../components/Alert';
import Badge from '../components/Badge';
import Button from '../components/Button';
import Card from '../components/Card';
import Spinner from '../components/Spinner';
import Table from '../components/Table';
import type { AlunoComUsuario } from '../models/Aluno';
import type { ArquivoTcc, StatusArquivo } from '../models/ArquivoTcc';
import type { Tcc } from '../models/Tcc';
import type { Sessao } from '../services/authService';
import { alunoService } from '../services/alunoService';
import { arquivoService } from '../services/arquivoService';
import { tccService } from '../services/tccService';

export default function Orientandos() {
    const sessao = useOutletContext<Sessao>();
    const [tccs, setTccs] = useState<Tcc[]>([]);
    const [alunos, setAlunos] = useState<AlunoComUsuario[]>([]);
    const [arquivos, setArquivos] = useState<ArquivoTcc[]>([]);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState('');
    const [mensagem, setMensagem] = useState('');
    const [recarga, setRecarga] = useState(0);

    useEffect(() => {
        Promise.all([
            tccService.listarPorOrientador(sessao.professorId),
            alunoService.listarComUsuario(),
            arquivoService.listar()
        ])
            .then(([listaTccs, listaAlunos, listaArquivos]) => {
                setTccs(listaTccs);
                setAlunos(listaAlunos);
                setArquivos(listaArquivos);
            })
            .catch((e: Error) => setErro(e.message))
            .finally(() => setCarregando(false));
    }, [sessao.professorId, recarga]);

    function nomeAluno(alunoId: number) {
        return alunos.find((a) => a.id === alunoId)?.usuario.nome || '—';
    }

    function analisar(arquivo: ArquivoTcc, tcc: Tcc, status: StatusArquivo) {
        const liberaBanca = status === 'APROVADO_ORIENTADOR' && arquivo.tipo === 'PRE_BANCA' && tcc.status === 'EM_ANDAMENTO';
        arquivoService.atualizar(arquivo.id, { status })
            .then(() => {
                if (liberaBanca) {
                    return tccService.atualizar(tcc.id, { status: 'APTO_BANCA' });
                }
            })
            .then(() => {
                setMensagem(status === 'APROVADO_ORIENTADOR' ? `Versão v${arquivo.versao} aprovada.` : `Versão v${arquivo.versao} rejeitada.`);
                setRecarga((n) => n + 1);
            })
            .catch((e: Error) => setErro(e.message));
    }

    if (carregando) {
        return <Spinner />;
    }

    return (
        <>
            <h3 className="mb-3">Orientandos</h3>

            {erro && <Alert variant="danger" onClose={() => setErro('')}>{erro}</Alert>}
            {mensagem && <Alert variant="success" onClose={() => setMensagem('')}>{mensagem}</Alert>}
            {tccs.length === 0 && <Alert variant="info">Você ainda não orienta nenhum TCC.</Alert>}

            {tccs.map((tcc) => (
                <Card key={tcc.id} title={tcc.titulo}>
                    <p className="mb-2">
                        Aluno: <strong>{nomeAluno(tcc.alunoId)}</strong> <Badge status={tcc.status} />
                    </p>
                    <Table
                        columns={[
                            { titulo: 'Versão', render: (a) => `v${a.versao}` },
                            { titulo: 'Tipo', render: (a) => a.tipo },
                            { titulo: 'Enviado em', render: (a) => new Date(a.enviadoEm).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }) },
                            { titulo: 'Observação', render: (a) => a.observacao || '—' },
                            { titulo: 'Status', render: (a) => <Badge status={a.status} /> }
                        ]}
                        data={arquivos.filter((a) => a.tccId === tcc.id)}
                        mensagemVazia="Nenhuma versão enviada."
                        renderActions={(a) => (a.status === 'PENDENTE' ? (
                            <div className="d-flex gap-2">
                                <Button size="sm" variant="success" onClick={() => analisar(a, tcc, 'APROVADO_ORIENTADOR')}>Aprovar</Button>
                                <Button size="sm" variant="outline-secondary" onClick={() => analisar(a, tcc, 'REJEITADO')}>Rejeitar</Button>
                            </div>
                        ) : '—')}
                    />
                </Card>
            ))}
        </>
    );
}
