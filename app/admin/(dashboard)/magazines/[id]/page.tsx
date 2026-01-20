import { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MagazineForm } from "@/components/admin";
import prisma from "@/lib/prisma";

interface PageProps {
  params: Promise<{ id: string }>;
}

async function getMagazine(id: string) {
  try {
    return await prisma.magazine.findUnique({
      where: { id },
      include: {
        pages: {
          orderBy: { pageNumber: "asc" },
        },
      },
    });
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const magazine = await getMagazine(id);

  return {
    title: magazine ? `Редактиране: ${magazine.title} | Админ` : "Списание не е намерено",
  };
}

export default async function EditMagazinePage({ params }: PageProps) {
  const { id } = await params;
  const magazine = await getMagazine(id);

  if (!magazine) {
    notFound();
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <Button asChild variant="ghost" size="sm" className="gap-1 mb-4 -ml-2">
          <Link href="/admin/magazines">
            <ArrowLeft className="h-4 w-4" />
            Назад
          </Link>
        </Button>
        <h1 className="font-serif text-3xl font-bold tracking-tight">
          Редактиране на списание
        </h1>
        <p className="mt-1 text-muted-foreground">{magazine.title}</p>
      </div>

      {/* Form */}
      <MagazineForm initialData={magazine} />
    </div>
  );
}
