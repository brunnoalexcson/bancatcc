import { request } from './api';
import type { Aluno, AlunoComUsuario } from '../models/Aluno';

export const alunoService = {
    listar: () => request<Aluno[]>('/alunos'),
    buscarPorId: (id: number) => request<Aluno>(`/alunos/${id}`),
    buscarPorUsuario: (usuarioId: number) => request<Aluno[]>(`/alunos?usuarioId=${usuarioId}`),
    listarComUsuario: () => request<AlunoComUsuario[]>('/alunos?_expand=usuario')
}