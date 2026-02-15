import type { ButtonHTMLAttributes } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
    size?: 'sm' | 'md' | 'lg';
    fullWidth?: boolean;
}

export const Button = ({
    children,
    variant = 'primary',
    size = 'md',
    fullWidth = false,
    className = '',
    style,
    ...props
}: ButtonProps) => {
    const baseStyles = {
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 'var(--radius-md)',
        fontWeight: 500,
        transition: 'all 0.2s ease',
        cursor: props.disabled ? 'not-allowed' : 'pointer',
        opacity: props.disabled ? 0.6 : 1,
        width: fullWidth ? '100%' : 'auto',
    };

    const variants = {
        primary: {
            backgroundColor: 'var(--color-primary)',
            color: '#fff',
            border: '1px solid transparent',
        },
        secondary: {
            backgroundColor: 'var(--color-surface-hover)',
            color: 'var(--color-text)',
            border: '1px solid var(--color-border)',
        },
        danger: {
            backgroundColor: 'var(--color-danger)',
            color: '#fff',
            border: '1px solid transparent',
        },
        ghost: {
            backgroundColor: 'transparent',
            color: 'var(--color-text-muted)',
            border: '1px solid transparent',
        }
    };

    const sizes = {
        sm: { padding: '0.25rem 0.5rem', fontSize: '0.875rem' },
        md: { padding: '0.5rem 1rem', fontSize: '1rem' },
        lg: { padding: '0.75rem 1.5rem', fontSize: '1.125rem' },
    };

    return (
        <button
            className={className}
            style={{
                ...baseStyles,
                ...variants[variant],
                ...sizes[size],
                ...style,
            }}
            {...props}
        >
            {children}
        </button>
    );
};
