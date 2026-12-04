import type { ChangeEvent } from 'react';

type TipoInput = 'text' | 'email' | 'password' | 'number' | 'date' | 'datetime-local' | 'time';

interface InputProps {
    label: string;
    name: string;
    value: string;
    onChange: (evento: ChangeEvent<HTMLInputElement>) => void;
    type?: TipoInput;
    placeholder?: string;
    error?: string;
}

export default function Input({ label, name, value, onChange, type = 'text', placeholder, error }: InputProps) {
    return (
        <div className="mb-3">
            <label htmlFor={name} className="form-label">{label}</label>
            <input
                id={name}
                name={name}
                type={type}
                className={`form-control ${error ? 'is-invalid' : ''}`}
                value={value}
                onChange={onChange}
                placeholder={placeholder}
            />
            {error && <div className="invalid-feedback">{error}</div>}
        </div>
    );
}
