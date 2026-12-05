import { request } from './api';
import type { Aluno, AlunoComUsuario, NovoAluno } from '../models/Aluno';

export const alunoService = {
    listar: () => request<Aluno[]>('/alunos'),
    buscarPorId: (id: number) => request<Aluno>(`/alunos/${id}`),
    criar: (dados: NovoAluno) =>
        request<Aluno>('/alunos', { method: 'POST', body: JSON.stringify(dados) }),
    atualizar: (id: number, dados: Partial<Aluno>) =>
        request<Aluno>(`/alunos/${id}`, { method: 'PATCH', body: JSON.stringify(dados) }),
    excluir: (id: number) => request<void>(`/alunos/${id}`, { method: 'DELETE' }),
    buscarPorUsuario: (usuarioId: number) => request<Aluno[]>(`/alunos?usuarioId=${usuarioId}`),
    listarComUsuario: () => request<AlunoComUsuario[]>('/alunos?_expand=usuario')
}