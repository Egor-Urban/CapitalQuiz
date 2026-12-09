// ./src/types/index.ts

import package_data from '../../package.json';

export const APP_VERSION = package_data.version;



export type Continent = 'europe' | 'asia' | 'africa' | 'north_america' | 'south_america' | 'oceania';


export interface Country {
  id: string;
  name: string;
  capital: string;
  continent: Continent;
  flag: string;
}


export type GameMode = 'country_to_capital' | 'capital_to_country';


export type Screen = 'menu' | 'quiz' | 'results' | 'statistics';


export interface RoundSummary {
  total: number;
  correct: number;
  incorrect: number;
  accuracy: number;
  coins_delta: number;
  errors: Country[];
}
