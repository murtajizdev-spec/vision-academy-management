import bcrypt from "bcryptjs";
import UserModel from "@/models/User";
import { connectDB } from "@/lib/db";

export const ensureDefaultAdmin = async () => {
  await connectDB();

  const email = process.env.DEFAULT_ADMIN_EMAIL;
  const password = process.env.DEFAULT_ADMIN_PASSWORD;

  if (!email || !password) {
    return;
  }

  const hashed = await bcrypt.hash(password, 10);

  const existing = await UserModel.findOne({ email });
  if (existing) {
    // Always sync password if it's the default admin email and password doesn't match
    const matches = await bcrypt.compare(password, existing.password);
    if (!matches) {
      existing.password = hashed;
      existing.lastPasswordChange = new Date();
      // Reset to initial password flag if it was changed
      if (!existing.isInitialPassword) {
        existing.isInitialPassword = true;
      }
      await existing.save();
      console.log("Default admin password re-synced from environment variable.");
    }
    return;
  }

  await UserModel.create({
    name: "Academy Admin",
    email,
    password: hashed,
    role: "admin",
    lastPasswordChange: new Date(),
    isInitialPassword: true,
  });
  console.log("Default admin user created.");
};

