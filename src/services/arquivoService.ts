import { request } from './api';
import type { ArquivoTcc, NovoArquivoTcc } from '../models/ArquivoTcc';

export const arquivoService = {
    listar: () => request<ArquivoTcc[]>('/arquivos?_sort=versao&_order=desc'),
    buscarPorId: (id: number) => request<ArquivoTcc>(`/arquivos/${id}`),
    criar: (dados: NovoArquivoTcc) =>
        request<ArquivoTcc>('/arquivos', { method: 'POST', body: JSON.stringify(dados) }),
    atualizar: (id: number, dados: Partial<ArquivoTcc>) =>
        request<ArquivoTcc>(`/arquivos/${id}`, { method: 'PATCH', body: JSON.stringify(dados) }),
    listarPorTcc: (tccId: number) => request<ArquivoTcc[]>(`/arquivos?tccId=${tccId}&_sort=versao&_order=desc`)
}