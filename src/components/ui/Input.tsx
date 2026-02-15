import { type InputHTMLAttributes, forwardRef } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
    label?: string;
    error?: string;
    fullWidth?: boolean;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(({
    label,
    error,
    fullWidth = true,
    className = '',
    style,
    ...props
}, ref) => {
    return (
        <div style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '0.5rem',
            width: fullWidth ? '100%' : 'auto',
            marginBottom: '1rem'
        }}>
            {label && (
                <label style={{
                    fontSize: '0.875rem',
                    fontWeight: 500,
                    color: 'var(--color-text-muted)'
                }}>
                    {label}
                </label>
            )}
            <input
                ref={ref}
                style={{
                    padding: '0.75rem',
                    borderRadius: 'var(--radius-md)',
                    border: error ? '1px solid var(--color-danger)' : '1px solid var(--color-border)',
                    backgroundColor: 'var(--color-bg)',
                    color: 'var(--color-text)',
                    outline: 'none',
                    transition: 'border-color 0.2s',
                    width: '100%',
                    ...style
                }}
                onFocus={(e) => {
                    e.currentTarget.style.borderColor = 'var(--color-primary)';
                    props.onFocus?.(e);
                }}
                onBlur={(e) => {
                    e.currentTarget.style.borderColor = error ? 'var(--color-danger)' : 'var(--color-border)';
                    props.onBlur?.(e);
                }}
                {...props}
            />
            {error && (
                <span style={{ fontSize: '0.75rem', color: 'var(--color-danger)' }}>
                    {error}
                </span>
            )}
        </div>
    );
});

Input.displayName = 'Input';
