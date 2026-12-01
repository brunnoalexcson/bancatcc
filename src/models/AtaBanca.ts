// Ata gerada ao final da banca - entidade ATA_BANCA do MER (usada no RF16, bônus)

export interface AtaBanca {
    id: number;
    bancaId: number;
    caminhoPdf?: string;
    geradaEm: string;
    assinada: boolean;
}

export type NovaAtaBanca = Omit<AtaBanca, 'id'>;