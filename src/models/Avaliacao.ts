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

// RF14 - Média das notas. Recebe APENAS as avaliações dos membros titulares
export function calcularNotaFinal(avaliacoes: Avaliacao[]): number {
    if (avaliacoes.length === 0){
        return 0;
    }

    const soma = avaliacoes.reduce((total, avaliacao) => total + avaliacao.nota, 0);
    return Math.round((soma/avaliacoes.length) * 100) / 100;
}

// RF14 - Verdadeiro se pelo menos um membro marcou "exigir correções"
export function algumMembroExigeCorrecoes(avaliacoes: Avaliacao[]): boolean {
    return avaliacoes.some((avaliacao) => avaliacao.exigeCorrecoes);
}
