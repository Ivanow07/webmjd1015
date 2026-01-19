import { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MagazineCard } from "@/components/magazines";
import { ErrorMessage } from "@/components/shared/ErrorMessage";
import prisma from "@/lib/prisma";
import { autoArchiveMagazines } from "@/lib/auto-archive";

export const metadata: Metadata = {
  title: "Архив на списанията",
  description: "Разгледай архивираните младежки списания на Общинския младежки съвет",
};

async function getArchivedMagazines() {
  // Auto-archive magazines that have passed their archiveDate
  await autoArchiveMagazines();
  
  const magazines = await prisma.magazine.findMany({
    where: { isArchived: true },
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

// Group magazines by year
function groupByYear<T extends { publishDate: Date }>(items: T[]) {
  const groups: Record<number, T[]> = {};
  items.forEach((item) => {
    const year = new Date(item.publishDate).getFullYear();
    if (!groups[year]) {
      groups[year] = [];
    }
    groups[year].push(item);
  });
  return Object.entries(groups)
    .map(([year, items]) => ({ year: parseInt(year), items }))
    .sort((a, b) => b.year - a.year);
}

export default async function ArchivePage() {
  let magazines: Awaited<ReturnType<typeof getArchivedMagazines>>;

  try {
    magazines = await getArchivedMagazines();
  } catch (error) {
    return <ErrorMessage />;
  }

  const groupedMagazines = groupByYear(magazines);

  return (
    <div className="py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Button asChild variant="ghost" size="sm" className="gap-1 -ml-2">
                <Link href="/magazines">
                  <ArrowLeft className="h-4 w-4" />
                  Назад
                </Link>
              </Button>
            </div>
            <h1 className="font-serif text-3xl font-bold tracking-tight sm:text-4xl">
              Архив
            </h1>
            <p className="mt-2 text-muted-foreground">
              История на всички издадени списания
            </p>
          </div>
        </div>

        {/* Grouped Magazine Grid */}
        {groupedMagazines.length > 0 ? (
          <div className="mt-8 space-y-12">
            {groupedMagazines.map(({ year, items }) => (
              <section key={year}>
                <h2 className="font-serif text-2xl font-semibold mb-6 pb-2 border-b border-border">
                  {year}
                </h2>
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {items.map((magazine) => (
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
              </section>
            ))}
          </div>
        ) : (
          <div className="mt-16 text-center">
            <p className="text-lg text-muted-foreground">
              Архивът е празен.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
