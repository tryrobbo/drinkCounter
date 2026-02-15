import type { ReactNode } from 'react';

interface CardProps {
    children: ReactNode;
    className?: string;
    title?: string;
}

export const Card = ({ children, className = '', title }: CardProps) => {
    return (
        <div
            className={`card ${className}`}
            style={{
                backgroundColor: 'var(--color-surface)',
                borderRadius: 'var(--radius-lg)',
                border: '1px solid var(--color-border)',
                boxShadow: 'var(--shadow)',
                padding: '1.5rem',
                overflow: 'hidden',
                position: 'relative'
            }}
        >
            {title && (
                <h3 style={{
                    marginTop: 0,
                    marginBottom: '1rem',
                    fontSize: '1.1rem',
                    fontWeight: 600,
                    color: 'var(--color-text-muted)',
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em'
                }}>
                    {title}
                </h3>
            )}
            {children}
        </div>
    );
};
