import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { auth } from "@/auth";
import UserModel from "@/models/User";
import { connectDB } from "@/lib/db";
import { changePasswordSchema } from "@/lib/validators/account";

export async function POST(request: Request) {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const json = await request.json();
  const parsed = changePasswordSchema.safeParse(json);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid payload", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  await connectDB();

  const user = await UserModel.findById(session.user.id);

  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  const isValid = await bcrypt.compare(
    parsed.data.currentPassword,
    user.password
  );

  if (!isValid) {
    return NextResponse.json(
      { error: "Current password is incorrect" },
      { status: 400 }
    );
  }

  user.password = await bcrypt.hash(parsed.data.newPassword, 10);
  user.lastPasswordChange = new Date();
  user.isInitialPassword = false;
  await user.save();

  return NextResponse.json({ message: "Password updated successfully" });
}

