/** Process-local global budget only; use a trusted shared proxy/WAF rate limiter in production. */
const LIMIT = 30;
const WINDOW_MS = 60_000;
declare global { var __lcbLoginBudget: { start: number; count: number } | undefined; }
export function allowLoginAttempt(now = Date.now()): boolean {
  let budget = globalThis.__lcbLoginBudget;
  if (!budget || now - budget.start >= WINDOW_MS || now < budget.start) budget = globalThis.__lcbLoginBudget = {start: now, count: 0};
  if (budget.count >= LIMIT) return false;
  budget.count++;
  return true;
}
