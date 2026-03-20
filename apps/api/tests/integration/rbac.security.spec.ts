import request from "supertest";
import { prisma } from "../../src/infrastructure/prisma/client.js";
import { hashPassword } from "../../src/core/security/password.js";
import { createE2EApp } from "../helpers/e2e-app";

describe("RBAC security", () => {
  it("returns 401 for unauthenticated admin access", async () => {
    const app = createE2EApp();
    const response = await request(app).get("/api/v1/admin/dashboard");
    expect(response.status).toBe(401);
  });

  it("returns 403 for USER trying admin area", async () => {
    const app = createE2EApp();
    const agent = request.agent(app);

    const userRole = await prisma.role.findUnique({ where: { name: "USER" } });
    const email = `rbac-${Date.now()}@example.com`;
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

    const response = await agent.get("/api/v1/admin/dashboard");
    expect(response.status).toBe(403);
  });
});
