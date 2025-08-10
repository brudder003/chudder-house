import { describe, expect, it } from 'vitest';
import { calculateMortgagePayment, calculateHELOCPayment, calculatePayoffWithBonus, projectEquityOverYears } from '../src/lib/calculations';

describe('calculateMortgagePayment', () => {
  it('applies PMI when down payment < 20%', () => {
    const r = calculateMortgagePayment({
      purchasePrice: 500000,
      mortgageRate: 0.06,
      downPaymentPercent: 0.1,
      propertyTaxRate: 0.012,
      annualInsurance: 1200,
      annualMaintenance: 0
    });
    expect(r.breakdown.pmi).toBeGreaterThan(0);
  });

  it('no PMI when down payment >= 20%', () => {
    const r = calculateMortgagePayment({
      purchasePrice: 500000,
      mortgageRate: 0.06,
      downPaymentPercent: 0.2,
      propertyTaxRate: 0.012,
      annualInsurance: 1200,
      annualMaintenance: 0
    });
    expect(r.breakdown.pmi).toBe(0);
  });

  it('rate=0 edge case', () => {
    const r = calculateMortgagePayment({
      purchasePrice: 120000,
      mortgageRate: 0,
      downPaymentPercent: 0,
      propertyTaxRate: 0,
      annualInsurance: 0,
      annualMaintenance: 0
    });
    expect(r.breakdown.principalAndInterest).toBeCloseTo(120000 / (30 * 12), 6);
  });
});

describe('calculateHELOCPayment', () => {
  it('interest-only equals principal * rate / 12', () => {
    const res = calculateHELOCPayment({ principal: 100000, annualRate: 0.12, term: 'interest-only' });
    expect(res.monthlyPayment).toBeCloseTo(100000 * 0.12 / 12, 6);
  });
  it('amortizing is greater than interest-only for same rate/principal', () => {
    const io = calculateHELOCPayment({ principal: 100000, annualRate: 0.12, term: 'interest-only' });
    const am = calculateHELOCPayment({ principal: 100000, annualRate: 0.12, term: '10-year' });
    expect(am.monthlyPayment).toBeGreaterThan(io.monthlyPayment);
  });
});

describe('calculatePayoffWithBonus', () => {
  it('applies bonus at 12, 24, ... months', () => {
    const res = calculatePayoffWithBonus({
      principal: 12000,
      monthlyPayment: 0, // IO-like with zero payment
      annualRate: 0,
      totalMonths: 24,
      annualBonus: 3000,
      interestOnly: true
    });
    // After 12 months, 3000 should be paid; after 24 months, another 3000
    expect(res.balances[11]).toBeCloseTo(9000, 6);
    expect(res.balances[23]).toBeCloseTo(6000, 6);
  });
});

describe('projectEquityOverYears', () => {
  it('equity increases monotonically when appreciation>0', () => {
    const series = projectEquityOverYears({ purchasePrice: 500000, mortgageRate: 0.05, downPaymentPercent: 0.2, years: 10, appreciationRate: 0.03 });
    for (let i = 1; i < series.length; i++) {
      expect(series[i].equity).toBeGreaterThanOrEqual(series[i-1].equity);
    }
  });
});


