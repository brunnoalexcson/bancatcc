// Periodo letivo: define a janela de agendamento de bancas e os prazos de envio - entidade PERIODO_LETIVO do MER
// Todas as datas estão no formato YYYY-MM-DD (tipo date no MER)

export interface PeriodoLetivo {
    id: number;
    descricao: string;
    inicioAgendamento: string; 
    fimAgendamento: string;
    prazoEnvioPreBanca: string;
    prazoEnvioVersaoFinal: string;
}

export type NovoPeriodoLetivo = Omit<PeriodoLetivo, 'id'>;