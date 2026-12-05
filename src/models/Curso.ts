// Curso de graduação ao qual o aluno pertence - entidade CURSO do MER. Cadastrado pelo coordenador

export interface Curso {
    id: number;
    nome: string;
    codigo: string;
    coordenadorId: number;
}

export type NovoCurso = Omit<Curso, 'id'>;