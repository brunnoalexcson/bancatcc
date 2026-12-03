import { request } from './api';
import type { Banca, BancaDetalhada, NovaBanca, StatusBanca } from '../models/Banca';

export const bancaService = {
    listar: () => request<Banca[]>('/bancas'),
    buscarPorId: (id: number) => request<Banca>(`/bancas/${id}`),
    criar: (dados: NovaBanca) =>
        request<Banca>('/bancas', { method: 'POST', body: JSON.stringify(dados) }),
    atualizar: (id: number, dados: Partial<Banca>) =>
        request<Banca>(`/bancas/${id}`, { method: 'PATCH', body: JSON.stringify(dados) }),
    excluir: (id: number) => request<void>(`/bancas/${id}`, { method: 'DELETE' }),
    listarPorStatus: (status: StatusBanca) => request<Banca[]>(`/bancas?status=${status}`),
    listarDetalhadas: () => request<BancaDetalhada[]>('/bancas?_expand=tcc&_expand=sala&_embed=membrosBanca'),
    buscarDetalhadaPorId: (id: number) => request<BancaDetalhada>(`/bancas/${id}?_expand=tcc&_expand=sala&_embed=membrosBanca`),
    listarPorSala: (salaId: number) => request<Banca[]>(`/bancas?salaId=${salaId}`),
    listarPorTcc: (tccId: number) => request<Banca[]>(`/bancas?tccId=${tccId}`)
}