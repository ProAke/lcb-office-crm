/** Central fail-closed guards for Next.js Server Actions and privileged APIs. */
type Actor = { role?: string; bootstrap?: boolean } | null | undefined;

/** Temporary bootstrap accounts must never mutate operational CRM data. */
export function canUseOperationalActions(actor: Actor): boolean {
  return !!actor && actor.bootstrap !== true && (actor.role === "admin" || actor.role === "staff");
}

/** Settings, customer records, publishing and external integrations are admin-only. */
export function canUseAdminActions(actor: Actor): boolean {
  return !!actor && actor.role === "admin" && actor.bootstrap !== true;
}
