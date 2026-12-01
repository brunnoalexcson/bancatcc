// Dados de aluno de um usuário com perfil ALUNO - entidade ALUNO do MER

export interface Aluno {
    id: number;
    usuarioId: number;
    cursoId: number;
    matricula: string;
}