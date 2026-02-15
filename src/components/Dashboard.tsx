import { useState, useEffect } from 'react';
import { getDrinks, deleteDrink as deleteDrinkService, cleanupOldData } from '../lib/storage';
import type { Drink } from '../types';
import { Card } from './ui/Card';
import { Button } from './ui/Button';
import { AddDrinkForm } from './AddDrinkForm';
import { Line } from 'react-chartjs-2';
import { startOfWeek, endOfWeek, eachDayOfInterval, format, isSameDay } from 'date-fns';
import { Plus, Trash2, History } from 'lucide-react';

interface DashboardProps {
    onNavigateHistory: () => void;
}

export const Dashboard = ({ onNavigateHistory }: DashboardProps) => {
    const [drinks, setDrinks] = useState<Drink[]>([]);
    const [showAddForm, setShowAddForm] = useState(false);
    // currentDate is used for "Week of ..." and filtering, so it IS used. 
    // Wait, the lint error said setCurrentDate is unused. But currentDate is used.
    // So I will just keep currentDate state but remove setCurrentDate if I don't use it to change date.
    // Actually I might want to navigate weeks later, but for now I can remove the setter.
    const [currentDate] = useState(new Date());

    const refreshData = () => {
        // Cleanup old data on load/refresh
        cleanupOldData();
        const allDrinks = getDrinks();
        setDrinks(allDrinks);
    };

    useEffect(() => {
        refreshData();
    }, []);

    const handleDelete = (id: string) => {
        if (confirm('Are you sure you want to delete this drink?')) {
            deleteDrinkService(id);
            refreshData();
        }
    };

    // Filter drinks for current week
    const start = startOfWeek(currentDate, { weekStartsOn: 1 }); // Monday start
    const end = endOfWeek(currentDate, { weekStartsOn: 1 });

    const weeklyDrinks = drinks.filter(d => {
        const dDate = new Date(d.timestamp);
        return dDate >= start && dDate <= end;
    });

    const weeklyUnits = weeklyDrinks.reduce((acc, d) => acc + d.units, 0);
    const limit = 14;
    const percentage = Math.min((weeklyUnits / limit) * 100, 100);

    // Chart Data
    const daysOfWeek = eachDayOfInterval({ start, end });
    const chartData = {
        labels: daysOfWeek.map(day => format(day, 'EEE')),
        datasets: [
            {
                label: 'Units',
                data: daysOfWeek.map(day => {
                    const dayDrinks = weeklyDrinks.filter(d => isSameDay(new Date(d.timestamp), day));
                    return dayDrinks.reduce((acc, d) => acc + d.units, 0);
                }),
                borderColor: '#3b82f6',
                backgroundColor: 'rgba(59, 130, 246, 0.2)',
                tension: 0.4,
                fill: true,
            }
        ]
    };

    const chartOptions = {
        responsive: true,
        plugins: {
            legend: { display: false },
            tooltip: {
                mode: 'index' as const,
                intersect: false,
            },
        },
        scales: {
            y: {
                beginAtZero: true,
                grid: { color: 'rgba(255, 255, 255, 0.1)' },
                ticks: { color: '#94a3b8' }
            },
            x: {
                grid: { display: false },
                ticks: { color: '#94a3b8' }
            }
        }
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', paddingBottom: '2rem' }}>
            <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                    <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Dashboard</h1>
                    <p style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem', margin: 0 }}>
                        Week of {format(start, 'MMM d')}
                    </p>
                </div>
                {/* Placeholder for history view toggle if we implement it separately */}
                <Button variant="ghost" size="sm" onClick={onNavigateHistory}>
                    <History size={20} />
                </Button>
            </header>

            {/* Summary Card */}
            <Card>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '1rem' }}>
                    <div>
                        <span style={{ fontSize: '3rem', fontWeight: 700, lineHeight: 1 }}>{weeklyUnits.toFixed(1)}</span>
                        <span style={{ fontSize: '1rem', color: 'var(--color-text-muted)', marginLeft: '0.5rem' }}>/ 14 units</span>
                    </div>
                    <div style={{
                        padding: '0.25rem 0.75rem',
                        borderRadius: 'var(--radius-full)',
                        backgroundColor: weeklyUnits > limit ? 'rgba(239, 68, 68, 0.2)' : 'rgba(34, 197, 94, 0.2)',
                        color: weeklyUnits > limit ? 'var(--color-danger)' : 'var(--color-success)',
                        fontSize: '0.875rem',
                        fontWeight: 600
                    }}>
                        {weeklyUnits > limit ? 'Over Limit' : 'On Track'}
                    </div>
                </div>

                {/* Progress Bar */}
                <div style={{ height: '0.5rem', backgroundColor: 'var(--color-surface-hover)', borderRadius: 'var(--radius-full)', overflow: 'hidden' }}>
                    <div style={{
                        height: '100%',
                        width: `${percentage}%`,
                        backgroundColor: weeklyUnits > limit ? 'var(--color-danger)' : 'var(--color-primary)',
                        transition: 'width 0.5s ease'
                    }} />
                </div>
            </Card>

            {/* Chart Card */}
            <Card title="Daily Consumption">
                <div style={{ height: '200px' }}>
                    <Line data={chartData} options={chartOptions} />
                </div>
            </Card>

            {/* Recent Activity */}
            <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                    <h3 style={{ margin: 0, fontSize: '1.1rem' }}>Recent Drinks</h3>
                    <Button onClick={() => setShowAddForm(true)} size="sm">
                        <Plus size={16} style={{ marginRight: '0.25rem' }} /> Add Drink
                    </Button>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    {weeklyDrinks.sort((a, b) => b.timestamp - a.timestamp).map(drink => (
                        <Card key={drink.id} className="drink-item" >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <div>
                                    <div style={{ fontWeight: 600 }}>{drink.name}</div>
                                    <div style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>
                                        {drink.volume}ml • {drink.abv}% • {format(drink.timestamp, 'EEE HH:mm')}
                                    </div>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                    <span style={{ fontWeight: 700, color: 'var(--color-primary)' }}>{drink.units.toFixed(1)}u</span>
                                    <button
                                        onClick={() => handleDelete(drink.id)}
                                        style={{ color: 'var(--color-text-muted)', padding: '0.25rem' }}
                                        aria-label="Delete drink"
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                </div>
                            </div>
                        </Card>
                    ))}
                    {weeklyDrinks.length === 0 && (
                        <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--color-text-muted)' }}>
                            No drinks recorded this week.
                        </div>
                    )}
                </div>
            </div>

            {/* Add Drink Modal/Overlay */}
            {showAddForm && (
                <div style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    backgroundColor: 'rgba(0,0,0,0.8)',
                    zIndex: 100,
                    display: 'flex',
                    alignItems: 'end', // Bottom sheet style for mobile
                    justifyContent: 'center'
                }}>
                    <div style={{
                        backgroundColor: 'var(--color-bg)',
                        width: '100%',
                        maxWidth: '600px',
                        borderTopLeftRadius: 'var(--radius-lg)',
                        borderTopRightRadius: 'var(--radius-lg)',
                        padding: '1.5rem',
                        maxHeight: '90vh',
                        overflowY: 'auto',
                        animation: 'slideUp 0.3s ease-out'
                    }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                            <h2 style={{ margin: 0 }}>Add Drink</h2>
                        </div>
                        <AddDrinkForm
                            onSave={(drink) => {
                                console.log('Saved', drink);
                                refreshData();
                                setShowAddForm(false);
                            }}
                            onCancel={() => setShowAddForm(false)}
                        />
                    </div>
                </div>
            )}
        </div>
    );
};
