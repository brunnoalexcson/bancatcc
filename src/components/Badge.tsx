import type { ReactNode } from 'react';
import type { StatusTcc } from '../models/Tcc';
import type { StatusArquivo } from '../models/ArquivoTcc';
import type { StatusBanca, ResultadoBanca } from '../models/Banca';
import type { PapelMembro, StatusConvite } from '../models/MembroBanca';

type VarianteBadge = 'primary' | 'secondary' | 'success' | 'danger' | 'warning' | 'info' | 'light' | 'dark';

type StatusComCor = StatusTcc | StatusArquivo | StatusBanca | ResultadoBanca | PapelMembro | StatusConvite;

// Cor de cada status (cores do protótipo no Figma)
const corPorStatus: Record<StatusComCor, VarianteBadge> = {
    EM_ANDAMENTO: 'secondary',
    APTO_BANCA: 'warning',
    AGENDADO: 'primary',
    APROVADO: 'success',
    APROVADO_COM_RESSALVAS: 'info',
    REPROVADO: 'danger',
    CONCLUIDO: 'dark',
    PENDENTE: 'warning',
    APROVADO_ORIENTADOR: 'success',
    REJEITADO: 'danger',
    PUBLICADO: 'primary',
    SOLICITADA: 'warning',
    CONFIRMADA: 'primary',
    REALIZADA: 'success',
    CANCELADA: 'secondary',
    REAGENDADA: 'info',
    PRESIDENTE: 'primary',
    AVALIADOR: 'secondary',
    SUPLENTE: 'light',
    ACEITO: 'success',
    RECUSADO: 'danger'
};

interface BadgeProps {
    children?: ReactNode;
    variant?: VarianteBadge;
    status?: StatusComCor;
}

export default function Badge({ children, variant, status }: BadgeProps) {
    const cor = variant || (status ? corPorStatus[status] : 'secondary');
    return <span className={`badge text-bg-${cor}`}>{children || status}</span>;
}
