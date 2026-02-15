import { useState, useEffect } from 'react';
import { getDrinks } from '../lib/storage';
import { Card } from './ui/Card';
import { Button } from './ui/Button';
import { ArrowLeft } from 'lucide-react';
import { startOfWeek, endOfWeek, format, subWeeks } from 'date-fns';

interface HistoryViewProps {
    onBack: () => void;
}

export const HistoryView = ({ onBack }: HistoryViewProps) => {
    const [weeks, setWeeks] = useState<{ start: Date; end: Date; units: number }[]>([]);

    useEffect(() => {
        const drinks = getDrinks();
        const today = new Date();
        // currentWeekStart removed

        // Generate last 6 weeks
        const last6Weeks = Array.from({ length: 6 }).map((_, i) => {
            const start = startOfWeek(subWeeks(today, i + 1), { weekStartsOn: 1 });
            const end = endOfWeek(start, { weekStartsOn: 1 });
            return { start, end };
        });

        // Calculate units for each week
        const historyData = last6Weeks.map(week => {
            const weeklyUnits = drinks
                .filter(d => {
                    const date = new Date(d.timestamp);
                    return date >= week.start && date <= week.end;
                })
                .reduce((acc, d) => acc + d.units, 0);

            return { ...week, units: weeklyUnits };
        });

        setWeeks(historyData);
    }, []);

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <header style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <Button variant="ghost" onClick={onBack} size="sm" style={{ padding: '0.5rem' }}>
                    <ArrowLeft size={20} />
                </Button>
                <h1 style={{ fontSize: '1.5rem', fontWeight: 700, margin: 0 }}>History</h1>
            </header>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {weeks.map((week, index) => (
                    <Card key={index}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div>
                                <div style={{ fontWeight: 600 }}>
                                    {format(week.start, 'MMM d')} - {format(week.end, 'MMM d')}
                                </div>
                                <div style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>
                                    {index + 1} week{index !== 0 ? 's' : ''} ago
                                </div>
                            </div>
                            <div style={{ textAlign: 'right' }}>
                                <span style={{
                                    display: 'block',
                                    fontSize: '1.25rem',
                                    fontWeight: 700,
                                    color: week.units > 14 ? 'var(--color-danger)' : 'var(--color-success)'
                                }}>
                                    {week.units.toFixed(1)} u
                                </span>
                                <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
                                    Goal: 14
                                </span>
                            </div>
                        </div>
                        {/* Simple bar for visual comparison */}
                        <div style={{
                            marginTop: '0.75rem',
                            height: '4px',
                            backgroundColor: 'var(--color-surface-hover)',
                            borderRadius: 'var(--radius-full)',
                            overflow: 'hidden'
                        }}>
                            <div style={{
                                height: '100%',
                                width: `${Math.min((week.units / 14) * 100, 100)}%`,
                                backgroundColor: week.units > 14 ? 'var(--color-danger)' : 'var(--color-success)'
                            }} />
                        </div>
                    </Card>
                ))}
                {weeks.length === 0 && (
                    <div style={{ textAlign: 'center', color: 'var(--color-text-muted)' }}>No history available.</div>
                )}
            </div>
        </div>
    );
};
