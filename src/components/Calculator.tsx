import React, { useEffect, useMemo, useState } from 'react';
import { DEFAULT_INPUTS, InputSchema, type InputValues } from '../lib/validation';
import { assembleScenarios, formatCurrency, projectEquityOverYears, calculateHELOCPayment, calculatePayoffWithBonus, calculateMortgagePayment } from '../lib/calculations';
import InputPanel from './InputPanel';
import ScenarioCards from './ScenarioCards';
import InsightsPanel from './InsightsPanel';
import ReportGenerator from './ReportGenerator';
import CashFlowChart from './Charts/CashFlowChart';
import WealthProjection from './Charts/WealthProjection';
import HELOCPayoff from './Charts/HELOCPayoff';
import BreakevenAnalysis from './Charts/BreakevenAnalysis';

type Scenarios = ReturnType<typeof assembleScenarios>;

const Calculator: React.FC = () => {
  const [inputs, setInputs] = useState<InputValues>(DEFAULT_INPUTS);
  const [toast, setToast] = useState<string | null>(null);
  const scenarios = useMemo(() => assembleScenarios(inputs), [inputs]);

  // Derived series
  const cashFlows = useMemo(() => [
    scenarios.statusQuo.monthlyCashFlow,
    scenarios.remodel.monthlyCashFlow,
    scenarios.buy.monthlyCashFlow
  ], [scenarios]);

  const tenYearCosts = useMemo(() => [
    scenarios.statusQuo.tenYearCost,
    scenarios.remodel.tenYearCost,
    scenarios.buy.tenYearCost
  ], [scenarios]);

  const helocData = useMemo(() => {
    const helocInfo = calculateHELOCPayment({ principal: inputs.remodelCost, annualRate: inputs.helocRate, term: inputs.helocTerm });
    const schedule = calculatePayoffWithBonus({
      principal: inputs.remodelCost,
      monthlyPayment: helocInfo.monthlyPayment,
      annualRate: inputs.helocRate,
      totalMonths: helocInfo.totalMonths,
      annualBonus: inputs.annualBonus,
      interestOnly: helocInfo.interestOnly
    });
    return { helocInfo, schedule };
  }, [inputs.remodelCost, inputs.helocRate, inputs.helocTerm, inputs.annualBonus]);

  const helocSeries = helocData.schedule.balances;

  const equityProjection = useMemo(() => projectEquityOverYears({
    purchasePrice: inputs.targetPurchasePrice,
    mortgageRate: inputs.mortgageRate,
    downPaymentPercent: inputs.downPaymentPercent,
    years: 10,
    appreciationRate: 0.03
  }), [inputs]);

  // Breakeven cumulative monthly series (120 months)
  const cumulativeSeries = useMemo(() => {
    const months = 120;
    const mort = calculateMortgagePayment({
      purchasePrice: inputs.targetPurchasePrice,
      mortgageRate: inputs.mortgageRate,
      downPaymentPercent: inputs.downPaymentPercent,
      propertyTaxRate: inputs.propertyTaxRate,
      annualInsurance: inputs.annualInsurance,
      annualMaintenance: inputs.annualMaintenance
    });
    const buyMonthly = mort.monthlyWithMaintenance;
    const helocMonthly = helocData.helocInfo.monthlyPayment;
    const helocPayoffMonths = Math.min(months, helocData.schedule.monthsToPayoff);

    const status: number[] = [];
    const remodel: number[] = [];
    const buy: number[] = [];
    let cs = 0, cr = 0, cb = 0;
    for (let i = 0; i < months; i++) {
      cs += inputs.currentRent;
      status.push(cs);

      const remodelPayment = i < helocPayoffMonths ? (inputs.currentRent + helocMonthly) : inputs.currentRent;
      cr += remodelPayment;
      remodel.push(cr);

      cb += buyMonthly;
      buy.push(cb);
    }
    return { status, remodel, buy };
  }, [inputs, helocData]);

  // Hydrate from share id
  useEffect(() => {
    const url = new URL(window.location.href);
    const share = url.searchParams.get('share');
    if (!share) return;
    fetch(`/.netlify/functions/get-scenario?id=${encodeURIComponent(share)}`)
      .then(async (r) => {
        if (!r.ok) throw new Error('Not found');
        return r.json();
      })
      .then((data) => {
        const parsed = InputSchema.safeParse(data.inputs);
        if (parsed.success) setInputs(parsed.data);
      })
      .catch(() => setToast('Could not load shared scenario.'));
  }, []);

  function handleInputsChange(next: InputValues) {
    const parsed = InputSchema.safeParse(next);
    if (!parsed.success) {
      setToast('Invalid input. Please check numbers and rates.');
      setTimeout(() => setToast(null), 2500);
      return;
    }
    setInputs(parsed.data);
  }

  async function handleSave() {
    try {
      const body = { inputs, scenarios };
      const res = await fetch('/.netlify/functions/save-scenario', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
      if (!res.ok) throw new Error('Failed');
      const data = await res.json();
      const shareUrl = `${window.location.origin}/?share=${data.shareId}`;
      await navigator.clipboard.writeText(shareUrl);
      setToast('Share link copied to clipboard!');
      setTimeout(() => setToast(null), 2500);
    } catch (e) {
      setToast('Failed to save scenario.');
      setTimeout(() => setToast(null), 2500);
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {toast && (
        <div role="status" className="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-gray-900 text-white px-4 py-2 rounded shadow no-print">
          {toast}
        </div>
      )}

      <aside className="lg:col-span-1 card p-4 lg:sticky lg:top-6 h-max">
        <InputPanel value={inputs} onChange={handleInputsChange} onReset={() => setInputs(DEFAULT_INPUTS)} />
        <div className="flex gap-2 mt-4 no-print">
          <button onClick={handleSave} className="px-3 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">Save & Share</button>
          <ReportGenerator />
        </div>
      </aside>

      <section className="lg:col-span-2 space-y-6">
        <ScenarioCards scenarios={scenarios} />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="card p-4">
            <h3 className="font-medium mb-2">Monthly Cash Flow</h3>
            <CashFlowChart cashFlows={cashFlows} />
          </div>
          <div className="card p-4">
            <h3 className="font-medium mb-2">10-Year Cumulative Cost</h3>
            <BreakevenAnalysis series={cumulativeSeries} />
          </div>
          <div className="card p-4">
            <h3 className="font-medium mb-2">HELOC Payoff (Balance)</h3>
            <HELOCPayoff balances={helocSeries} />
          </div>
          <div className="card p-4">
            <h3 className="font-medium mb-2">Equity Projection (Buy)</h3>
            <WealthProjection series={equityProjection} />
          </div>
        </div>

        <div className="card p-4">
          <h3 className="font-medium mb-2">Insights</h3>
          <InsightsPanel scenarios={scenarios} />
          <div className="text-sm text-gray-500 mt-2">
            <p>DTI (Buy): {scenarios.buy.dti?.toFixed(1)}%</p>
            <p>PMI (approx.): {formatCurrency(scenarios.buy.pmiMonthly ?? 0)}/mo — persistence approximated for 10 years. TODO: drop when LTV ≤ 80%.</p>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Calculator;


