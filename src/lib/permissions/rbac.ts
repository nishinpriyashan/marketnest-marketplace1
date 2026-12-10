import type { UserRole, UserStatus } from "@/constants/marketplace";
import type { UserProfile } from "@/types/marketplace";

export const ROLE_HOME_PATHS: Record<UserRole, string> = {
  customer: "/account",
  seller: "/seller",
  admin: "/admin",
};

export function hasRole(
  user: Pick<UserProfile, "role" | "status"> | null | undefined,
  allowedRoles: UserRole[]
): boolean {
  if (!user) return false;
  if (user.status === "suspended") return false;
  return allowedRoles.includes(user.role);
}

export function canAccessCustomerDashboard(
  user: Pick<UserProfile, "role" | "status"> | null | undefined
): boolean {
  return hasRole(user, ["customer", "seller", "admin"]);
}

export function canAccessSellerDashboard(
  user: Pick<UserProfile, "role" | "status"> | null | undefined
): boolean {
  return hasRole(user, ["seller", "admin"]);
}

export function canAccessAdminDashboard(
  user: Pick<UserProfile, "role" | "status"> | null | undefined
): boolean {
  return hasRole(user, ["admin"]);
}

export function isValidRoleAssignment(
  actorRole: UserRole,
  targetRole: UserRole
): boolean {
  // Only super admins can assign or change roles
  if (actorRole !== "admin") return false;
  return ["customer", "seller", "admin"].includes(targetRole);
}

export function isAccountActive(status: UserStatus | undefined): boolean {
  return status === "active";
}
