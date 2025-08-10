# Housing Decision Calculator

Interactive tool to compare three scenarios for a family in Tustin, CA:

- Status Quo (rent)
- Remodel with a HELOC
- Buy a new home

Built with Astro (islands) + React, TailwindCSS, Chart.js, Prisma + PostgreSQL, and Netlify Functions.

## Stack

- Astro (hybrid output) with React islands
- Tailwind CSS
- Chart.js via react-chartjs-2 (tree-shaken by explicit registration)
- Zod for validation
- Prisma + PostgreSQL (Neon/Supabase ready)
- Netlify Functions API
- Vitest for unit tests

## Local Development

1. Install deps:
   ```bash
   npm install
   ```
2. Set env vars in `.env`:
   ```bash
   DATABASE_URL=postgres://USER:PASSWORD@HOST:PORT/DB?pgbouncer=true&connection_limit=1
   PUBLIC_SITE_URL=https://<yoursite>.netlify.app
   ```
   - Use pooled/pgbouncer connection strings for serverless (Neon/Supabase).
3. Initialize Prisma:
   ```bash
   npm run db:push
   # or generate a migration
   npm run db:migrate
   npm run db:studio
   ```
4. Run locally:
   ```bash
   npm run dev
   # or Netlify local with functions
   npm run netlify:dev
   ```

## Build & Deploy (Netlify)

- Build command: `npm run build`
- Publish directory: `dist`
- Functions directory: `netlify/functions`
- Adapter: `@astrojs/netlify` with `output: 'hybrid'`

### Environment Variables

- `DATABASE_URL` (pooled/pgbouncer)
- `PUBLIC_SITE_URL` (e.g., your Netlify URL)

## Financial Modeling

- Mortgage Payment (PITI + PMI)
  - 30-year fixed amortization; monthly rate = mortgageRate/12
  - Taxes = price * propertyTaxRate / 12
  - Insurance = annualInsurance / 12
  - PMI: if downPaymentPercent < 20%, apply 0.8%/yr of loan amount divided by 12 (approximate, persists for 10 years). TODO: Drop when LTV ≤ 80%.
- HELOC
  - Supports interest-only (10y), 10-year, 15-year amortizing
  - Interest-only payment = principal * (rate/12)
  - Amortizing uses PMT formula
  - Payoff schedule applies annual bonus on months 12, 24, … (min(balance, bonus))
- Scenarios
  - Status Quo: payment = currentRent; 10y cost = rent * 120; cashFlow = takeHome - currentExpenses
  - Remodel: payment = currentRent + helocPayment; 10y cost = that payment for payoff months, then rent
  - Buy: monthly = PITI + (annualMaintenance/12); 10y cost = monthly * 120; cashFlow = takeHome - (currentExpenses - currentRent + monthly); DTI computed vs gross income
- Wealth Projection (Buy)
  - Equity over 10 years with 3%/yr appreciation. Equity = appreciated value – remaining balance

## Troubleshooting

- Prisma in serverless:
  - Use a singleton Prisma client (`src/lib/db.ts`) to avoid HMR leaks.
  - Prefer pooled connections (Neon/Supabase pgbouncer). Avoid many concurrent connections.
  - Cold starts: Keep function bundle small; Chart.js is only used client-side (islands).

## Scripts

```json
{
  "dev": "astro dev",
  "build": "astro build",
  "preview": "astro preview",
  "test": "vitest run",
  "db:push": "prisma db push",
  "db:migrate": "prisma migrate dev -n init",
  "db:studio": "prisma studio",
  "netlify:dev": "netlify dev --port 8888"
}
```


