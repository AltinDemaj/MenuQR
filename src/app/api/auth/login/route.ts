import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { db, eq } from "@/lib/db";
import { businesses } from "@/lib/db/schema";
import { createSession } from "@/lib/auth";
import { loginSchema } from "@/lib/validations";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = loginSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid input" },
        { status: 400 }
      );
    }

    const { email, password } = parsed.data;

    const [business] = await db
      .select()
      .from(businesses)
      .where(eq(businesses.email, email.toLowerCase()))
      .limit(1);

    if (!business) {
      return NextResponse.json(
        { error: "Invalid email or password" },
        { status: 401 }
      );
    }

    const valid = await bcrypt.compare(password, business.passwordHash);
    if (!valid) {
      return NextResponse.json(
        { error: "Invalid email or password" },
        { status: 401 }
      );
    }

    await createSession({
      businessId: business.id,
      email: business.email,
      name: business.name,
      slug: business.slug,
      businessType: business.businessType,
    });

    return NextResponse.json({ success: true, slug: business.slug });
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json({ error: "Failed to log in" }, { status: 500 });
  }
}
