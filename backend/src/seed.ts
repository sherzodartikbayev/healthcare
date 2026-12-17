import bcrypt from "bcrypt";
import { eq } from "drizzle-orm";
import { users } from "./models/user.model.js";
import { db } from "./config/db.js";

export const ensureAdminSeeded = async () => {
  const existingAdmin = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.role, "ADMIN"))
    .limit(1);

  if (existingAdmin.length > 0) {
    return;
  }

  const name = process.env.ADMIN_NAME ?? "Super Admin";
  const email = (process.env.ADMIN_EMAIL ?? "admin@example.com").toLowerCase();
  const password = process.env.ADMIN_PASSWORD;

  if (!password) {
    throw new Error("ADMIN_PASSWORD is not set in environment variables.");
  }

  const hashedPassword = await bcrypt.hash(password, 12);

  const inserted = await db
    .insert(users)
    .values({
      name,
      email,
      password: hashedPassword,
      role: "ADMIN",
      status: "ACTIVE",
    })
    .onConflictDoNothing({ target: users.email })
    .returning({ id: users.id, email: users.email });

  if (inserted.length > 0) {
    console.log(`Initial ADMIN seeded: ${inserted[0].email}`);
  }
};
