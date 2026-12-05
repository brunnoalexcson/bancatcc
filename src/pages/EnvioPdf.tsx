import { useEffect, useState } from 'react';
import type { ChangeEvent } from 'react';
import { useOutletContext } from 'react-router-dom';
import Alert from '../components/Alert';
import Badge from '../components/Badge';
import Button from '../components/Button';
import Card from '../components/Card';
import FileInput from '../components/FileInput';
import Select from '../components/Select';
import Spinner from '../components/Spinner';
import Table from '../components/Table';
import TextArea from '../components/TextArea';
import type { ArquivoTcc, TipoArquivo } from '../models/ArquivoTcc';
import type { Tcc } from '../models/Tcc';
import type { Sessao } from '../services/authService';
import { arquivoService } from '../services/arquivoService';
import { tccService } from '../services/tccService';

const TAMANHO_MAXIMO = 20 * 1024 * 1024;

const tiposDeEnvio = [
    { value: 'PRE_BANCA', label: 'PRE_BANCA — versão para a banca' },
    { value: 'VERSAO_CORRIGIDA', label: 'VERSAO_CORRIGIDA — após as correções' },
    { value: 'VERSAO_FINAL', label: 'VERSAO_FINAL — versão definitiva' }
];

function validarArquivo(arquivo: File | null) {
    if (!arquivo) {
        return 'Selecione o arquivo PDF.';
    }
    if (arquivo.type !== 'application/pdf') {
        return 'O arquivo precisa ser um PDF.';
    }
    if (arquivo.size > TAMANHO_MAXIMO) {
        return 'O arquivo deve ter no máximo 20 MB.';
    }
    return '';
}

function calcularHash(arquivo: File) {
    return arquivo.arrayBuffer()
        .then((conteudo) => crypto.subtle.digest('SHA-256', conteudo))
        .then((hash) => {
            const bytes = Array.from(new Uint8Array(hash));
            return bytes.map((byte) => byte.toString(16).padStart(2, '0')).join('');
        });
}

export default function EnvioPdf() {
    const sessao = useOutletContext<Sessao>();
    const [tcc, setTcc] = useState<Tcc | null>(null);
    const [arquivos, setArquivos] = useState<ArquivoTcc[]>([]);
    const [tipo, setTipo] = useState<TipoArquivo>('PRE_BANCA');
    const [arquivo, setArquivo] = useState<File | null>(null);
    const [observacao, setObservacao] = useState('');
    const [erroArquivo, setErroArquivo] = useState('');
    const [carregando, setCarregando] = useState(true);
    const [enviando, setEnviando] = useState(false);
    const [erro, setErro] = useState('');
    const [mensagem, setMensagem] = useState('');
    const [recarga, setRecarga] = useState(0);

    useEffect(() => {
        tccService.listarPorAluno(sessao.alunoId)
            .then((tccs) => {
                const meuTcc = tccs.length > 0 ? tccs[0] : null;
                setTcc(meuTcc);
                return meuTcc ? arquivoService.listarPorTcc(meuTcc.id) : [];
            })
            .then(setArquivos)
            .catch((e: Error) => setErro(e.message))
            .finally(() => setCarregando(false));
    }, [sessao.alunoId, recarga]);

    function escolherArquivo(evento: ChangeEvent<HTMLInputElement>) {
        const escolhido = evento.target.files?.[0] || null;
        setArquivo(escolhido);
        setErroArquivo(validarArquivo(escolhido));
    }

    function enviar() {
        const mensagemErro = validarArquivo(arquivo);
        setErroArquivo(mensagemErro);
        if (mensagemErro || !arquivo || !tcc) {
            return;
        }

        setEnviando(true);
        calcularHash(arquivo)
            .then((hash) => arquivoService.criar({
                tccId: tcc.id,
                enviadoPorId: sessao.usuario.id,
                tipo,
                versao: arquivos.length + 1,
                nomeOriginal: arquivo.name,
                mimeType: arquivo.type,
                tamanhoBytes: arquivo.size,
                hashSha256: hash,
                enviadoEm: new Date().toISOString(),
                status: 'PENDENTE',
                observacao: observacao.trim()
            }))
            .then(() => {
                setMensagem('Arquivo enviado. Aguarde a análise do orientador.');
                setArquivo(null);
                setObservacao('');
                setRecarga((n) => n + 1);
            })
            .catch((e: Error) => setErro(e.message))
            .finally(() => setEnviando(false));
    }

    if (carregando) {
        return <Spinner />;
    }

    if (!tcc) {
        return <Alert variant="warning">Cadastre o seu TCC em "Meu TCC" antes de enviar o PDF.</Alert>;
    }

    return (
        <>
            <h3 className="mb-3">Envio do arquivo do TCC</h3>

            {erro && <Alert variant="danger" onClose={() => setErro('')}>{erro}</Alert>}
            {mensagem && <Alert variant="success" onClose={() => setMensagem('')}>{mensagem}</Alert>}

            <div className="row">
                <div className="col-lg-5">
                    <Card title="Nova versão">
                        <Select
                            label="Tipo de envio"
                            name="tipo"
                            value={tipo}
                            onChange={(evento) => setTipo(evento.target.value as TipoArquivo)}
                            options={tiposDeEnvio}
                        />
                        <FileInput
                            key={recarga}
                            label="Arquivo PDF (máx. 20 MB)"
                            name="arquivo"
                            accept="application/pdf"
                            onChange={escolherArquivo}
                            error={erroArquivo}
                        />
                        <TextArea
                            label="Observação para o orientador"
                            name="observacao"
                            value={observacao}
                            onChange={(evento) => setObservacao(evento.target.value)}
                        />
                        <div className="d-grid">
                            <Button onClick={enviar} disabled={enviando}>
                                {enviando ? 'Enviando...' : 'Enviar arquivo'}
                            </Button>
                        </div>
                    </Card>
                </div>
                <div className="col-lg-7">
                    <Card title="Histórico de versões">
                        <Table
                            columns={[
                                { titulo: 'Versão', render: (a) => `v${a.versao}` },
                                { titulo: 'Tipo', render: (a) => a.tipo },
                                { titulo: 'Enviado em', render: (a) => new Date(a.enviadoEm).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }) },
                                { titulo: 'Tamanho', render: (a) => `${(a.tamanhoBytes / 1024 / 1024).toFixed(1)} MB` },
                                { titulo: 'Status', render: (a) => <Badge status={a.status} /> }
                            ]}
                            data={arquivos}
                            mensagemVazia="Nenhuma versão enviada."
                        />
                    </Card>
                </div>
            </div>
        </>
    );
}
