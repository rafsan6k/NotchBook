export type UnitGroupId = 'length' | 'mass' | 'temperature' | 'volume' | 'time' | 'speed';

export interface UnitDef {
  id: string;
  label: string;
  symbol: string;
  group: UnitGroupId;
  factorToBase?: number; // linear factor to SI base unit
}

export const UNIT_GROUPS: { id: UnitGroupId; name: string; note: string }[] = [
  { id: 'length', name: 'Length', note: 'Base unit: meter (m)' },
  { id: 'mass', name: 'Mass', note: 'Base unit: kilogram (kg)' },
  { id: 'temperature', name: 'Temperature', note: 'Absolute scale conversion (not temperature differences)' },
  { id: 'volume', name: 'Volume', note: 'Base unit: liter (L)' },
  { id: 'time', name: 'Time', note: 'Base unit: second (s) using 365-day standard year' },
  { id: 'speed', name: 'Speed', note: 'Base unit: meters per second (m/s)' },
];

export const UNITS: UnitDef[] = [
  // Length (base: meter)
  { id: 'mm', label: 'Millimeter', symbol: 'mm', group: 'length', factorToBase: 0.001 },
  { id: 'cm', label: 'Centimeter', symbol: 'cm', group: 'length', factorToBase: 0.01 },
  { id: 'm', label: 'Meter', symbol: 'm', group: 'length', factorToBase: 1 },
  { id: 'km', label: 'Kilometer', symbol: 'km', group: 'length', factorToBase: 1000 },
  { id: 'in', label: 'Inch', symbol: 'in', group: 'length', factorToBase: 0.0254 },
  { id: 'ft', label: 'Foot', symbol: 'ft', group: 'length', factorToBase: 0.3048 },
  { id: 'yd', label: 'Yard', symbol: 'yd', group: 'length', factorToBase: 0.9144 },
  { id: 'mi', label: 'Mile', symbol: 'mi', group: 'length', factorToBase: 1609.344 },

  // Mass (base: kilogram)
  { id: 'mg', label: 'Milligram', symbol: 'mg', group: 'mass', factorToBase: 1e-6 },
  { id: 'g', label: 'Gram', symbol: 'g', group: 'mass', factorToBase: 0.001 },
  { id: 'kg', label: 'Kilogram', symbol: 'kg', group: 'mass', factorToBase: 1 },
  { id: 't', label: 'Metric Tonne', symbol: 't', group: 'mass', factorToBase: 1000 },
  { id: 'oz', label: 'Ounce', symbol: 'oz', group: 'mass', factorToBase: 0.028349523125 },
  { id: 'lb', label: 'Pound', symbol: 'lb', group: 'mass', factorToBase: 0.45359237 },

  // Temperature (non-linear absolute)
  { id: 'C', label: 'Celsius', symbol: '°C', group: 'temperature' },
  { id: 'F', label: 'Fahrenheit', symbol: '°F', group: 'temperature' },
  { id: 'K', label: 'Kelvin', symbol: 'K', group: 'temperature' },

  // Volume (base: liter)
  { id: 'mL', label: 'Milliliter', symbol: 'mL', group: 'volume', factorToBase: 0.001 },
  { id: 'L', label: 'Liter', symbol: 'L', group: 'volume', factorToBase: 1 },
  { id: 'm3', label: 'Cubic Meter', symbol: 'm³', group: 'volume', factorToBase: 1000 },
  { id: 'tsp_us', label: 'US Teaspoon', symbol: 'tsp', group: 'volume', factorToBase: 0.00492892159375 },
  { id: 'cup_us', label: 'US Cup', symbol: 'cup', group: 'volume', factorToBase: 0.2365882365 },
  { id: 'floz_us', label: 'US Fluid Ounce', symbol: 'fl oz', group: 'volume', factorToBase: 0.0295735295625 },
  { id: 'gal_us', label: 'US Gallon', symbol: 'gal', group: 'volume', factorToBase: 3.785411784 },

  // Time (base: second)
  { id: 'ms', label: 'Millisecond', symbol: 'ms', group: 'time', factorToBase: 0.001 },
  { id: 's', label: 'Second', symbol: 's', group: 'time', factorToBase: 1 },
  { id: 'min', label: 'Minute', symbol: 'min', group: 'time', factorToBase: 60 },
  { id: 'hr', label: 'Hour', symbol: 'hr', group: 'time', factorToBase: 3600 },
  { id: 'day', label: 'Day', symbol: 'd', group: 'time', factorToBase: 86400 },
  { id: 'wk', label: 'Week', symbol: 'wk', group: 'time', factorToBase: 604800 },
  { id: 'yr', label: 'Year (365d)', symbol: 'yr', group: 'time', factorToBase: 31536000 },

  // Speed (base: m/s)
  { id: 'mps', label: 'Meters per Second', symbol: 'm/s', group: 'speed', factorToBase: 1 },
  { id: 'kmh', label: 'Kilometers per Hour', symbol: 'km/h', group: 'speed', factorToBase: 1 / 3.6 },
  { id: 'mph', label: 'Miles per Hour', symbol: 'mph', group: 'speed', factorToBase: 0.44704 },
  { id: 'knot', label: 'Knot', symbol: 'kn', group: 'speed', factorToBase: 1852 / 3600 },
];

export function getUnitsForGroup(group: UnitGroupId): UnitDef[] {
  return UNITS.filter((u) => u.group === group);
}

export function formatConvertedNumber(n: number): string {
  if (!Number.isFinite(n)) return 'Error';
  if (Object.is(n, -0) || n === 0) return '0';
  const abs = Math.abs(n);
  if (abs >= 1e9 || abs < 1e-6) {
    return n.toExponential(6).replace(/\.?0+e/, 'e');
  }
  return String(Number(n.toPrecision(10)));
}

export function convertUnit(
  value: number,
  fromUnitId: string,
  toUnitId: string
): { ok: true; value: number; formatted: string } | { ok: false; error: string } {
  if (!Number.isFinite(value)) {
    return { ok: false, error: 'Enter a valid finite number.' };
  }
  const fromUnit = UNITS.find((u) => u.id === fromUnitId);
  const toUnit = UNITS.find((u) => u.id === toUnitId);
  if (!fromUnit || !toUnit) {
    return { ok: false, error: 'Selected unit is not supported.' };
  }
  if (fromUnit.group !== toUnit.group) {
    return {
      ok: false,
      error: `Cannot convert incompatible dimensions (${fromUnit.group} to ${toUnit.group}).`,
    };
  }

  if (fromUnit.group === 'temperature') {
    let celsius: number;
    if (fromUnit.id === 'C') celsius = value;
    else if (fromUnit.id === 'F') celsius = ((value - 32) * 5) / 9;
    else celsius = value - 273.15; // K

    if (celsius < -273.15 - 1e-9) {
      return {
        ok: false,
        error: 'Temperature cannot be below absolute zero (-273.15 °C / 0 K).',
      };
    }

    let result: number;
    if (toUnit.id === 'C') result = celsius;
    else if (toUnit.id === 'F') result = (celsius * 9) / 5 + 32;
    else result = celsius + 273.15;

    return { ok: true, value: result, formatted: formatConvertedNumber(result) };
  }

  if (fromUnit.factorToBase === undefined || toUnit.factorToBase === undefined) {
    return { ok: false, error: 'Unit conversion factor missing.' };
  }

  const baseVal = value * fromUnit.factorToBase;
  const result = baseVal / toUnit.factorToBase;
  return { ok: true, value: result, formatted: formatConvertedNumber(result) };
}
