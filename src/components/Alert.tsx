import type { ReactNode } from 'react';

type VarianteAlert = 'success' | 'danger' | 'warning' | 'info';

interface AlertProps {
    variant: VarianteAlert;
    children: ReactNode;
    onClose?: () => void;
}

export default function Alert({ variant, children, onClose }: AlertProps) {
    return (
        <div className={`alert alert-${variant} ${onClose ? 'alert-dismissible' : ''}`} role="alert">
            {children}
            {onClose && <button type="button" className="btn-close" aria-label="Fechar" onClick={onClose} />}
        </div>
    );
}
