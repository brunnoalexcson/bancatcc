// Dados de aluno de um usuário com perfil ALUNO - entidade ALUNO do MER

import type { Usuario } from './Usuario';

export interface Aluno {
    id: number;
    usuarioId: number;
    cursoId: number;
    matricula: string;
}

export type NovoAluno = Omit<Aluno, 'id'>;

// Aluno com os dados de login (nome, e-mail) trazidos pelo JSON Server via _expand=usuario
export interface AlunoComUsuario extends Aluno {
    usuario: Usuario;
}