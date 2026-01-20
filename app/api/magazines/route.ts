import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { z } from "zod";

const createMagazineSchema = z.object({
  title: z.string().min(1, "Заглавието е задължително"),
  description: z.string().optional(),
  coverUrl: z.string().url("Невалиден URL на корицата"),
  publishDate: z.string().transform((val) => new Date(val)),
  archiveDate: z.string().transform((val) => new Date(val)),
  pages: z.array(
    z.object({
      pageNumber: z.number(),
      imageUrl: z.string().url(),
    })
  ).optional(),
});

export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const archived = searchParams.get("archived") === "true";

    const magazines = await prisma.magazine.findMany({
      where: { isArchived: archived },
      orderBy: { publishDate: "desc" },
      include: { _count: { select: { pages: true } } },
    });

    return NextResponse.json(magazines);
  } catch (error) {
    console.error("Error fetching magazines:", error);
    return NextResponse.json(
      { error: "Failed to fetch magazines" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const validatedData = createMagazineSchema.parse(body);

    const magazine = await prisma.magazine.create({
      data: {
        title: validatedData.title,
        description: validatedData.description,
        coverUrl: validatedData.coverUrl,
        publishDate: validatedData.publishDate,
        archiveDate: validatedData.archiveDate,
        pages: validatedData.pages
          ? {
              create: validatedData.pages.map((page) => ({
                pageNumber: page.pageNumber,
                imageUrl: page.imageUrl,
              })),
            }
          : undefined,
      },
      include: { pages: true },
    });

    return NextResponse.json(magazine, { status: 201 });
  } catch (error) {
    console.error("Error creating magazine:", error);
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues }, { status: 400 });
    }
    return NextResponse.json(
      { error: "Failed to create magazine" },
      { status: 500 }
    );
  }
}
