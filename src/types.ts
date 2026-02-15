export interface Drink {
    id: string;
    timestamp: number; // Unix timestamp in milliseconds
    name: string;
    units: number;
    volume?: number; // Volume in ml
    abv?: number;    // Alcohol by volume in %
}
