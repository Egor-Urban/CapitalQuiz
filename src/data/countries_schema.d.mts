// ./src/data/countries_schema.d.mts

import { Country } from '../types';



export function validate_countries(value: unknown): value is Country[];


export function serialize_countries(countries: Country[]): string;
