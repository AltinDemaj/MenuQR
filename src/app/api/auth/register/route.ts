import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { nanoid } from "nanoid";
import { db, eq } from "@/lib/db";
import { businesses } from "@/lib/db/schema";
import { createSession } from "@/lib/auth";
import { registerSchema } from "@/lib/validations";
import { slugify } from "@/lib/utils";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = registerSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid input" },
        { status: 400 }
      );
    }

    const { name, email, password, businessType } = parsed.data;

    const [existing] = await db
      .select()
      .from(businesses)
      .where(eq(businesses.email, email.toLowerCase()))
      .limit(1);

    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists" },
        { status: 409 }
      );
    }

    let slug = slugify(name);
    const [slugExists] = await db
      .select()
      .from(businesses)
      .where(eq(businesses.slug, slug))
      .limit(1);

    if (slugExists) {
      slug = `${slug}-${nanoid(6)}`;
    }

    const id = nanoid();
    const passwordHash = await bcrypt.hash(password, 10);

    await db.insert(businesses).values({
      id,
      name,
      slug,
      email: email.toLowerCase(),
      passwordHash,
      businessType,
      accentColor: "#d97706",
      createdAt: new Date(),
    });

    await createSession({
      businessId: id,
      email: email.toLowerCase(),
      name,
      slug,
      businessType,
    });

    return NextResponse.json({ success: true, slug });
  } catch (error) {
    console.error("Register error:", error);
    return NextResponse.json(
      { error: "Failed to create account" },
      { status: 500 }
    );
  }
}
