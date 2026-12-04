import type { ChangeEvent } from 'react';

interface TextAreaProps {
    label: string;
    name: string;
    value: string;
    onChange: (evento: ChangeEvent<HTMLTextAreaElement>) => void;
    rows?: number;
    placeholder?: string;
    error?: string;
}

export default function TextArea({ label, name, value, onChange, rows = 3, placeholder, error }: TextAreaProps) {
    return (
        <div className="mb-3">
            <label htmlFor={name} className="form-label">{label}</label>
            <textarea
                id={name}
                name={name}
                rows={rows}
                className={`form-control ${error ? 'is-invalid' : ''}`}
                value={value}
                onChange={onChange}
                placeholder={placeholder}
            />
            {error && <div className="invalid-feedback">{error}</div>}
        </div>
    );
}
