/** Proposed policy only. Callers must not enable non-admin login until every route is enforced. */
export const TEAM_ROLES = ["admin", "manager", "staff"] as const;
export type TeamRole = typeof TEAM_ROLES[number];
export const TEAM_ACTIONS = [
  "finance.read", "finance.write", "general.read", "general.write", "appointments.read", "appointments.write",
  "customers.read", "customers.reply", "promotion.read", "promotion.send-approved", "products.read", "products.sell", "stock.add",
  "product.manage", "team.manage", "connections.manage", "profile.read-own", "profile.edit-own",
] as const;
export type TeamAction = typeof TEAM_ACTIONS[number];
const manager = new Set<TeamAction>(["finance.read", "general.read", "appointments.read", "customers.read", "promotion.read", "products.read", "profile.read-own", "profile.edit-own"]);
const staff = new Set<TeamAction>(["general.read", "appointments.read", "appointments.write", "customers.read", "customers.reply", "promotion.read", "promotion.send-approved", "products.read", "products.sell", "stock.add", "profile.read-own", "profile.edit-own"]);

/** Deny unknown role/action and all other-user profile actions, including for admin: use team.manage. */
export function proposedTeamPermission(role: string, action: string, isOwnProfile = false): boolean {
  if (!TEAM_ROLES.includes(role as TeamRole) || !TEAM_ACTIONS.includes(action as TeamAction)) return false;
  if (action.startsWith("profile.") && !isOwnProfile) return false;
  if (role === "admin") return true;
  return (role === "manager" ? manager : staff).has(action as TeamAction);
}
