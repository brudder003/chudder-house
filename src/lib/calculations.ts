/* eslint-disable @typescript-eslint/no-loss-of-precision */
import type { InputValues } from './validation';

export type MortgageBreakdown = {
  principalAndInterest: number;
  taxes: number;
  insurance: number;
  pmi: number;
  total: number;
};

export function pmt(monthlyRate: number, totalMonths: number, principal: number): number {
  if (totalMonths <= 0) return 0;
  if (monthlyRate === 0) return principal / totalMonths;
  const r = monthlyRate;
  const numerator = r * principal;
  const denominator = 1 - Math.pow(1 + r, -totalMonths);
  return numerator / denominator;
}

/**
 * Mortgage Payment (PITI + PMI)
 * - 30-year amortization
 * - PMI: 0.8%/yr of loan amount divided by 12 when downPaymentPercent < 20%
 *   Approximation: persist PMI for 10 years (TODO: Drop when LTV <= 80%).
 */
export function calculateMortgagePayment(params: {
  purchasePrice: number;
  mortgageRate: number; // annual, 0..1
  downPaymentPercent: number; // 0..1
  propertyTaxRate: number; // annual, 0..1
  annualInsurance: number; // dollars
  annualMaintenance: number; // dollars
  pmiAnnualRate?: number; // default 0.008 of loan amount
}): { breakdown: MortgageBreakdown; monthlyWithMaintenance: number } {
  const {
    purchasePrice,
    mortgageRate,
    downPaymentPercent,
    propertyTaxRate,
    annualInsurance,
    annualMaintenance,
    pmiAnnualRate = 0.008
  } = params;

  const loanAmount = purchasePrice * (1 - downPaymentPercent);
  const monthlyRate = mortgageRate / 12;
  const totalMonths = 30 * 12;

  const principalAndInterest = pmt(monthlyRate, totalMonths, loanAmount);
  const taxes = (purchasePrice * propertyTaxRate) / 12;
  const insurance = annualInsurance / 12;
  const pmi = downPaymentPercent < 0.2 ? (loanAmount * pmiAnnualRate) / 12 : 0;
  const total = principalAndInterest + taxes + insurance + pmi;
  const monthlyWithMaintenance = total + annualMaintenance / 12;

  return { breakdown: { principalAndInterest, taxes, insurance, pmi, total }, monthlyWithMaintenance };
}

export type HelocTerm = 'interest-only' | '10-year' | '15-year';

export function calculateHELOCPayment(params: {
  principal: number;
  annualRate: number; // 0..1
  term: HelocTerm;
}): { monthlyPayment: number; totalMonths: number; interestOnly: boolean } {
  const { principal, annualRate, term } = params;
  const monthlyRate = annualRate / 12;
  if (term === 'interest-only') {
    return { monthlyPayment: principal * monthlyRate, totalMonths: 10 * 12, interestOnly: true };
  }
  const totalMonths = term === '10-year' ? 10 * 12 : 15 * 12;
  return {
    monthlyPayment: pmt(monthlyRate, totalMonths, principal),
    totalMonths,
    interestOnly: false
  };
}

export function calculatePayoffWithBonus(params: {
  principal: number;
  monthlyPayment: number;
  annualRate: number; // 0..1
  totalMonths: number;
  annualBonus: number;
  interestOnly?: boolean;
}): {
  balances: number[]; // month-end balances for up to totalMonths (or earlier payoff)
  interestPaidTotal: number;
  monthsToPayoff: number;
} {
  const { principal, monthlyPayment, annualRate, totalMonths, annualBonus, interestOnly = false } = params;
  const balances: number[] = [];
  let balance = principal;
  let interestPaidTotal = 0;
  const monthlyRate = annualRate / 12;
  let m = 0;
  for (m = 1; m <= totalMonths && balance > 0.01; m++) {
    const interest = balance * monthlyRate;
    interestPaidTotal += interest;
    let principalPayment = interestOnly ? 0 : Math.max(0, monthlyPayment - interest);
    // Guard when payment is too small (e.g., IO): ensure at least interest is covered
    let newBalance = balance + interest - (interestOnly ? 0 : principalPayment);

    // Apply annual bonus at months 12, 24, ...
    if (m % 12 === 0 && annualBonus > 0) {
      const extra = Math.min(newBalance, annualBonus);
      newBalance -= extra;
    }

    // If amortizing and payment overshoots near the end, cap to zero
    if (!interestOnly && newBalance < 0) newBalance = 0;
    balance = newBalance;
    balances.push(Math.max(0, balance));
  }
  const monthsToPayoff = Math.min(m - 1, totalMonths);
  return { balances, interestPaidTotal, monthsToPayoff };
}

export function assembleScenarios(inputs: InputValues) {
  const grossMonthly = inputs.grossIncome / 12;
  const baseCashFlow = (monthlyOutflow: number) => inputs.monthlyTakeHome - (inputs.currentExpenses - inputs.currentRent + monthlyOutflow);

  // Status Quo
  const statusQuoPayment = inputs.currentRent;
  const statusQuoTenYearCost = statusQuoPayment * 120;
  const statusQuoCashFlow = inputs.monthlyTakeHome - inputs.currentExpenses;

  // Remodel with HELOC
  const helocPrincipal = inputs.remodelCost;
  const helocInfo = calculateHELOCPayment({ principal: helocPrincipal, annualRate: inputs.helocRate, term: inputs.helocTerm });
  const helocSchedule = calculatePayoffWithBonus({
    principal: helocPrincipal,
    monthlyPayment: helocInfo.monthlyPayment,
    annualRate: inputs.helocRate,
    totalMonths: helocInfo.totalMonths,
    annualBonus: inputs.annualBonus,
    interestOnly: helocInfo.interestOnly
  });
  const remodelPayment = inputs.currentRent + helocInfo.monthlyPayment;
  const helocPhaseMonths = Math.min(120, helocSchedule.monthsToPayoff);
  const remodelTenYearCost = remodelPayment * helocPhaseMonths + inputs.currentRent * Math.max(0, 120 - helocPhaseMonths);
  const remodelCashFlow = baseCashFlow(remodelPayment);

  // Buy a new home
  const mort = calculateMortgagePayment({
    purchasePrice: inputs.targetPurchasePrice,
    mortgageRate: inputs.mortgageRate,
    downPaymentPercent: inputs.downPaymentPercent,
    propertyTaxRate: inputs.propertyTaxRate,
    annualInsurance: inputs.annualInsurance,
    annualMaintenance: inputs.annualMaintenance
  });
  const buyMonthlyPayment = mort.monthlyWithMaintenance;
  const buyTenYearCost = buyMonthlyPayment * 120;
  const buyCashFlow = baseCashFlow(buyMonthlyPayment);
  const dti = (buyMonthlyPayment / grossMonthly) * 100;

  return {
    statusQuo: {
      name: 'Status Quo',
      monthlyPayment: statusQuoPayment,
      monthlyCashFlow: statusQuoCashFlow,
      tenYearCost: statusQuoTenYearCost
    },
    remodel: {
      name: 'Remodel + HELOC',
      monthlyPayment: remodelPayment,
      monthlyCashFlow: remodelCashFlow,
      tenYearCost: remodelTenYearCost,
      helocMonthsToPayoff: helocSchedule.monthsToPayoff,
      totalHelocInterest: helocSchedule.interestPaidTotal
    },
    buy: {
      name: 'Buy',
      monthlyPayment: buyMonthlyPayment,
      monthlyCashFlow: buyCashFlow,
      tenYearCost: buyTenYearCost,
      dti,
      pmiMonthly: mort.breakdown.pmi
    }
  };
}

export function projectEquityOverYears(params: {
  purchasePrice: number;
  mortgageRate: number; // 0..1 annual
  downPaymentPercent: number; // 0..1
  years?: number; // default 10
  appreciationRate?: number; // default 0.03
}): { year: number; equity: number; homeValue: number; balance: number }[] {
  const years = params.years ?? 10;
  const appreciationRate = params.appreciationRate ?? 0.03;
  const principal = params.purchasePrice * (1 - params.downPaymentPercent);
  const monthlyRate = params.mortgageRate / 12;
  const totalMonths = 30 * 12;
  const monthlyPI = pmt(monthlyRate, totalMonths, principal);

  let balance = principal;
  const result: { year: number; equity: number; homeValue: number; balance: number }[] = [];
  for (let y = 0; y <= years; y++) {
    const homeValue = params.purchasePrice * Math.pow(1 + appreciationRate, y);
    const equity = Math.max(0, homeValue - balance);
    result.push({ year: y, equity, homeValue, balance });
    if (y === years) break;
    // simulate 12 months
    for (let m = 0; m < 12; m++) {
      const interest = balance * monthlyRate;
      const principalPaid = monthlyPI - interest;
      balance = Math.max(0, balance - principalPaid);
      if (monthlyRate === 0) {
        // Zero-rate edge case: pay equal principal each month
        balance = Math.max(0, balance - (principal / totalMonths));
      }
    }
  }
  return result;
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(amount);
}


