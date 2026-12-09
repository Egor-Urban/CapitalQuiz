// ./src/data/countries_schema.mjs

const CONTINENTS = new Set(['europe', 'asia', 'africa', 'north_america', 'south_america', 'oceania']);
const TEXT_FIELDS = ['name', 'capital', 'flag'];



export function validate_countries(value) {
  if (!Array.isArray(value) || value.length < 1 || value.length > 1000) {
    return false;
  }
  const ids = new Set();
  for (const country of value) {
    if (!country || typeof country !== 'object' || Array.isArray(country)) {
      return false;
    }
    if (typeof country.id !== 'string' || !/^[a-z0-9_-]{1,16}$/i.test(country.id) || ids.has(country.id)) {
      return false;
    }
    if (!CONTINENTS.has(country.continent)) {
      return false;
    }
    for (const field of TEXT_FIELDS) {
      if (typeof country[field] !== 'string' || !country[field].trim() || country[field].length > 120) {
        return false;
      }
    }
    ids.add(country.id);
  }

  return true;
}


export function serialize_countries(countries) {
  const records = [];
  for (const country of countries) {
    const record = {
      id: country.id,
      name: country.name,
      capital: country.capital,
      continent: country.continent,
      flag: country.flag
    };
    records.push(record);
  }

  return JSON.stringify(records);
}
