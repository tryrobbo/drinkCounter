import { useState, useEffect } from 'react';
import { calculateUnits, saveDrink } from '../lib/storage'; // Adjust path if needed
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { Beer, Wine } from 'lucide-react';
import type { Drink } from '../types';

interface AddDrinkFormProps {
    onSave: (drink: Drink) => void;
    onCancel: () => void;
}

const PRESETS = [
    { name: 'Pint of Beer', volume: 568, abv: 5, icon: <Beer size={18} /> },
    { name: 'Half Pint', volume: 284, abv: 5, icon: <Beer size={18} /> },
    { name: 'Large Wine', volume: 250, abv: 13, icon: <Wine size={18} /> },
    { name: 'Small Wine', volume: 175, abv: 13, icon: <Wine size={18} /> },
    { name: 'Spirit (Double)', volume: 50, abv: 40, icon: <span style={{ fontSize: 18 }}>🥃</span> },
];

export const AddDrinkForm = ({ onSave, onCancel }: AddDrinkFormProps) => {
    const [name, setName] = useState('');
    const [volume, setVolume] = useState<string>('');
    const [abv, setAbv] = useState<string>('');
    const [timestamp, setTimestamp] = useState(new Date().toISOString().slice(0, 16)); // Default to now
    const [units, setUnits] = useState(0);

    // Auto-calculate units
    useEffect(() => {
        const v = parseFloat(volume);
        const a = parseFloat(abv);
        if (!isNaN(v) && !isNaN(a)) {
            setUnits(calculateUnits(v, a));
        } else {
            setUnits(0);
        }
    }, [volume, abv]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!name || !volume || !abv) return;

        const drink = saveDrink({
            name,
            volume: parseFloat(volume),
            abv: parseFloat(abv),
            units,
            timestamp: new Date(timestamp).getTime(),
        });

        onSave(drink);
    };

    const loadPreset = (preset: typeof PRESETS[0]) => {
        setName(preset.name);
        setVolume(preset.volume.toString());
        setAbv(preset.abv.toString());
    };

    return (
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div>
                <h3 style={{ marginTop: 0, marginBottom: '0.5rem' }}>Quick Add</h3>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                    {PRESETS.map((preset) => (
                        <Button
                            key={preset.name}
                            type="button"
                            variant="secondary"
                            size="sm"
                            onClick={() => loadPreset(preset)}
                            style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}
                        >
                            {preset.icon}
                            {preset.name}
                        </Button>
                    ))}
                </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <Input
                    label="Drink Name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. IPA, Merlot"
                    required
                />

                <div style={{ display: 'flex', gap: '1rem' }}>
                    <Input
                        label="Volume (ml)"
                        type="number"
                        value={volume}
                        onChange={(e) => setVolume(e.target.value)}
                        placeholder="568"
                        required
                        min="0"
                    />
                    <Input
                        label="ABV (%)"
                        type="number"
                        value={abv}
                        onChange={(e) => setAbv(e.target.value)}
                        placeholder="5.0"
                        required
                        step="0.1"
                        min="0"
                    />
                </div>

                <Input
                    label="Time"
                    type="datetime-local"
                    value={timestamp}
                    onChange={(e) => setTimestamp(e.target.value)}
                    required
                />

                <div style={{
                    padding: '1rem',
                    backgroundColor: 'var(--color-surface-hover)',
                    borderRadius: 'var(--radius-md)',
                    textAlign: 'center'
                }}>
                    <span style={{ display: 'block', fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>Calculated Units</span>
                    <span style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--color-primary)' }}>
                        {units.toFixed(1)}
                    </span>
                </div>
            </div>

            <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                <Button
                    type="button"
                    variant="ghost"
                    onClick={onCancel}
                    style={{ flex: 1 }}
                >
                    Cancel
                </Button>
                <Button
                    type="submit"
                    variant="primary"
                    style={{ flex: 2 }}
                >
                    Add Drink
                </Button>
            </div>
        </form>
    );
};
