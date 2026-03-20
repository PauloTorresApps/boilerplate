import request from "supertest";
import { prisma } from "../../src/infrastructure/prisma/client.js";
import { hashPassword } from "../../src/core/security/password.js";
import { createE2EApp } from "../helpers/e2e-app";

describe("CSRF protection", () => {
  it("blocks authenticated mutation without csrf header", async () => {
    const app = createE2EApp();
    const agent = request.agent(app);
    const userRole = await prisma.role.findUnique({ where: { name: "USER" } });
    const email = `csrf-${Date.now()}@example.com`;
    const user = await prisma.user.create({
      data: {
        email,
        passwordHash: await hashPassword("StrongPass123!"),
        status: "ACTIVE",
        profile: { create: {} },
        userRoles: userRole ? { create: [{ roleId: userRole.id }] } : undefined
      }
    });

    await agent.get("/api/v1/auth/csrf");
    await agent.post("/api/v1/auth/login").send({ email: user.email, password: "StrongPass123!" });

    const patchResponse = await agent.patch("/api/v1/me").send({ fullName: "No Csrf" });
    expect(patchResponse.status).toBe(403);
    expect(patchResponse.body.error).toBe("CSRF_TOKEN_INVALID");
  });

  it("blocks authenticated mutation with mismatched csrf token", async () => {
    const app = createE2EApp();
    const agent = request.agent(app);
    const userRole = await prisma.role.findUnique({ where: { name: "USER" } });
    const email = `csrf-mismatch-${Date.now()}@example.com`;
    const user = await prisma.user.create({
      data: {
        email,
        passwordHash: await hashPassword("StrongPass123!"),
        status: "ACTIVE",
        profile: { create: {} },
        userRoles: userRole ? { create: [{ roleId: userRole.id }] } : undefined
      }
    });

    const csrfResponse = await agent.get("/api/v1/auth/csrf");
    await agent.post("/api/v1/auth/login").set("X-CSRF-Token", csrfResponse.body.csrfToken).send({ email: user.email, password: "StrongPass123!" });

    const patchResponse = await agent
      .patch("/api/v1/me")
      .set("X-CSRF-Token", "invalid-csrf-token")
      .send({ fullName: "Mismatch Csrf" });

    expect(patchResponse.status).toBe(403);
    expect(patchResponse.body.error).toBe("CSRF_TOKEN_INVALID");
  });
});
