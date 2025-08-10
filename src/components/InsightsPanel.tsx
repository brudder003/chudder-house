import React from 'react';
import { formatCurrency } from '../lib/calculations';

type Scenario = {
  name: string;
  monthlyPayment: number;
  monthlyCashFlow: number;
  tenYearCost: number;
  dti?: number;
  totalHelocInterest?: number;
};

type Props = {
  scenarios: {
    statusQuo: Scenario;
    remodel: Scenario & { totalHelocInterest: number };
    buy: Scenario & { dti?: number };
  };
};

const InsightsPanel: React.FC<Props> = ({ scenarios }) => {
  const bestBuffer = [scenarios.statusQuo, scenarios.remodel, scenarios.buy].reduce((a, b) =>
    a.monthlyCashFlow > b.monthlyCashFlow ? a : b
  );
  const lowestCost = [scenarios.statusQuo, scenarios.remodel, scenarios.buy].reduce((a, b) =>
    a.tenYearCost < b.tenYearCost ? a : b
  );

  return (
    <ul className="list-disc pl-5 space-y-1 text-sm">
      <li><strong>Best monthly buffer</strong>: {bestBuffer.name} with {formatCurrency(bestBuffer.monthlyCashFlow)}.</li>
      <li><strong>Lowest 10-year cost</strong>: {lowestCost.name} at {formatCurrency(lowestCost.tenYearCost)}.</li>
      <li><strong>HELOC interest burden</strong>: {formatCurrency(scenarios.remodel.totalHelocInterest)} over the modeled period.</li>
      {scenarios.buy.dti !== undefined && (
        <li><strong>DTI (Buy)</strong>: {scenarios.buy.dti.toFixed(1)}%.</li>
      )}
    </ul>
  );
};

export default InsightsPanel;


