import { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { format } from "date-fns";
import { bg } from "date-fns/locale";
import { ArrowLeft, Calendar, BookOpen, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MagazineViewer } from "@/components/magazines";
import { ErrorMessage } from "@/components/shared/ErrorMessage";
import prisma from "@/lib/prisma";
import { autoArchiveMagazines } from "@/lib/auto-archive";

interface PageProps {
  params: Promise<{ id: string }>;
}

async function getMagazine(id: string) {
  // Auto-archive magazines that have passed their archiveDate
  await autoArchiveMagazines();

  const magazine = await prisma.magazine.findUnique({
    where: { id },
    include: {
      pages: {
        orderBy: { pageNumber: "asc" },
      },
    },
  });
  return magazine;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const magazine = await getMagazine(id);

  if (!magazine) {
    return {
      title: "Списание не е намерено",
    };
  }

  return {
    title: magazine.title,
    description: magazine.description || `Разгледай списание "${magazine.title}" на Общинския младежки съвет`,
    openGraph: {
      title: magazine.title,
      description: magazine.description || `Разгледай списание "${magazine.title}"`,
      images: [magazine.coverUrl],
    },
  };
}

export default async function MagazinePage({ params }: PageProps) {
  const { id } = await params;
  
  let magazine;
  try {
    magazine = await getMagazine(id);
  } catch (error) {
    return <ErrorMessage />;
  }

  if (!magazine) {
    notFound();
  }

  return (
    <div className="py-8 sm:py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Back button */}
        <Button asChild variant="ghost" size="sm" className="gap-1 mb-6 -ml-2">
          <Link href="/magazines">
            <ArrowLeft className="h-4 w-4" />
            Назад към списанията
          </Link>
        </Button>

        {/* Magazine Header */}
        <div className="mb-8">
          <div className="flex flex-wrap items-center gap-3 mb-3">
            {magazine.isArchived && (
              <Badge variant="secondary">Архив</Badge>
            )}
            <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <Calendar className="h-4 w-4" />
              <span>{format(new Date(magazine.publishDate), "d MMMM yyyy", { locale: bg })}</span>
            </div>
            <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <BookOpen className="h-4 w-4" />
              <span>{magazine.pages.length} страници</span>
            </div>
          </div>
          <h1 className="font-serif text-3xl font-bold tracking-tight sm:text-4xl">
            {magazine.title}
          </h1>
          {magazine.description && (
            <p className="mt-3 text-lg text-muted-foreground max-w-3xl">
              {magazine.description}
            </p>
          )}
        </div>

        {/* Magazine Viewer */}
        <div className="bg-muted/30 rounded-2xl p-4 sm:p-8">
          <MagazineViewer
            pages={magazine.pages}
            coverUrl={magazine.coverUrl}
            title={magazine.title}
          />
        </div>

        {/* Instructions */}
        <div className="mt-8 text-center">
          <p className="text-sm text-muted-foreground">
            <span className="hidden md:inline">
              Използвай стрелките или кликни върху ъглите на страниците за разлистване.
            </span>
            <span className="md:hidden">
              Плъзни наляво или надясно за разлистване на страниците.
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}
