import React, { useState } from 'react';
import { ArrowLeftRight } from 'lucide-react';
import { UNIT_GROUPS, UnitGroupId, convertUnit, getUnitsForGroup } from '../../lib/tools/unitConverter';

export function UnitConverterTool() {
  const [group, setGroup] = useState<UnitGroupId>('length');
  const [fromUnit, setFromUnit] = useState('km');
  const [toUnit, setToUnit] = useState('mi');
  const [inputValue, setInputValue] = useState('5');

  const groupUnits = getUnitsForGroup(group);
  const groupInfo = UNIT_GROUPS.find((g) => g.id === group)!;

  const handleGroupChange = (nextGroup: UnitGroupId) => {
    setGroup(nextGroup);
    const units = getUnitsForGroup(nextGroup);
    setFromUnit(units[0]?.id ?? '');
    setToUnit(units[1]?.id ?? units[0]?.id ?? '');
  };

  const handleSwap = () => {
    setFromUnit(toUnit);
    setToUnit(fromUnit);
  };

  const parsedInput = inputValue.trim() === '' ? NaN : Number(inputValue);
  const result =
    inputValue.trim() === ''
      ? null
      : convertUnit(parsedInput, fromUnit, toUnit);

  const fromDef = groupUnits.find((u) => u.id === fromUnit);
  const toDef = groupUnits.find((u) => u.id === toUnit);

  return (
    <div className="space-y-6">
      {/* Group Selector */}
      <div className="flex flex-wrap gap-1.5 p-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface)]">
        {UNIT_GROUPS.map((g) => (
          <button
            key={g.id}
            type="button"
            onClick={() => handleGroupChange(g.id)}
            aria-pressed={group === g.id}
            className={`px-3 py-2 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
              group === g.id
                ? 'bg-[var(--accent-primary)] text-[var(--accent-primary-ink)] font-semibold'
                : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
            }`}
          >
            {g.name}
          </button>
        ))}
      </div>

      <p className="text-xs text-[var(--ink-muted)]">{groupInfo.note}</p>

      {/* Conversion Controls */}
      <div className="grid grid-cols-1 md:grid-cols-11 gap-4 items-end">
        <div className="md:col-span-3">
          <label htmlFor="unit-value" className="block text-xs font-medium text-[var(--ink-muted)] mb-1.5">
            Value to convert
          </label>
          <input
            id="unit-value"
            type="number"
            step="any"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            className="w-full px-3 py-2.5 rounded-md border border-[var(--border-strong)] bg-[var(--surface)] text-sm font-mono tabular-nums text-[var(--ink-primary)]"
          />
        </div>

        <div className="md:col-span-3">
          <label htmlFor="unit-from" className="block text-xs font-medium text-[var(--ink-muted)] mb-1.5">
            From unit
          </label>
          <select
            id="unit-from"
            value={fromUnit}
            onChange={(e) => setFromUnit(e.target.value)}
            className="w-full px-3 py-2.5 rounded-md border border-[var(--border-strong)] bg-[var(--surface)] text-sm text-[var(--ink-primary)]"
          >
            {groupUnits.map((u) => (
              <option key={u.id} value={u.id}>
                {u.label} ({u.symbol})
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-2 flex justify-center">
          <button
            type="button"
            onClick={handleSwap}
            aria-label="Swap source and destination units"
            className="w-full md:w-auto inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-md border border-[var(--border-hairline)] bg-[var(--surface)] text-xs font-medium text-[var(--ink-primary)] hover:border-[var(--border-strong)] transition-colors"
          >
            <ArrowLeftRight className="w-4 h-4" aria-hidden="true" />
            <span>Swap</span>
          </button>
        </div>

        <div className="md:col-span-3">
          <label htmlFor="unit-to" className="block text-xs font-medium text-[var(--ink-muted)] mb-1.5">
            To unit
          </label>
          <select
            id="unit-to"
            value={toUnit}
            onChange={(e) => setToUnit(e.target.value)}
            className="w-full px-3 py-2.5 rounded-md border border-[var(--border-strong)] bg-[var(--surface)] text-sm text-[var(--ink-primary)]"
          >
            {groupUnits.map((u) => (
              <option key={u.id} value={u.id}>
                {u.label} ({u.symbol})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Output */}
      <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface)] p-6">
        {result === null ? (
          <p className="text-sm text-[var(--ink-muted)]">Enter a numeric value above to convert.</p>
        ) : result.ok ? (
          <div>
            <p className="text-xs text-[var(--ink-muted)]">
              Converted result ({fromDef?.label} → {toDef?.label})
            </p>
            <p
              data-testid="unit-result"
              className="mt-1 text-3xl font-mono font-semibold tabular-nums text-[var(--accent-primary)]"
            >
              {result.formatted} {toDef?.symbol}
            </p>
            <p className="mt-2 text-xs font-mono tabular-nums text-[var(--ink-muted)]">
              {inputValue} {fromDef?.symbol} = {result.formatted} {toDef?.symbol}
            </p>
          </div>
        ) : (
          <p role="alert" className="text-sm font-medium text-[var(--status-error-ink)]">
            {result.error}
          </p>
        )}
      </div>
    </div>
  );
}
