import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const roles = ["ADMIN", "MANAGER", "USER"] as const;

  for (const name of roles) {
    await prisma.role.upsert({
      where: { name },
      update: {},
      create: { name, description: `${name} base role` }
    });
  }

  const permissions = [
    "dashboard.admin.read",
    "dashboard.user.read",
    "profile.read",
    "profile.update",
    "users.read",
    "users.manage"
  ];

  for (const key of permissions) {
    await prisma.permission.upsert({
      where: { key },
      update: {},
      create: { key, description: `${key} permission` }
    });
  }

  const rolePermissionMap: Record<(typeof roles)[number], string[]> = {
    ADMIN: [...permissions],
    MANAGER: ["dashboard.admin.read", "dashboard.user.read", "profile.read", "profile.update", "users.read"],
    USER: ["dashboard.user.read", "profile.read", "profile.update"]
  };

  for (const roleName of roles) {
    const role = await prisma.role.findUnique({ where: { name: roleName } });
    if (!role) {
      continue;
    }
    for (const permissionKey of rolePermissionMap[roleName]) {
      const permission = await prisma.permission.findUnique({ where: { key: permissionKey } });
      if (!permission) {
        continue;
      }
      await prisma.rolePermission.upsert({
        where: {
          roleId_permissionId: {
            roleId: role.id,
            permissionId: permission.id
          }
        },
        update: {},
        create: {
          roleId: role.id,
          permissionId: permission.id
        }
      });
    }
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
