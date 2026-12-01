// Sala onde as bancas presenciais e híbridas acontecem - entidade SALA do MER

export interface Sala {
    id: number;
    nome: string;
    bloco: string;
    capacidade: number;
    possuiProjetor: boolean;
}

export type NovaSala = Omit<Sala, 'id'>;