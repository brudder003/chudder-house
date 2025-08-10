import { z } from 'zod';

export const HelocTermEnum = z.enum(['interest-only', '10-year', '15-year']);

export const InputSchema = z.object({
  grossIncome: z.number().nonnegative(),
  monthlyTakeHome: z.number().nonnegative(),
  currentExpenses: z.number().nonnegative(),
  annualBonus: z.number().nonnegative(),
  currentRent: z.number().nonnegative(),
  liquidSavings: z.number().nonnegative(),
  currentHomeValue: z.number().nonnegative(),
  remodelCost: z.number().nonnegative(),
  valueAfterRemodel: z.number().nonnegative(),
  targetPurchasePrice: z.number().nonnegative(),
  marketRent: z.number().nonnegative(),
  helocRate: z.number().min(0).max(1),
  helocTerm: HelocTermEnum,
  mortgageRate: z.number().min(0).max(1),
  downPaymentPercent: z.number().min(0).max(1),
  propertyTaxRate: z.number().min(0).max(1),
  annualInsurance: z.number().nonnegative(),
  annualMaintenance: z.number().nonnegative()
});

export type InputValues = z.infer<typeof InputSchema>;

export const DEFAULT_INPUTS: InputValues = {
  grossIncome: 400000,
  monthlyTakeHome: 18000,
  currentExpenses: 11250,
  annualBonus: 60000,
  currentRent: 4000,
  liquidSavings: 177000,
  currentHomeValue: 1400000,
  remodelCost: 400000,
  valueAfterRemodel: 1600000,
  targetPurchasePrice: 1500000,
  marketRent: 5500,
  helocRate: 0.085,
  helocTerm: '10-year',
  mortgageRate: 0.07,
  downPaymentPercent: 0.10,
  propertyTaxRate: 0.012,
  annualInsurance: 2400,
  annualMaintenance: 6000
};

export const ScenarioSummarySchema = z.object({
  name: z.string(),
  monthlyPayment: z.number(),
  monthlyCashFlow: z.number(),
  tenYearCost: z.number(),
  dti: z.number().optional()
});

export const RemodelExtrasSchema = z.object({
  helocMonthsToPayoff: z.number(),
  totalHelocInterest: z.number()
});

export const BuyExtrasSchema = z.object({
  pmiMonthly: z.number().optional()
});

export const ScenariosSchema = z.object({
  statusQuo: ScenarioSummarySchema,
  remodel: ScenarioSummarySchema.merge(RemodelExtrasSchema),
  buy: ScenarioSummarySchema.merge(BuyExtrasSchema)
});

export type Scenarios = z.infer<typeof ScenariosSchema>;

export function safeParseInputs(next: unknown, fallback: InputValues): InputValues {
  const parsed = InputSchema.safeParse(next);
  return parsed.success ? parsed.data : fallback;
}


