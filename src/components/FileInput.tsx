import type { ChangeEvent } from 'react';

interface FileInputProps {
    label: string;
    name: string;
    onChange: (evento: ChangeEvent<HTMLInputElement>) => void;
    accept?: string;
    error?: string;
}

export default function FileInput({ label, name, onChange, accept, error }: FileInputProps) {
    return (
        <div className="mb-3">
            <label htmlFor={name} className="form-label">{label}</label>
            <input
                id={name}
                name={name}
                type="file"
                accept={accept}
                className={`form-control ${error ? 'is-invalid' : ''}`}
                onChange={onChange}
            />
            {error && <div className="invalid-feedback">{error}</div>}
        </div>
    );
}
