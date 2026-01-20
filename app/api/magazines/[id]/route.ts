import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { z } from "zod";

const updateMagazineSchema = z.object({
  title: z.string().min(1).optional(),
  description: z.string().optional().nullable(),
  coverUrl: z.string().url().optional(),
  publishDate: z.string().transform((val) => new Date(val)).optional(),
  archiveDate: z.string().transform((val) => new Date(val)).optional(),
  isArchived: z.boolean().optional(),
});

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    const magazine = await prisma.magazine.findUnique({
      where: { id },
      include: {
        pages: {
          orderBy: { pageNumber: "asc" },
        },
      },
    });

    if (!magazine) {
      return NextResponse.json({ error: "Magazine not found" }, { status: 404 });
    }

    return NextResponse.json(magazine);
  } catch (error) {
    console.error("Error fetching magazine:", error);
    return NextResponse.json(
      { error: "Failed to fetch magazine" },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();
    const validatedData = updateMagazineSchema.parse(body);

    const magazine = await prisma.magazine.update({
      where: { id },
      data: validatedData,
      include: { pages: true },
    });

    return NextResponse.json(magazine);
  } catch (error) {
    console.error("Error updating magazine:", error);
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues }, { status: 400 });
    }
    return NextResponse.json(
      { error: "Failed to update magazine" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    await prisma.magazine.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting magazine:", error);
    return NextResponse.json(
      { error: "Failed to delete magazine" },
      { status: 500 }
    );
  }
}
