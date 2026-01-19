import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Starting seed...");

  // Create default super admin user
  const hashedPassword = await bcrypt.hash("admin123", 12);

  const admin = await prisma.user.upsert({
    where: { email: "admin@suvet.bg" },
    update: {},
    create: {
      email: "admin@suvet.bg",
      password: hashedPassword,
      name: "Администратор",
      role: "SUPER_ADMIN",
    },
  });

  console.log("✅ Created admin user:", admin.email);
  console.log("📧 Email: admin@suvet.bg");
  console.log("🔑 Password: admin123");
  console.log("");
  console.log("⚠️  Please change the password after first login!");

  // Create default settings
  await prisma.settings.upsert({
    where: { key: "articlesEnabled" },
    update: {},
    create: {
      key: "articlesEnabled",
      value: "false", // Статиите са изключени по подразбиране
    },
  });

  console.log("✅ Created default settings");
  console.log("📝 Articles feature is disabled by default");

  console.log("🌱 Seed completed!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
