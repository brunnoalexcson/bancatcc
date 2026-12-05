// Banca de defesa do TCC - entidade BANCA do MER
// Inclui as regras de resultado (RF14) e de conflito de horário (RF11)

import type { Tcc } from './Tcc';
import type { Sala } from './Sala';
import type { MembroBanca } from './MembroBanca';

export type ModalidadeBanca = 'PRESENCIAL' | 'REMOTA' | 'HIBRIDA';
export type StatusBanca = 'SOLICITADA' | 'CONFIRMADA' | 'REALIZADA' | 'CANCELADA' | 'REAGENDADA';
export type ResultadoBanca = 'APROVADO' | 'APROVADO_COM_RESSALVAS' | 'REPROVADO';

export interface Banca {
    id: number;
    tccId: number;
    salaId?: number;
    arquivoAvaliadoId: number;
    dataHoraInicio: string;
    duracaoMinutos: number;
    modalidade: ModalidadeBanca;
    linkRemoto?: string;
    status: StatusBanca;
    notaFinal?: number;
    resultado?: ResultadoBanca;
    prazoCorrecoes?: string;
    criadoEm: string;
}

export type NovaBanca = Omit<Banca, 'id'>;

// Banca com os relacionamentos trazidos pelo JSON Server via _expand e _embed
export interface BancaDetalhada extends Banca {
    tcc: Tcc;
    sala?: Sala;
    membrosBanca: MembroBanca[];
}

// RF14 - Define o resultado a partir da média e das correções exigidas
export function definirResultado(media: number, exigeCorrecoes: boolean): ResultadoBanca {
    if (media < 6) {
        return 'REPROVADO';
    }
    if (exigeCorrecoes) {
        return 'APROVADO_COM_RESSALVAS';
    }
    return 'APROVADO';
}

// RF11 - Diz se dois horários se sobrepõem (usado para impedir conflito de sala)
export function horariosSobrepostos(inicioA: string, duracaoA: number, inicioB: string, duracaoB: number): boolean { 
    const comecoA = new Date(inicioA).getTime();
    const fimA = comecoA + duracaoA * 60000;
    const comecoB = new Date(inicioB).getTime();
    const fimB = comecoB + duracaoB * 60000;
    return comecoA < fimB && comecoB < fimA;
}

// RF11 - Diz se o horário conflita com alguma banca da lista (ignora as canceladas e a própria banca)
export function existeConflitoDeHorario(bancas: Banca[], inicio: string, duracao: number, ignorarId?: number): boolean {
    return bancas.some((banca) => banca.id !== ignorarId
        && banca.status !== 'CANCELADA'
        && horariosSobrepostos(inicio, duracao, banca.dataHoraInicio, banca.duracaoMinutos));
}