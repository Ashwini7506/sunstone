import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { revalidateUser } from "@/lib/revalidate";

const STRING_FIELDS = [
  "name",
  "job",
  "role",
  "about",
  "image",
  "username",
  "linkedinUrl",
  "githubUrl",
  "resumeUrl",
  "experience",
] as const;

const ARRAY_FIELDS = ["positionOfResponsibility", "hardSkills"] as const;

export async function PUT(request: NextRequest) {
  try {
    const { userId, updates } = await request.json();

    if (!userId) {
      return NextResponse.json({ error: "User ID required" }, { status: 400 });
    }

    const userUpdateData: Prisma.UserUpdateInput = {};

    for (const field of STRING_FIELDS) {
      if (updates[field] !== undefined) {
        (userUpdateData as Record<string, unknown>)[field] = updates[field];
      }
    }

    for (const field of ARRAY_FIELDS) {
      if (Array.isArray(updates[field])) {
        (userUpdateData as Record<string, unknown>)[field] = updates[field].filter(Boolean);
      }
    }

    await db.user.update({
      where: { id: userId },
      data: userUpdateData,
    });

    revalidateUser(userId);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error updating settings:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}