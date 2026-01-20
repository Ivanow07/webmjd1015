import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { z } from "zod";

const addPagesSchema = z.object({
  pages: z.array(
    z.object({
      pageNumber: z.number(),
      imageUrl: z.string().url(),
    })
  ),
});

export async function POST(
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
    const validatedData = addPagesSchema.parse(body);

    // Delete existing pages and add new ones
    await prisma.magazinePage.deleteMany({
      where: { magazineId: id },
    });

    const pages = await prisma.magazinePage.createMany({
      data: validatedData.pages.map((page) => ({
        magazineId: id,
        pageNumber: page.pageNumber,
        imageUrl: page.imageUrl,
      })),
    });

    return NextResponse.json({ success: true, count: pages.count });
  } catch (error) {
    console.error("Error adding pages:", error);
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues }, { status: 400 });
    }
    return NextResponse.json(
      { error: "Failed to add pages" },
      { status: 500 }
    );
  }
}
