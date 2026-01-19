import { Metadata } from "next";
import Link from "next/link";
import { Archive } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MagazineCard } from "@/components/magazines";
import { ErrorMessage } from "@/components/shared/ErrorMessage";
import prisma from "@/lib/prisma";
import { autoArchiveMagazines } from "@/lib/auto-archive";

export const metadata: Metadata = {
  title: "Списания",
  description: "Разгледай всички списания на Общинския младежки съвет",
};

async function getMagazines() {
  const now = new Date();
  
  // Auto-archive magazines that have passed their archiveDate
  await autoArchiveMagazines();
  
  const magazines = await prisma.magazine.findMany({
    where: { 
      isArchived: false,
      publishDate: { lte: now } // Show only published magazines
    },
    orderBy: { publishDate: "desc" },
    include: { _count: { select: { pages: true } } },
  });
  return magazines.map((m) => ({
    id: m.id,
    title: m.title,
    coverUrl: m.coverUrl,
    publishDate: m.publishDate,
    pageCount: m._count.pages,
    isArchived: m.isArchived,
  }));
}

export default async function MagazinesPage() {
  let magazines: Awaited<ReturnType<typeof getMagazines>>;

  try {
    magazines = await getMagazines();
  } catch (error) {
    return <ErrorMessage />;
  }

  return (
    <div className="py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="font-serif text-3xl font-bold tracking-tight sm:text-4xl">
              Списания
            </h1>
            <p className="mt-2 text-muted-foreground">
              Всички активни младежки списания
            </p>
          </div>
          <Button asChild variant="outline" className="gap-2 w-fit">
            <Link href="/magazines/archive">
              <Archive className="h-4 w-4" />
              Архив
            </Link>
          </Button>
        </div>

        {/* Magazine Grid */}
        {magazines.length > 0 ? (
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {magazines.map((magazine) => (
              <MagazineCard
                key={magazine.id}
                id={magazine.id}
                title={magazine.title}
                coverUrl={magazine.coverUrl}
                publishDate={magazine.publishDate}
                pageCount={magazine.pageCount}
                isArchived={magazine.isArchived}
              />
            ))}
          </div>
        ) : (
          <div className="mt-16 text-center">
            <p className="text-lg text-muted-foreground">
              Няма активни списания в момента.
            </p>
            <Button asChild variant="outline" className="mt-4">
              <Link href="/magazines/archive">Разгледай архива</Link>
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
