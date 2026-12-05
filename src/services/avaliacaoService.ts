import { request } from './api';
import type { Avaliacao, NovaAvaliacao } from '../models/Avaliacao';

export const avaliacaoService = {
    listar: () => request<Avaliacao[]>('/avaliacoes'),
    criar: (dados: NovaAvaliacao) =>
        request<Avaliacao>('/avaliacoes', { method: 'POST', body: JSON.stringify(dados) }),
    atualizar: (id: number, dados: Partial<Avaliacao>) =>
        request<Avaliacao>(`/avaliacoes/${id}`, { method: 'PATCH', body: JSON.stringify(dados) }),
    listarPorMembro: (membroBancaId: number) => request<Avaliacao[]>(`/avaliacoes?membroBancaId=${membroBancaId}`)
}