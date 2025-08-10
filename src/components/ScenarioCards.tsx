import React from 'react';
import { formatCurrency } from '../lib/calculations';

type Scenario = {
  name: string;
  monthlyPayment: number;
  monthlyCashFlow: number;
  tenYearCost: number;
  dti?: number;
  helocMonthsToPayoff?: number;
};

type Props = {
  scenarios: {
    statusQuo: Scenario;
    remodel: Scenario & { helocMonthsToPayoff: number };
    buy: Scenario & { dti?: number };
  };
};

const stressLevel = (cashFlow: number) =>
  cashFlow < 0 ? 'High' : cashFlow < 2000 ? 'Medium' : 'Low';

const ScenarioCards: React.FC<Props> = ({ scenarios }) => {
  const items = [scenarios.statusQuo, scenarios.remodel, scenarios.buy];
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {items.map((s) => (
        <div key={s.name} className="card p-4">
          <h3 className="font-medium mb-1">{s.name}</h3>
          <div className="text-sm text-gray-500 mb-3">Stress: {stressLevel(s.monthlyCashFlow)}</div>
          <div className="space-y-1 text-sm">
            <div><span className="text-gray-500">Monthly payment:</span> {formatCurrency(s.monthlyPayment)}</div>
            <div>
              <span className="text-gray-500">Monthly cash flow:</span>{' '}
              <span className={s.monthlyCashFlow < 0 ? 'text-red-600' : 'text-green-600'}>
                {formatCurrency(s.monthlyCashFlow)}
              </span>
            </div>
            <div><span className="text-gray-500">10-year cost:</span> {formatCurrency(s.tenYearCost)}</div>
            {'dti' in s && s.dti !== undefined && (
              <div><span className="text-gray-500">DTI (Buy):</span> {s.dti.toFixed(1)}%</div>
            )}
            {'helocMonthsToPayoff' in s && s.helocMonthsToPayoff !== undefined && (
              <div><span className="text-gray-500">HELOC payoff:</span> {s.helocMonthsToPayoff} mo</div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
};

export default ScenarioCards;


