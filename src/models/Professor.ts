// Dados de professor de um usuário com perfil PROFESSOR - entidade PROFESSOR do MER

import type { Usuario } from './Usuario';

export type Titulacao = 'ESPECIALISTA' | 'MESTRE' | 'DOUTOR';

export interface Professor {
    id: number;
    usuarioId: number;
    siape: string;
    titulacao: Titulacao;
    areaAtuacao: string;
    externo: boolean;
    instituicaoOrigem: string;
}

export type NovoProfessor = Omit<Professor, 'id'>;

// Professor com os dados de login (nome, e-mail) trazidos pelo JSON Server via _expand=usuario
export interface ProfessorComUsuario extends Professor {
    usuario: Usuario;
}