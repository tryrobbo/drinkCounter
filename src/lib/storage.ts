import { v4 as uuidv4 } from 'uuid';
import type { Drink } from '../types';
import { startOfDay, endOfDay, isBefore, subWeeks } from 'date-fns';

const STORAGE_KEY = 'drink_counter_data';

/**
 * Calculates alcohol units based on volume (ml) and ABV (%).
 * Formula: (Volume * ABV) / 1000
 */
export const calculateUnits = (volume: number, abv: number): number => {
    if (volume < 0 || abv < 0) return 0;
    // Round to 1 decimal place? NHS often uses 1 decimal.
    // But let's keep precision and round only for display if needed.
    // Actually, standard is often 1 decimal place. Let's return raw for now.
    return (volume * abv) / 1000;
};

const getStoredDrinks = (): Drink[] => {
    try {
        const data = localStorage.getItem(STORAGE_KEY);
        return data ? JSON.parse(data) : [];
    } catch (error) {
        console.error('Failed to parse drink data', error);
        return [];
    }
};

const setStoredDrinks = (drinks: Drink[]) => {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(drinks));
    } catch (error) {
        console.error('Failed to save drink data', error);
    }
};

export const saveDrink = (drinkInput: Omit<Drink, 'id'>): Drink => {
    const drinks = getStoredDrinks();
    const newDrink: Drink = {
        ...drinkInput,
        id: uuidv4(),
    };
    // Sort by timestamp descending (newest first)
    const updatedDrinks = [newDrink, ...drinks].sort((a, b) => b.timestamp - a.timestamp);
    setStoredDrinks(updatedDrinks);
    return newDrink;
};

export const deleteDrink = (id: string) => {
    const drinks = getStoredDrinks();
    const updatedDrinks = drinks.filter(d => d.id !== id);
    setStoredDrinks(updatedDrinks);
};

export const getDrinks = (startDate?: Date, endDate?: Date): Drink[] => {
    const drinks = getStoredDrinks();
    if (!startDate && !endDate) return drinks;

    return drinks.filter(drink => {
        const drinkDate = new Date(drink.timestamp);
        if (startDate && isBefore(drinkDate, startOfDay(startDate))) return false;
        if (endDate && isBefore(endOfDay(endDate), drinkDate)) return false;
        return true;
    });
};

/**
 * Removes data older than 6 weeks.
 * Should be called on app initialization.
 */
export const cleanupOldData = () => {
    const drinks = getStoredDrinks();
    const cutoffDate = subWeeks(new Date(), 6);
    // Keep drinks that are NEWER than the cutoff date (timestamp > cutoff)
    const filteredDrinks = drinks.filter(drink => drink.timestamp > cutoffDate.getTime());

    if (filteredDrinks.length !== drinks.length) {
        setStoredDrinks(filteredDrinks);
        console.log(`Cleaned up ${drinks.length - filteredDrinks.length} old entries.`);
    }
};
