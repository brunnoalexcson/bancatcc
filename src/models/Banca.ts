// Banca de defesa do TCC - entidade BANCA do MER
// Inclui as regras de resultado (RF14) e de conflito de horário (RF11)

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

// RF11 - Diz se dois horários se sobrepõem.
// export function horariosSobrepostos(inicioA: string, duracaoA: number, inicioB: string, duracaoB: number): boolean { }