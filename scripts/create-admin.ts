import "dotenv/config";
import bcrypt from "bcryptjs";
import { parsePhoneNumberFromString } from "libphonenumber-js";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";

const email = process.env.ADMIN_BOOTSTRAP_EMAIL?.trim().toLowerCase();
const password = process.env.ADMIN_BOOTSTRAP_PASSWORD;
const phoneInput = process.env.ADMIN_BOOTSTRAP_PHONE;
const connectionString = process.env.DATABASE_URL;

if (!connectionString) throw new Error("DATABASE_URL must be configured.");
const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });

async function main() {
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("Set ADMIN_BOOTSTRAP_EMAIL to a valid email address.");
  }
  if (
    !password ||
    password.length < 14 ||
    Buffer.byteLength(password, "utf8") > 72 ||
    /replace-with|change-me/i.test(password)
  ) {
    throw new Error("Set ADMIN_BOOTSTRAP_PASSWORD to a unique password between 14 and 72 characters.");
  }
  const phone = phoneInput ? parsePhoneNumberFromString(phoneInput) : undefined;
  if (!phoneInput || !phone?.isValid() || /x{4,}/i.test(phoneInput)) {
    throw new Error("Set ADMIN_BOOTSTRAP_PHONE to a valid international phone number.");
  }
  if (await prisma.user.count({ where: { isSuperAdmin: true, deletedAt: null } })) {
    throw new Error("A Super Admin already exists; bootstrap is disabled.");
  }

  const passwordHash = await bcrypt.hash(password, 12);
  await prisma.user.create({
    data: {
      firstName: "GlobalTech",
      lastName: "Administrator",
      email,
      phone: phone.number,
      countryCode: `+${phone.countryCallingCode}`,
      number: phone.nationalNumber,
      passwordHash,
      role: "ADMIN",
      isSuperAdmin: true,
      staffActive: true,
      isVerified: true,
    },
  });
  console.log(`Created the initial Super Admin account for ${email}.`);
}

main()
  .catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : "Unable to create the initial admin account.");
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
