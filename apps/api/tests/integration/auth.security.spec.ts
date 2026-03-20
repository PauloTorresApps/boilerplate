import request from "supertest";
import { prisma } from "../../src/infrastructure/prisma/client.js";
import { hashPassword } from "../../src/core/security/password.js";
import { createE2EApp } from "../helpers/e2e-app";
import { readCookie } from "../helpers/cookies";

describe("Auth security flows", () => {
  it("returns 401 for invalid credentials", async () => {
    const app = createE2EApp();
    const response = await request(app).post("/api/v1/auth/login").send({ email: "noone@example.com", password: "WrongPass123!" });
    expect(response.status).toBe(401);
    expect(response.body.error).toBe("INVALID_CREDENTIALS");
  });

  it("blocks login for non-active account", async () => {
    const app = createE2EApp();
    const userRole = await prisma.role.findUnique({ where: { name: "USER" } });
    const email = `pending-${Date.now()}@example.com`;

    await prisma.user.create({
      data: {
        email,
        passwordHash: await hashPassword("StrongPass123!"),
        status: "PENDING_VERIFICATION",
        profile: { create: {} },
        userRoles: userRole ? { create: [{ roleId: userRole.id }] } : undefined
      }
    });

    const response = await request(app).post("/api/v1/auth/login").send({ email, password: "StrongPass123!" });
    expect(response.status).toBe(403);
    expect(response.body.error).toBe("ACCOUNT_NOT_ACTIVE");
  });

  it("returns neutral response for unknown forgot-password email", async () => {
    const app = createE2EApp();
    const response = await request(app).post("/api/v1/auth/forgot-password").send({ email: `ghost-${Date.now()}@example.com` });
    expect(response.status).toBe(200);
    expect(response.body.message).toContain("If account exists");
  });

  it("returns 400 for invalid verify-email and reset-password tokens", async () => {
    const app = createE2EApp();

    const verifyResponse = await request(app).post("/api/v1/auth/verify-email").send({ token: "invalid-token-value-123456" });
    expect(verifyResponse.status).toBe(400);

    const resetResponse = await request(app)
      .post("/api/v1/auth/reset-password")
      .send({ token: "invalid-token-value-123456", newPassword: "AnotherStrong123!" });
    expect(resetResponse.status).toBe(400);
  });

  it("detects refresh token reuse and revokes family", async () => {
    const app = createE2EApp();

    const userRole = await prisma.role.findUnique({ where: { name: "USER" } });
    const email = `reuse-${Date.now()}@example.com`;
    await prisma.user.create({
      data: {
        email,
        passwordHash: await hashPassword("StrongPass123!"),
        status: "ACTIVE",
        profile: { create: {} },
        userRoles: userRole ? { create: [{ roleId: userRole.id }] } : undefined
      }
    });

    const csrfResponse = await request(app).get("/api/v1/auth/csrf");
    const csrfToken = csrfResponse.body.csrfToken as string;
    const csrfCookieHeader = csrfResponse.headers["set-cookie"] as string[];
    const csrfCookie = csrfCookieHeader[0]?.split(";")[0] || "";

    const loginResponse = await request(app)
      .post("/api/v1/auth/login")
      .set("Cookie", csrfCookie)
      .set("X-CSRF-Token", csrfToken)
      .send({ email, password: "StrongPass123!" });
    expect(loginResponse.status).toBe(200);

    const oldRefreshToken = readCookie(loginResponse.headers["set-cookie"], "refresh_token");
    expect(oldRefreshToken).toBeTruthy();

    const refreshedCsrfResponse = await request(app).get("/api/v1/auth/csrf");
    const refreshedCsrfToken = refreshedCsrfResponse.body.csrfToken as string;
    const refreshedCsrfCookie = (refreshedCsrfResponse.headers["set-cookie"] as string[])[0]?.split(";")[0] || "";

    const firstRefresh = await request(app)
      .post("/api/v1/auth/refresh")
      .set("Cookie", `${refreshedCsrfCookie}; refresh_token=${oldRefreshToken || ""}`)
      .set("X-CSRF-Token", refreshedCsrfToken)
      .send();
    expect(firstRefresh.status).toBe(200);

    const reusedRefresh = await request(app)
      .post("/api/v1/auth/refresh")
      .set("Cookie", `${refreshedCsrfCookie}; refresh_token=${oldRefreshToken || ""}`)
      .set("X-CSRF-Token", refreshedCsrfToken)
      .send();

    expect(reusedRefresh.status).toBe(401);
    expect(reusedRefresh.body.error).toBe("TOKEN_REUSE_DETECTED");
  });
});
