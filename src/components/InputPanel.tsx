import React from 'react';
import { HelocTermEnum, type InputValues, DEFAULT_INPUTS } from '../lib/validation';

type Props = {
  value: InputValues;
  onChange: (next: InputValues) => void;
  onReset: () => void;
};

const number = (v: string) => (v === '' || v === undefined ? NaN : Number(v));

const InputPanel: React.FC<Props> = ({ value, onChange, onReset }) => {
  function update<K extends keyof InputValues>(key: K, v: number) {
    if (Number.isNaN(v)) return; // keep last valid values
    const next = { ...value, [key]: v };
    onChange(next);
  }

  function updateRate<K extends keyof InputValues>(key: K, v: string) {
    const pct = number(v);
    if (Number.isNaN(pct)) return;
    update(key, pct / 100);
  }

  return (
    <form className="space-y-4" aria-label="Inputs">
      <div>
        <h2 className="text-lg font-medium mb-2">Household</h2>
        <div className="grid grid-cols-2 gap-3">
          <label className="text-sm">Gross Income/yr
            <input aria-label="Gross Income per year" type="number" className="mt-1 w-full input input-bordered px-3 py-2 rounded border" value={value.grossIncome} min={0} step={1000}
              onChange={(e) => update('grossIncome', number(e.target.value))} />
          </label>
          <label className="text-sm">Take-home/mo
            <input aria-label="Monthly take home" type="number" className="mt-1 w-full px-3 py-2 rounded border" value={value.monthlyTakeHome} min={0} step={100}
              onChange={(e) => update('monthlyTakeHome', number(e.target.value))} />
          </label>
          <label className="text-sm">Current expenses/mo
            <input aria-label="Current expenses per month" type="number" className="mt-1 w-full px-3 py-2 rounded border" value={value.currentExpenses} min={0} step={100}
              onChange={(e) => update('currentExpenses', number(e.target.value))} />
          </label>
          <label className="text-sm">Annual bonus
            <input aria-label="Annual bonus" type="number" className="mt-1 w-full px-3 py-2 rounded border" value={value.annualBonus} min={0} step={1000}
              onChange={(e) => update('annualBonus', number(e.target.value))} />
          </label>
        </div>
      </div>

      <div>
        <h2 className="text-lg font-medium mb-2">Current</h2>
        <div className="grid grid-cols-2 gap-3">
          <label className="text-sm">Rent/mo
            <input aria-label="Current rent per month" type="number" className="mt-1 w-full px-3 py-2 rounded border" value={value.currentRent} min={0} step={50}
              onChange={(e) => update('currentRent', number(e.target.value))} />
          </label>
          <label className="text-sm">Liquid savings
            <input aria-label="Liquid savings" type="number" className="mt-1 w-full px-3 py-2 rounded border" value={value.liquidSavings} min={0} step={1000}
              onChange={(e) => update('liquidSavings', number(e.target.value))} />
          </label>
        </div>
      </div>

      <div>
        <h2 className="text-lg font-medium mb-2">Remodel + HELOC</h2>
        <div className="grid grid-cols-2 gap-3">
          <label className="text-sm">Remodel cost
            <input aria-label="Remodel cost" type="number" className="mt-1 w-full px-3 py-2 rounded border" value={value.remodelCost} min={0} step={1000}
              onChange={(e) => update('remodelCost', number(e.target.value))} />
          </label>
          <label className="text-sm">Value after remodel
            <input aria-label="Value after remodel" type="number" className="mt-1 w-full px-3 py-2 rounded border" value={value.valueAfterRemodel} min={0} step={10000}
              onChange={(e) => update('valueAfterRemodel', number(e.target.value))} />
          </label>
          <label className="text-sm">HELOC rate (%)
            <input aria-label="HELOC annual rate percent" type="number" className="mt-1 w-full px-3 py-2 rounded border" value={(value.helocRate * 100).toFixed(2)} min={0} max={100} step={0.05}
              onChange={(e) => updateRate('helocRate', e.target.value)} />
          </label>
          <label className="text-sm">HELOC term
            <select aria-label="HELOC term" className="mt-1 w-full px-3 py-2 rounded border" value={value.helocTerm}
              onChange={(e) => update('helocTerm', HelocTermEnum.parse(e.target.value as any))}>
              <option value="interest-only">Interest-only (10y)</option>
              <option value="10-year">10-year</option>
              <option value="15-year">15-year</option>
            </select>
          </label>
        </div>
      </div>

      <div>
        <h2 className="text-lg font-medium mb-2">Buy</h2>
        <div className="grid grid-cols-2 gap-3">
          <label className="text-sm">Target price
            <input aria-label="Target purchase price" type="number" className="mt-1 w-full px-3 py-2 rounded border" value={value.targetPurchasePrice} min={0} step={10000}
              onChange={(e) => update('targetPurchasePrice', number(e.target.value))} />
          </label>
          <label className="text-sm">Mortgage rate (%)
            <input aria-label="Mortgage annual rate percent" type="number" className="mt-1 w-full px-3 py-2 rounded border" value={(value.mortgageRate * 100).toFixed(2)} min={0} max={100} step={0.05}
              onChange={(e) => updateRate('mortgageRate', e.target.value)} />
          </label>
          <label className="text-sm">Down payment (%)
            <input aria-label="Down payment percent" type="number" className="mt-1 w-full px-3 py-2 rounded border" value={(value.downPaymentPercent * 100).toFixed(0)} min={0} max={100} step={1}
              onChange={(e) => updateRate('downPaymentPercent', e.target.value)} />
          </label>
          <label className="text-sm">Property tax (%)
            <input aria-label="Property tax rate percent" type="number" className="mt-1 w-full px-3 py-2 rounded border" value={(value.propertyTaxRate * 100).toFixed(2)} min={0} max={100} step={0.01}
              onChange={(e) => updateRate('propertyTaxRate', e.target.value)} />
          </label>
          <label className="text-sm">Insurance/yr
            <input aria-label="Annual insurance" type="number" className="mt-1 w-full px-3 py-2 rounded border" value={value.annualInsurance} min={0} step={100}
              onChange={(e) => update('annualInsurance', number(e.target.value))} />
          </label>
          <label className="text-sm">Maintenance/yr
            <input aria-label="Annual maintenance" type="number" className="mt-1 w-full px-3 py-2 rounded border" value={value.annualMaintenance} min={0} step={100}
              onChange={(e) => update('annualMaintenance', number(e.target.value))} />
          </label>
        </div>
      </div>

      <div className="flex items-center justify-between pt-2">
        <button type="button" onClick={onReset} className="text-sm text-gray-600 underline">Reset to defaults</button>
        <div className="text-xs text-gray-500">Rates should be between 0% and 100%.</div>
      </div>
    </form>
  );
};

export default InputPanel;


