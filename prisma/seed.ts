import "dotenv/config";
import { Pool } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../app/generated/prisma/client";
import bcrypt from "bcryptjs";

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const db = new PrismaClient({ adapter });

async function main() {
  const superAdminEmail = "admin@school.edu";
  const superAdminPassword = "Admin@1234";

  const existing = await db.adminUser.findUnique({
    where: { email: superAdminEmail },
  });

  if (!existing) {
    const passwordHash = await bcrypt.hash(superAdminPassword, 12);
    await db.adminUser.create({
      data: {
        email: superAdminEmail,
        passwordHash,
        role: "SUPER_ADMIN",
      },
    });
    console.log(`Created super admin: ${superAdminEmail}`);
    console.log(`Default password:    ${superAdminPassword}`);
    console.log("IMPORTANT: Change this password after first login.");
  } else {
    console.log(`Super admin already exists: ${superAdminEmail}`);
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
