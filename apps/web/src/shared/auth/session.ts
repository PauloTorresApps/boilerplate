import { apiRequest } from "../lib/api-client";

export type SessionUser = {
  id: string;
  email: string;
  status: string;
  roles: string[];
  profile: {
    fullName?: string;
    locale?: string;
    timezone?: string;
    avatarUrl?: string;
  } | null;
};

export async function getSession(): Promise<SessionUser | null> {
  try {
    return await apiRequest<SessionUser>("/v1/me");
  } catch {
    return null;
  }
}
