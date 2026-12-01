// Curso de graduação ao qual o aluno pertence - entidade CURSO do MER.
// Conferir posteriormente se curso pode ser cadastrado

export interface Curso {
    id: number;
    nome: string;
    codigo: string;
    coordenadorId: number;
}