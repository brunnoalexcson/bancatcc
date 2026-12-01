// Aviso exibido a um usuário (ex.: convite de banca, PDF aprovado)

export interface Notificacao {
    id: number;
    usuarioId: number;
    bancaId?: number;
    tipo: string;
    mensagem: string;
    lida: boolean;
    enviadaEm: string;
}

export type NovaNotificacao = Omit<Notificacao, 'id'>;