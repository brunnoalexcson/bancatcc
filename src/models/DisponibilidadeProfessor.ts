// Intervalo em que o professor está disponível para participar de bancas - entidade DISPONIBILIDADE_PROFESSOR do MER

export interface DisponibilidadeProfessor {
    id: number;
    professorId: number;
    inicio: string;
    fim: string;
}

// Posteriormente, no bônus, DisponibilidadeProfessor poderá ser cadastrado