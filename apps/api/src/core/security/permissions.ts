export const ROLE_PERMISSIONS: Record<string, string[]> = {
  ADMIN: ["dashboard.admin.read", "dashboard.user.read", "profile.read", "profile.update", "users.read", "users.manage"],
  MANAGER: ["dashboard.admin.read", "dashboard.user.read", "profile.read", "profile.update", "users.read"],
  USER: ["dashboard.user.read", "profile.read", "profile.update"]
};

export function hasPermission(roles: string[], permission: string): boolean {
  return roles.some((role) => (ROLE_PERMISSIONS[role] || []).includes(permission));
}
