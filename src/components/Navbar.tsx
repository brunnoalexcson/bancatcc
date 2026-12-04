interface NavbarProps {
    nome: string;
    perfil: string;
    periodo?: string;
    onSair: () => void;
}

export default function Navbar({ nome, perfil, periodo, onSair }: NavbarProps) {
    return (
        <nav className="navbar bg-white border-bottom px-4">
            <span className="text-muted small">
                {periodo && <>Período letivo <span className="badge text-bg-light border">{periodo}</span></>}
            </span>
            <div className="d-flex align-items-center gap-3">
                <div className="text-end">
                    <div className="fw-semibold">{nome}</div>
                    <small className="text-muted">{perfil}</small>
                </div>
                <button type="button" className="btn btn-outline-secondary btn-sm" onClick={onSair}>
                    <i className="bi bi-box-arrow-right me-1" />
                    Sair
                </button>
            </div>
        </nav>
    );
}
