// Nota e parecer de um membro titular da banca - entidade AVALIACAO do MER

export interface Avaliacao {
    id: number;
    membroBancaId: number;
    nota: number;
    parecer: string;
    exigeCorrecoes: boolean; // extensão do MER
    registradaEm: string;
}

export type NovaAvaliacao = Omit<Avaliacao, 'id'>;

// nota de 0 a 10. Inclui as regras de cálculo da nota final (RF14)