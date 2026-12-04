interface SpinnerProps {
    texto?: string;
}

export default function Spinner({ texto = 'Carregando...' }: SpinnerProps) {
    return (
        <div className="d-flex align-items-center gap-2 text-muted my-3">
            <div className="spinner-border spinner-border-sm text-primary" role="status" aria-hidden="true" />
            <span>{texto}</span>
        </div>
    );
}
